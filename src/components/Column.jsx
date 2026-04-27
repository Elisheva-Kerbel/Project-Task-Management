import React, { useState } from 'react'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import AddIcon from '@mui/icons-material/Add'
import { Droppable, Draggable } from 'react-beautiful-dnd'
import TaskCard from './TaskCard'

export default function Column({ column, tasks, addTask, updateTask, deleteTask, moveTask, filter }) {
  const [adding, setAdding] = useState(false)
  const [value, setValue] = useState('')

  const visibleTasks = Object.values(tasks).filter((t) => {
    if (!filter) return true;
    const searchText = filter.toLowerCase();
    return t.title.toLowerCase().includes(searchText) || (t.description && t.description.toLowerCase().includes(searchText));
  })
  const estimate = 0

const onAdd = () => {
  console.log(column)   
  if (!value.trim()) return
  addTask(value.trim(), column.title.toLowerCase())
  setValue('')
  setAdding(false)
}
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onAdd()
    }
  }

  return (
    <Paper className="column-paper" sx={{ p: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <Box>
          <Typography variant="subtitle2">{column.title}</Typography>
          <Typography className="header-subtitle">{visibleTasks.length} items — Estimate: {estimate}</Typography>
        </Box>
        <IconButton size="small" onClick={() => setAdding((s) => !s)}>
          <AddIcon fontSize="small" />
        </IconButton>
      </Box>

      {adding && (
        <Box sx={{ mb: 1 }}>
          <TextField fullWidth size="small" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={handleKeyDown} placeholder="Add item" />
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Button size="small" variant="contained" onClick={onAdd}>Add</Button>
            <Button size="small" onClick={() => setAdding(false)}>Cancel</Button>
          </Box>
        </Box>
      )}

      <Droppable droppableId={column.id}>
        {(provided) => (
          <Box ref={provided.innerRef} {...provided.droppableProps} className="column-scroll" sx={{ flex: 1, pr: 1 }}>
            {visibleTasks.map((task, index) => (
              <Draggable draggableId={task._id} index={index} key={task._id}>
                {(p) => (
                  <Box ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps} sx={{ mb: 1 }}>
                    <TaskCard task={task} updateTask={updateTask} deleteTask={deleteTask} moveTask={moveTask} />
                  </Box>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </Box>
        )}
      </Droppable>

      <Box sx={{ mt: 1 }}>
        <Button className="add-link" variant="text" size="small" onClick={() => setAdding(true)}>+ Add item</Button>
      </Box>
    </Paper>
  )
}
