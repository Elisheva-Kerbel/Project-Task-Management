const mongoose = require('mongoose');
const Project = require('./models/Project');
const Task = require('./models/Task');
require('dotenv').config();

async function migrateTasks() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/project-board');

    const projects = await Project.find({});
    for (const project of projects) {
      if (project.data && project.data.tasks) {
        const tasks = Object.values(project.data.tasks);
        for (const task of tasks) {
          const newTask = new Task({
            title: task.title,
            description: task.description || '',
            status: task.status,
            project: project._id,
            user: project.user,
            createdAt: task.createdAt || new Date()
          });
          await newTask.save();
        }
        // Remove tasks from project
        project.data.tasks = {};
        await project.save();
      }
    }
    console.log('Migration completed');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateTasks();