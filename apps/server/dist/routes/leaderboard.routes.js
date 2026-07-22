import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getLeaderboard, publishToLeaderboard, } from '../controllers/leaderboard.controller.js';
const router = Router();
// Authenticated read of public weekly rankings
router.get('/', auth, getLeaderboard);
// Opt-in publish (sets isPublic = true)
router.post('/publish', auth, publishToLeaderboard);
export default router;
//# sourceMappingURL=leaderboard.routes.js.map