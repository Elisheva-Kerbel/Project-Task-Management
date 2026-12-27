import React, { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Grid from '@mui/material/Grid'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import { DragDropContext, Droppable } from 'react-beautiful-dnd'
import { useAddTaskMutation, useUpdateTaskMutation, useDeleteTaskMutation } from '../slices/apiSlice'
import Column from '../components/Column'

const initial = {
  columns: {
    backlog: { id: 'backlog', title: 'Backlog', taskIds: [] },
    inprogress: { id: 'inprogress', title: 'In progress', taskIds: [] },
    inreview: { id: 'inreview', title: 'In review', taskIds: [] },
    done: { id: 'done', title: 'Done', taskIds: [] }
  },
  tasks: {}
}

export default function ProjectBoard({ project, onChange, tasks = [] }) {
  const [addTaskMutation] = useAddTaskMutation()
  const [updateTaskMutation] = useUpdateTaskMutation()
  const [deleteTaskMutation] = useDeleteTaskMutation()
  const buildState = (columns, tasks) => ({
    columns,
    tasks: tasks.reduce((acc, task) => {
      acc[task._id] = task;
      return acc;
    }, {})
  });

  const [state, setState] = useState(() => buildState(project?.data?.columns || initial.columns, tasks))
  const [tab, setTab] = useState(0)
  const [filter, setFilter] = useState('')

  // Update state when tasks or project changes
  useEffect(() => {
    setState(buildState(project?.data?.columns || initial.columns, tasks));
  }, [project, tasks]);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return

    const start = state.columns[source.droppableId]
    const finish = state.columns[destination.droppableId]

    if (start === finish) {
      const newTaskIds = Array.from(start.taskIds)
      newTaskIds.splice(source.index, 1)
      newTaskIds.splice(destination.index, 0, draggableId)
      const newColumn = { ...start, taskIds: newTaskIds }
      const reordered = { ...state.columns, [newColumn.id]: newColumn }
      setState((prev) => ({ ...prev, columns: reordered }))
      if (onChange) onChange({ columns: reordered })
      return
    }

    // moving from one list to another
    const startTaskIds = Array.from(start.taskIds)
    startTaskIds.splice(source.index, 1)
    const newStart = { ...start, taskIds: startTaskIds }

    const finishTaskIds = Array.from(finish.taskIds)
    finishTaskIds.splice(destination.index, 0, draggableId)
    const newFinish = { ...finish, taskIds: finishTaskIds }

    const newColumns = { ...state.columns, [newStart.id]: newStart, [newFinish.id]: newFinish }
    setState((prev) => ({
      ...prev,
      columns: newColumns
    }))

    // Update task status in backend, then keep the position it was dropped at
    await updateTask(draggableId, { status: destination.droppableId })
    if (onChange) onChange({ columns: newColumns })
  }

  const addTask = async (columnId, title) => {
    try {
      const newTask = await addTaskMutation({ projectId: project._id, title, status: columnId }).unwrap()
      // Update local state
      setState((prev) => {
        const newTasks = { ...prev.tasks, [newTask._id]: newTask }
        const newColumns = { ...prev.columns }
        if (!newColumns[columnId].taskIds.includes(newTask._id)) {
          newColumns[columnId] = { ...newColumns[columnId], taskIds: [...newColumns[columnId].taskIds, newTask._id] }
        }
        return { ...prev, tasks: newTasks, columns: newColumns }
      })
    } catch (error) {
      console.error('Failed to add task:', error)
      alert('Failed to add task: ' + (error.data?.error || error.message))
    }
  }

  const updateTask = async (id, data) => {
    try {
      await updateTaskMutation({ id, ...data }).unwrap()
      // Update local state
      setState((prev) => {
        const updatedTask = { ...prev.tasks[id], ...data }
        return { ...prev, tasks: { ...prev.tasks, [id]: updatedTask } }
      })
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const deleteTask = async (id) => {
    try {
      await deleteTaskMutation(id).unwrap()
      // Update local state
      setState((prev) => {
        const newTasks = { ...prev.tasks }
        delete newTasks[id]
        const newColumns = Object.fromEntries(
          Object.entries(prev.columns).map(([k, v]) => [k, { ...v, taskIds: v.taskIds.filter(t => t !== id) }])
        )
        return { ...prev, tasks: newTasks, columns: newColumns }
      })
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  const moveTask = (taskId, destColumnId) => {
    setState((prev) => {
      const newColumns = Object.fromEntries(
        Object.entries(prev.columns).map(([k, v]) => [k, { ...v, taskIds: v.taskIds.filter((t) => t !== taskId) }])
      )
      if (!newColumns[destColumnId]) newColumns[destColumnId] = { id: destColumnId, title: destColumnId, taskIds: [] }
      newColumns[destColumnId] = { ...newColumns[destColumnId], taskIds: [...newColumns[destColumnId].taskIds, taskId] }
      // also update task status if present
      const tasks = { ...prev.tasks }
      if (tasks[taskId]) tasks[taskId] = { ...tasks[taskId], status: destColumnId }
      return { ...prev, columns: newColumns, tasks }
    })
  }

  return (
    <Box>
      <Paper className="top-bar" sx={{ mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs>
            <Tabs value={tab} onChange={(e, v) => setTab(v)} textColor="primary" indicatorColor="primary">
              <Tab label="Backlog" />
              <Tab label="Priority board" />
              <Tab label="Team items" />
              <Tab label="Roadmap" />
            </Tabs>
            <Typography variant="caption" className="muted">Filter, views and quick switches</Typography>
          </Grid>
          <Grid item>
            <TextField
              size="small"
              placeholder="Filter by keyword or by field"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      <DragDropContext onDragEnd={onDragEnd}>
        <Box className="board-wrap">
          {['backlog', 'inprogress', 'inreview', 'done'].map((colId) => {
            const col = state.columns[colId]
            return (
              <Column
                key={col.id}
                column={col}
                tasks={col.taskIds.map((id) => state.tasks[id]).filter(Boolean)}
                addTask={addTask}
                updateTask={updateTask}
                deleteTask={deleteTask}
                moveTask={moveTask}
                filter={filter}
              />
            )
          })}
        </Box>
      </DragDropContext>
    </Box>
  )
}
