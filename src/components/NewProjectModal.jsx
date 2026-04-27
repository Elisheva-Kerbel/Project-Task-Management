import React, { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'

const emptyBoard = {
  columns: {
    backlog: { id: 'backlog', title: 'Backlog', taskIds: [] },
    inprogress: { id: 'inprogress', title: 'In progress', taskIds: [] },
    inreview: { id: 'inreview', title: 'In review', taskIds: [] },
    done: { id: 'done', title: 'Done', taskIds: [] }
  },
  tasks: {}
}

export default function NewProjectModal({ open, onClose, onCreate }) {
  const [title, setTitle] = useState('')

  const handleCreate = () => {
    const project = { title: title || 'Untitled project', data: emptyBoard }
    onCreate(project)
    setTitle('')
    onClose()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleCreate()
  }

  return (
    <Dialog open={!!open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>New Project</DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Project title"
            type="text"
            fullWidth
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">Create</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

