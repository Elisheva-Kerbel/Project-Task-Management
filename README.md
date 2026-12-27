# Task Management System (Project Board)

A full stack Kanban board for managing projects and tasks. Listed on my CV as "Task Management System".

## Features
- Registration and login with JWT, passwords hashed with bcrypt
- Each user sees only their own projects and tasks
- Create and delete projects
- Board with four columns: Backlog, In progress, In review, Done
- Drag and drop between columns, plus edit, delete and change status from the card menu
- Keyword filter on the board

## Tech stack
- Client: React 18, Vite, Redux Toolkit (RTK Query), Material UI, react-beautiful-dnd
- Server: Node.js, Express, Mongoose
- Database: MongoDB

## Running locally
Requires Node.js and MongoDB.

Server:
```bash
cd server
cp .env.example .env   # then set your own JWT_SECRET
npm install
npm run dev
```

Client (from the repository root):
```bash
npm install
npm run dev
```

The client runs on http://localhost:5173 and the API on http://localhost:5001.

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Sign up, sign in |
| GET, POST | /api/projects | List and create projects |
| PATCH, DELETE | /api/projects/:id | Update or delete a project |
| GET | /api/tasks/:projectId | Tasks of a project |
| POST | /api/tasks | Add a task |
| PATCH, DELETE | /api/tasks/:id | Update or delete a task |
