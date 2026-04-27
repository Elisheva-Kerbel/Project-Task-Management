const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  data: {
    columns: {
      type: Object, // plain object with taskIds as ObjectIds
      default: {
        backlog: { id: 'backlog', title: 'Backlog', taskIds: [] },
        inprogress: { id: 'inprogress', title: 'In progress', taskIds: [] },
        inreview: { id: 'inreview', title: 'In review', taskIds: [] },
        done: { id: 'done', title: 'Done', taskIds: [] }
      }
    }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);