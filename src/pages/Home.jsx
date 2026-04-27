import React, { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import { useDispatch, useSelector } from 'react-redux'
import { loginSuccess, loginFailure, clearError } from '../slices/authSlice'
import { useLoginMutation, useRegisterMutation } from '../slices/apiSlice'
import { useNavigate } from 'react-router-dom'

export default function Home() {
  const dispatch = useDispatch()
  const nav = useNavigate()
  const auth = useSelector((s) => s.auth)
  const [login, { isLoading: loginLoading }] = useLoginMutation()
  const [register, { isLoading: registerLoading }] = useRegisterMutation()
  const [isRegister, setIsRegister] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    name: ''
  })

  useEffect(() => {
    if (auth.loggedIn) 
      nav('/projects')
  }, [auth.loggedIn])

  useEffect(() => {
    return () => dispatch(clearError())
  }, [])

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const doLogin = async () => {
    try {
      const result = await login({ username: formData.username, password: formData.password }).unwrap()
      dispatch(loginSuccess(result))
    } catch (error) {
      dispatch(loginFailure(error.data?.error || 'Login failed'))
    }
  }

  const doRegister = async () => {
    try {
      const result = await register(formData).unwrap()
      dispatch(loginSuccess(result))
    } catch (error) {
      dispatch(loginFailure(error.data?.error || 'Registration failed'))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isRegister) {
      doRegister()
    } else {
      doLogin()
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', mt: 8, maxWidth: 420, mx: 'auto' }}>
      <Typography variant="h4">{isRegister ? 'Register' : 'Sign in'}</Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
        <TextField
          label="Username"
          name="username"
          value={formData.username}
          onChange={handleInputChange}
          fullWidth
          required
        />
        {isRegister && (
          <>
            <TextField
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleInputChange}
              fullWidth
              required
            />
            <TextField
              label="Full Name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              fullWidth
              required
            />
          </>
        )}
        <TextField
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange}
          fullWidth
          required
        />
        {auth.error && <Typography color="error">{auth.error}</Typography>}
        <Button
          type="submit"
          variant="contained"
          disabled={loginLoading || registerLoading}
        >
          {loginLoading || registerLoading ? 'Loading...' : (isRegister ? 'Register' : 'Sign in')}
        </Button>
      </Box>
      <Button onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Register"}
      </Button>
    </Box>
  )
}
