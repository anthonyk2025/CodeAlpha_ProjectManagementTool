import { Router } from 'express';
import { protect } from '../middleware/auth.js';
// ✅ Import the new addMember function
import { createProject, myProjects, getProject, updateProject, deleteProject, addMember } from '../controllers/projects.js';

const router = Router();
router.use(protect);

router.post('/', createProject);
router.get('/', myProjects);
router.get('/:id', getProject);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);

// ✅ ADD THIS NEW ROUTE for adding members
router.post('/:projectId/members', addMember);

export default router;