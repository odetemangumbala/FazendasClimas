import { Router } from 'express';
import { RelatorioController } from '../controllers/relatorioController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);
const controller = new RelatorioController();

router.get('/historico/:fazendaId', controller.historico);

export default router;