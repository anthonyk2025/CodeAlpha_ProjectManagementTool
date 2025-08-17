import Comment from '../models/Comment.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

export const addComment = async (req, res) => {
  try {
    const { taskId, text } = req.body;
    const comment = await Comment.create({ task: taskId, author: req.user.id, text });
    const task = await Task.findById(taskId);
    const io = req.app.get('io');
    io.to(`project:${task.project}`).emit('commentAdded', { ...comment.toObject(), author: req.user });
    // Notify assignees
    if (task.assignees?.length) {
      await Notification.insertMany(task.assignees.map(u => ({
        user: u, type: 'COMMENT', data: { taskId: task._id, text }
      })));
      task.assignees.forEach(u => io.to(`user:${u}`).emit('notification', { type: 'COMMENT', taskId: task._id, text }));
    }
    res.json(comment);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const getComments = async (req, res) => {
  const comments = await Comment.find({ task: req.params.taskId }).sort('createdAt').populate('author', 'name email');
  res.json(comments);
};
