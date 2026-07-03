import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import fazendaRoutes from './fazendaRoutes.js';
import pontoRoutes from './pontoRoutes.js';
import climaRoutes from './climaRoutes.js';
import alertaRoutes from './alertaRoutes.js';
import relatorioRoutes from './relatorioRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/fazendas', fazendaRoutes);
router.use('/pontos', pontoRoutes);
router.use('/clima', climaRoutes);
router.use('/alertas', alertaRoutes);
router.use('/relatorios', relatorioRoutes);
router.use('/admin', adminRoutes);

export default router;