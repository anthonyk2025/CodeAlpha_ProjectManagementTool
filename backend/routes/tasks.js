import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createTask, listTasks, updateTask, deleteTask } from '../controllers/tasks.js';

const router = Router();
router.use(protect);
router.post('/', createTask);
router.get('/project/:projectId', listTasks);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

export default router;
