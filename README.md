# Project Board (Vite + React + MUI + Express + MongoDB)

This is a full-stack project that implements a kanban-style project management board using Material UI and `react-beautiful-dnd` for drag/drop. It uses Express.js backend with MongoDB for data persistence and JWT for authentication.

## Features
- User registration and login
- Create and manage projects
- Drag and drop tasks between columns
- Real-time data persistence

## Quick start:

### Backend Setup
1. Install MongoDB locally or use a cloud service like MongoDB Atlas.
2. Update `server/.env` with your MongoDB URI and JWT secret.

```bash
cd server
npm install
npm run dev
```

### Frontend Setup
```bash
npm install
npm run dev
```

Open http://localhost:5173 for the frontend, backend runs on http://localhost:5000.

## API Endpoints
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login
- GET /api/projects - Get user's projects
- POST /api/projects - Create project
- PATCH /api/projects/:id - Update project data
- POST /api/tasks - Add task
- PATCH /api/tasks/:id - Update task
# Project-Task-Management
