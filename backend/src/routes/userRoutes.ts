import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/auth.js';
import { adminMiddleware } from '../middleware/adminAuth.js';

const router = Router();
router.use(authMiddleware, adminMiddleware);
const controller = new UserController();

router.get('/', controller.list);
router.patch('/:id/toggle-status', controller.toggleStatus);

export default router;