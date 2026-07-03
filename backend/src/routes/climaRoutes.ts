import { Router } from 'express';
import { ClimaController } from '../controllers/climaController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);
const controller = new ClimaController();

router.get('/current/:pontoId', controller.current);
router.get('/forecast/:pontoId', controller.forecast);

export default router;