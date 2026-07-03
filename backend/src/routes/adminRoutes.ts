// backend/src/routes/adminRoutes.ts
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { adminMiddleware } from '../middleware/adminAuth.js';
import { UserController } from '../controllers/userController.js';
import { prisma } from '../config/database.js';

const router = Router();
router.use(authMiddleware, adminMiddleware);
const userController = new UserController();

// Gestão de utilizadores
router.get('/users', userController.list);
router.patch('/users/:id/toggle-status', userController.toggleStatus);

// Estatísticas globais
router.get('/stats', async (req, res) => {
  const totalUtilizadores = await prisma.usuario.count();
  const totalFazendas = await prisma.fazenda.count();
  const totalPontos = await prisma.pontomonitoramento.count();
  const totalAlertas = await prisma.alerta_config.count();
  res.json({ totalUtilizadores, totalFazendas, totalPontos, totalAlertas });
});

// Listar TODAS as fazendas (com proprietário)
router.get('/fazendas', async (req, res) => {
  const fazendas = await prisma.fazenda.findMany({
    include: { usuario: { select: { nome: true, email: true } } }
  });
  res.json(fazendas);
});

// 🔥 NOVO: Listar TODOS os pontos de monitorização (com fazenda)
router.get('/pontos', async (req, res) => {
  const pontos = await prisma.pontomonitoramento.findMany({
    include: { 
      fazenda: { select: { nome_fazenda: true, usuario: { select: { nome: true } } } }
    }
  });
  res.json(pontos);
});

// 🔥 NOVO: Listar TODAS as regras de alerta (com utilizador e fazenda)
router.get('/alertas', async (req, res) => {
  const alertas = await prisma.alerta_config.findMany({
    include: { 
      usuario: { select: { nome: true, email: true } },
      fazenda: { select: { nome_fazenda: true } }
    }
  });
  res.json(alertas);
});
console.log('✅ adminRoutes.ts carregado');

export default router;