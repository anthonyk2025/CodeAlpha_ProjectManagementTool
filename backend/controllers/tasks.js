import Task from '../models/Task.js';
import Notification from '../models/Notification.js';

// A helper function to define the population logic in one place
const populateFields = { path: 'assignees', select: 'name email' };

export const createTask = async (req, res) => {
  try {
    // --- DEBUG LOG 1: What data did the server receive from the frontend? ---
    console.log('[BACKEND LOG] Received request to create task with body:', req.body);
    
    const { title, description, status, dueDate, assignees, project } = req.body;
    const taskData = { title, description, status, dueDate, assignees, project };
    
    let task = await Task.create(taskData);
    task = await task.populate(populateFields);

    // --- DEBUG LOG 2: Was the task successfully saved to the database? ---
    console.log('[BACKEND LOG] Task created successfully in DB:', JSON.stringify(task, null, 2));

    const io = req.app.get('io');

    // --- DEBUG LOG 3: Are we about to emit the socket event to the correct project room? ---
    console.log(`[BACKEND LOG] Emitting 'taskCreated' event to project room: project:${task.project}`);
    
    io.to(`project:${task.project}`).emit('taskCreated', task);

    // Notification logic
    if (task.assignees?.length) {
      await Notification.insertMany(task.assignees.map(u => ({
        user: u._id, type: 'TASK_ASSIGNED', data: { taskId: task._id, title: task.title, project: task.project }
      })));
      task.assignees.forEach(u => io.to(`user:${u._id}`).emit('notification', { type: 'TASK_ASSIGNED', taskId: task._id, title: task.title }));
    }

    res.status(201).json(task);
  } catch (e) {
    // --- DEBUG LOG 4: If something went wrong, what was the error? ---
    console.error('[BACKEND ERROR] An error occurred while creating a task:', e);
    res.status(500).json({ message: e.message });
  }
};

export const listTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate(populateFields) // This ensures assignees are included
      .sort({ order: 1, createdAt: -1 });

    res.json(tasks);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, assignees } = req.body;
    const updateFields = { title, description, status, dueDate, assignees };

    // POPULATE the response from the update operation
    const task = await Task.findByIdAndUpdate(req.params.id, updateFields, { new: true })
      .populate(populateFields); // Also populate here for instant UI updates

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const io = req.app.get('io');
    io.to(`project:${task.project}`).emit('taskUpdated', task);
    res.json(task);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    await task.deleteOne();
    const io = req.app.get('io');
    io.to(`project:${task.project}`).emit('taskDeleted', { _id: task._id });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};