import React, { useState } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'

export default function TaskCard({ task, updateTask, deleteTask, moveTask }) {
  const [anchorEl, setAnchorEl] = useState(null)
  const [editOpen, setEditOpen] = useState(false)
  const [value, setValue] = useState(task.title)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [form, setForm] = useState({ title: task.title, description: task.description || '', estimate: task.estimate || '' })

  const openMenu = (e) => setAnchorEl(e.currentTarget)
  const closeMenu = () => setAnchorEl(null)

  const onSave = () => {
    updateTask(task._id, { title: value })
    setEditOpen(false)
    closeMenu()
  }

  const onDelete = () => {
    deleteTask(task._id)
    closeMenu()
  }

  const changeStatus = (status) => {
    try {
      updateTask(task._id, { status })
    } catch (e) {
      console.error('changeStatus failed', e)
    }
    closeMenu()
  }

  const openDetails = () => {
    setForm({ title: task.title, description: task.description || '', estimate: task.estimate || '', status: findStatus() })
    setDetailsOpen(true)
  }

  function findStatus() {
    // try to read from task._column if provided, otherwise default to backlog
    return task.status || 'backlog'
  }

  const saveDetails = () => {
    try {
      updateTask(task._id, { title: form.title, description: form.description, estimate: form.estimate, status: form.status })
      setDetailsOpen(false)
    } catch (e) {
      console.error('saveDetails failed', e)
      alert('Failed to save details')
    }
  }

  // also update task status in-place so UI is consistent
  React.useEffect(() => {
    // no-op placeholder; leaving for possible future sync
  }, [task])

  return (
    <>
      <Card variant="outlined" className="task-card">
        <CardContent sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1, p: 1, cursor: 'pointer' }} onClick={openDetails}>
          <div>
            <Typography className="title">{task.title}</Typography>
            <Typography className="meta">{task.description || "This item hasn't been started"}</Typography>
          </div>
          <div>
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); openMenu(e); }}>
              <MoreVertIcon fontSize="small" />
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenu}>
              <MenuItem onClick={() => { setEditOpen(true); closeMenu(); }}>
                <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
              </MenuItem>
              <MenuItem onClick={onDelete}>
                <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
              </MenuItem>
              <Divider />
              <MenuItem disabled sx={{ opacity: 0.8 }}>Change status</MenuItem>
              <MenuItem onClick={() => changeStatus('backlog')}>Backlog</MenuItem>
              <MenuItem onClick={() => changeStatus('inprogress')}>In progress</MenuItem>
              <MenuItem onClick={() => changeStatus('inreview')}>In review</MenuItem>
              <MenuItem onClick={() => changeStatus('done')}>Done</MenuItem>
            </Menu>
          </div>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onClose={() => setEditOpen(false)}>
        <DialogTitle>Edit item</DialogTitle>
        <form onSubmit={(e) => { e.preventDefault(); onSave(); }}>
          <DialogContent>
            <TextField fullWidth value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Item details</DialogTitle>
        <form onSubmit={(e) => { e.preventDefault(); saveDetails(); }}>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField label="Title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} fullWidth />
              <TextField label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} fullWidth multiline minRows={3} />
              <TextField label="Estimate" value={form.estimate} onChange={(e) => setForm((f) => ({ ...f, estimate: e.target.value }))} fullWidth />
              <FormControl fullWidth>
                <InputLabel id={`status-label-${task._id}`}>Status</InputLabel>
                <Select
                  labelId={`status-label-${task._id}`}
                  value={form.status}
                  label="Status"
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <MenuItem value="backlog">Backlog</MenuItem>
                  <MenuItem value="inprogress">In progress</MenuItem>
                  <MenuItem value="inreview">In review</MenuItem>
                  <MenuItem value="done">Done</MenuItem>
                </Select>
              </FormControl>
              <Divider />
              <Typography variant="caption">Created: {new Date(task.createdAt || Date.now()).toLocaleString()}</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDetailsOpen(false)}>Close</Button>
            <Button color="error" onClick={() => { deleteTask(task._id); setDetailsOpen(false); }}>Delete</Button>
            <Button type="submit" variant="contained">Save</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}
