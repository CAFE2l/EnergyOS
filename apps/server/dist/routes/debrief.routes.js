import { Router } from 'express';
import { createDebrief, getDebriefByDate } from '../controllers/debrief.controller.js';
import { auth } from '../middleware/auth.js';
const router = Router();
router.use(auth);
router.post('/', createDebrief);
router.get('/:date', getDebriefByDate);
export default router;
//# sourceMappingURL=debrief.routes.js.map