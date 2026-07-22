import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { AsyncHandler } from '../lib/errors.js';
import { deleteAvatar, updateAvatar, updateEmail, updateName, updatePassword } from '../controllers/user.controller.js';
const router = Router();
router.patch('/name', auth, AsyncHandler(updateName));
router.patch('/email', auth, AsyncHandler(updateEmail));
router.patch('/password', auth, AsyncHandler(updatePassword));
router.patch('/avatar', auth, AsyncHandler(updateAvatar));
router.delete('/avatar', auth, AsyncHandler(deleteAvatar));
export default router;
//# sourceMappingURL=user.routes.js.map