import React, { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useGetProjectsQuery, useAddProjectMutation, useDeleteProjectMutation } from '../slices/apiSlice'
import NewProjectModal from '../components/NewProjectModal'

export default function ProjectsList() {
  const { data: projects = [], isLoading } = useGetProjectsQuery()
  const [addProject] = useAddProjectMutation()
  const [deleteProject] = useDeleteProjectMutation()
  const auth = useSelector((s) => s.auth)
  const nav = useNavigate()
  const [openNew, setOpenNew] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState({ open: false, project: null })

  React.useEffect(() => {
    if (!auth.loggedIn) nav('/')
  }, [auth.loggedIn])

  const handleAddProject = async (project) => {
    try {
      await addProject(project).unwrap()
      setOpenNew(false)
    } catch (error) {
      console.error('Failed to create project:', error)
      alert('Failed to create project: ' + (error.data?.error || error.message))
    }
  }

  const handleDeleteProject = async () => {
    try {
      await deleteProject(deleteDialog.project._id.toString()).unwrap()
      setDeleteDialog({ open: false, project: null })
    } catch (error) {
      console.error('Failed to delete project:', error)
      alert('Failed to delete project: ' + (error.data?.error || error.message))
    }
  }

  if (isLoading) return <Typography>Loading...</Typography>

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">My Projects</Typography>
        <Button variant="contained" onClick={() => setOpenNew(true)}>New Project</Button>
      </Box>

      <Grid container spacing={2}>
        {projects.map((project) => (
          <Grid item key={project._id}>
            <Card sx={{ minWidth: 240 }}>
              <CardContent>
                <Typography variant="subtitle1">{project.title}</Typography>
                <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                  <Button size="small" variant="outlined" onClick={() => nav(`/projects/${project._id.toString()}`)}>Open</Button>
                  <Button size="small" color="error" onClick={() => setDeleteDialog({ open: true, project })}>Delete</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <NewProjectModal open={openNew} onClose={() => setOpenNew(false)} onCreate={handleAddProject} />

      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, project: null })}>
        <DialogTitle>Delete Project</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete "{deleteDialog.project?.title}"?</Typography>
          <Typography variant="body2" color="text.secondary">This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, project: null })}>Cancel</Button>
          <Button color="error" onClick={handleDeleteProject}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
