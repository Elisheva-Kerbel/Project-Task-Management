import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useGetProjectsQuery, useUpdateProjectMutation, useDeleteProjectMutation, useGetTasksQuery } from '../slices/apiSlice'
import ProjectBoard from './ProjectBoard'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

export default function ProjectDetails() {
  const { id } = useParams()
  const nav = useNavigate()
  const { data: projects = [], isLoading } = useGetProjectsQuery()
  const { data: tasks = [], isLoading: tasksLoading } = useGetTasksQuery(id)
  const [updateProject] = useUpdateProjectMutation()
  const [deleteProject] = useDeleteProjectMutation()
  const auth = useSelector((s) => s.auth)
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false)
  const project = projects.find(p => p._id.toString() === id)

  React.useEffect(() => {
    if (!auth.loggedIn) nav('/')
  }, [auth.loggedIn])

  if (isLoading) return <Typography>Loading...</Typography>
  if (!project) {
    console.log('Project not found, id:', id, 'projects:', projects)
    return <div>Project not found</div>
  }

  const onChange = async (data) => {
    await updateProject({ id, data })
  }

  const handleDelete = async () => {
    try {
      await deleteProject(id).unwrap()
      nav('/projects')
    } catch (error) {
      console.error('Failed to delete project:', error)
      alert('Failed to delete project: ' + (error.data?.error || error.message))
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Select value={id} size="small" onChange={(e) => nav(`/projects/${e.target.value}`)}>
            {projects && projects.map((p) => (
              <MenuItem key={p._id} value={p._id.toString()}>{p.title}</MenuItem>
            ))}
          </Select>
          <Typography variant="h5">{project.title}</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button onClick={() => nav('/projects')}>Back</Button>
          <Button color="error" onClick={() => setDeleteDialogOpen(true)}>Delete Project</Button>
        </Box>
      </Box>
      <ProjectBoard project={project} onChange={onChange} tasks={tasks} />

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Project</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete "{project?.title}"?</Typography>
          <Typography variant="body2" color="text.secondary">This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button color="error" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
