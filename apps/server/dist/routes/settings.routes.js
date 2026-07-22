import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getSettings, updateProfileSettings, updateAppearanceSettings, updateMissionSettings, updateNotificationSettings, updateAllSettings, deleteAccount, exportData, } from '../controllers/settings.controller.js';
const router = Router();
router.use(auth);
router.get('/', getSettings);
router.put('/', updateAllSettings);
router.put('/profile', updateProfileSettings);
router.put('/appearance', updateAppearanceSettings);
router.put('/mission', updateMissionSettings);
router.put('/notifications', updateNotificationSettings);
router.get('/export', exportData);
router.delete('/account', deleteAccount);
export default router;
//# sourceMappingURL=settings.routes.js.map