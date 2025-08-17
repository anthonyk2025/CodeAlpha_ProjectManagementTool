import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { addComment, getComments } from '../controllers/comments.js';

const router = Router();
router.use(protect);
router.post('/', addComment);
router.get('/:taskId', getComments);

export default router;
