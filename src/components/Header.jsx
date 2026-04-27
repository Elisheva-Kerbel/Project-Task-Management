import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import { logout } from '../slices/authSlice'

export default function Header() {
  const auth = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const nav = useNavigate()

  if (!auth.loggedIn) return null

  const handleLogout = () => {
    dispatch(logout())
    nav('/')
  }

  return (
    <AppBar position="static" sx={{ mb: 2 }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Project Board - Welcome, {auth.user?.name || auth.user?.username}
        </Typography>
        <Button color="inherit" onClick={() => nav('/projects')}>
          Projects
        </Button>
        <Button color="inherit" onClick={handleLogout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  )
}