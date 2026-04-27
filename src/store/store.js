import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../slices/authSlice'
import projectsReducer from '../slices/projectsSlice'
import { apiSlice } from '../slices/apiSlice'

export default configureStore({
  reducer: {
    auth: authReducer,
    projects: projectsReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
})
