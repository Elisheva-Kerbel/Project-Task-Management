import { createSlice } from '@reduxjs/toolkit'

const sampleProject = {
  id: 'proj-1',
  title: 'Demo Project',
  data: {
    columns: {
      backlog: { id: 'backlog', title: 'Backlog', taskIds: ['task-1'] },
      inprogress: { id: 'inprogress', title: 'In progress', taskIds: [] },
      inreview: { id: 'inreview', title: 'In review', taskIds: [] },
      done: { id: 'done', title: 'Done', taskIds: [] }
    },
    tasks: {
      'task-1': { id: 'task-1', title: 'Sample task', description: "This item hasn't been started", estimate: '', createdAt: Date.now(), status: 'backlog' }
    }
  }
}

const projectsSlice = createSlice({
  name: 'projects',
  initialState: {
    byId: { [sampleProject.id]: sampleProject },
    allIds: [sampleProject.id]
  },
  reducers: {
    addProject(state, action) {
      const project = action.payload
      state.byId[project.id] = project
      state.allIds.push(project.id)
    },
    updateProject(state, action) {
      const { id, data } = action.payload
      if (state.byId[id]) {
        state.byId[id].data = data
      }
    }
  }
})

export const { addProject, updateProject } = projectsSlice.actions
export default projectsSlice.reducer
