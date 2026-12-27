const express = require('express');
const jwt = require('jsonwebtoken');
const Task = require('../models/Task');
const Project = require('../models/Project');

const router = express.Router();

// Middleware to verify token
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get tasks for a project
router.get('/:projectId', auth, async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findOne({ _id: projectId, user: req.userId });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const tasks = await Task.find({ project: projectId, user: req.userId });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add task to project
router.post('/', auth, async (req, res) => {
  try {
    const { projectId, task } = req.body;
    const { title, status } = task;
    const project = await Project.findOne({ _id: projectId, user: req.userId });
    if (!project) return res.status(404).json({ error: 'Project not found' });

    const newTask = new Task({
      title,
      description: task.description || '',
      status,
      project: projectId,
      user: req.userId
    });
    await newTask.save();

    // Add taskId to column
    project.data.columns[status].taskIds.push(newTask._id);
    project.markModified('data.columns');
    await project.save();

    res.status(201).json(newTask);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update task
router.patch('/:id', auth, async (req, res) => {
  try {
    const { status, ...updates } = req.body;
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // If status changed, update columns
    if (status && status !== task.status) {
      const project = await Project.findOne({ _id: task.project, user: req.userId });
      if (project) {
        // Remove from old column
        project.data.columns[task.status].taskIds = project.data.columns[task.status].taskIds.filter(id => id.toString() !== req.params.id);
        // Add to new column
        project.data.columns[status].taskIds.push(task._id);
        project.markModified('data.columns');
        await project.save();
      }
    }

    if (status) task.status = status;
    Object.assign(task, updates);
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // Remove from column
    const project = await Project.findOne({ _id: task.project, user: req.userId });
    if (project) {
      Object.keys(project.data.columns).forEach(col => {
        project.data.columns[col].taskIds = project.data.columns[col].taskIds.filter(id => id.toString() !== req.params.id);
      });
      project.markModified('data.columns');
      await project.save();
    }

    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;