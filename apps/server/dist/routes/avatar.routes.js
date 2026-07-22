import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { saveAvatarUrl, deleteUserAvatar } from '../controllers/avatar.controller.js';
import { AsyncHandler } from '../lib/errors.js';
const router = Router();
// Save avatar URL (after direct Cloudinary upload)
router.post('/', auth, AsyncHandler(saveAvatarUrl));
// Delete avatar
router.delete('/', auth, AsyncHandler(deleteUserAvatar));
export default router;
//# sourceMappingURL=avatar.routes.js.map