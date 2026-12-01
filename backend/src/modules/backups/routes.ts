import { Router } from 'express';
import * as controller from './controller';
// IMPORTANT: Attach your existing authentication middleware and RBAC permission middleware to every route before production.
const router = Router();
router.get('/backups', controller.getBackups);
router.post('/backup', controller.createBackup)
// router.get('/stats', controller.backupStats);
// router.post('/', controller.createBackup);
// router.post('/:id/verify', controller.verifyBackup);
// router.get('/:id/download', controller.downloadBackup);
// router.post('/:id/restore', controller.restoreBackup);
// router.delete('/:id', controller.deleteBackup);
export default router;
