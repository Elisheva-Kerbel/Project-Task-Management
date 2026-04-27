import React from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Container from '@mui/material/Container'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import ProjectsList from './pages/ProjectsList'
import ProjectDetails from './pages/ProjectDetails'
import Header from './components/Header'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2B6CB0' },
    background: { default: '#F6F7F8', paper: '#FFFFFF' }
  },
  shape: { borderRadius: 8 },
  typography: { fontFamily: 'Roboto, Arial, sans-serif' }
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Header />
      <Container maxWidth="xl" sx={{ mt: 2 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<ProjectsList />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
        </Routes>
      </Container>
    </ThemeProvider>
  )
}
