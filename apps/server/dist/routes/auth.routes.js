import { Router } from 'express';
import { syncUser, me, updateProfile } from '../controllers/auth.controller.js';
import { auth } from '../middleware/auth.js';
const router = Router();
router.post('/sync', auth, syncUser);
router.get('/me', auth, me);
router.put('/profile', auth, updateProfile);
export default router;
//# sourceMappingURL=auth.routes.js.map