import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { syncSnapshots } from '../controllers/sync.controller.js';
import { AsyncHandler } from '../lib/errors.js';
const router = Router();
// Sync daily snapshots from Dexie → Neon
router.post('/snapshots', auth, AsyncHandler(syncSnapshots));
export default router;
//# sourceMappingURL=sync.routes.js.map