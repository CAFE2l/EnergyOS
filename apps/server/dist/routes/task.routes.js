import { Router } from 'express';
import { getTodayTasks, createTask, updateTask, deleteTask, } from '../controllers/task.controller.js';
import { auth } from '../middleware/auth.js';
const router = Router();
router.use(auth);
router.get('/', getTodayTasks);
router.post('/', createTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
export default router;
//# sourceMappingURL=task.routes.js.map