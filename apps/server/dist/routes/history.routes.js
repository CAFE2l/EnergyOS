import { Router } from 'express';
import { getHistory } from '../controllers/history.controller.js';
import { auth } from '../middleware/auth.js';
const router = Router();
router.use(auth);
router.get('/', getHistory);
export default router;
//# sourceMappingURL=history.routes.js.map