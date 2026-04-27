import { createSlice } from '@reduxjs/toolkit'

// Load from localStorage
const loadAuthState = () => {
  try {
    const serializedState = localStorage.getItem('auth')
    if (serializedState === null) return { user: null, token: null, loggedIn: false, error: null }
    return JSON.parse(serializedState)
  } catch (err) {
    return { user: null, token: null, loggedIn: false, error: null }
  }
}

// Save to localStorage
const saveAuthState = (state) => {
  try {
    const serializedState = JSON.stringify(state)
    localStorage.setItem('auth', serializedState)
  } catch (err) {
    // Ignore
  }
}

const initialState = loadAuthState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action) {
      state.loggedIn = true
      state.user = action.payload.user
      state.token = action.payload.token
      state.error = null
      saveAuthState(state)
    },
    loginFailure(state, action) {
      state.loggedIn = false
      state.user = null
      state.token = null
      state.error = action.payload
      saveAuthState(state)
    },
    logout(state) {
      state.loggedIn = false
      state.user = null
      state.token = null
      state.error = null
      saveAuthState(state)
    },
    clearError(state) {
      state.error = null
      saveAuthState(state)
    }
  }
})

export const { loginSuccess, loginFailure, logout, clearError } = authSlice.actions
export default authSlice.reducer
