import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { listNotifs, markRead } from '../controllers/notifications.js';

const router = Router();
router.use(protect);
router.get('/', listNotifs);
router.post('/read', markRead);

export default router;
