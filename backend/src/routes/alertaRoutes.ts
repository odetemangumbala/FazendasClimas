import { Router } from 'express';
import { AlertaController } from '../controllers/alertaController.js';
import { AlertaService } from '../services/alertaService.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validator.js';
import { createRegraAlertaSchema, updateRegraAlertaSchema } from '../schemas/alertaSchemas.js';

const router = Router();
router.use(authMiddleware);

const controller = new AlertaController();
const alertaService = new AlertaService(); 

// Rotas de regras
router.post('/regras', validate(createRegraAlertaSchema), controller.createRegra);
router.get('/regras', controller.listRegras);
router.get('/regras/:id', controller.obterRegra); // <-- NOVA ROTA
router.put('/regras/:id', validate(updateRegraAlertaSchema), controller.updateRegra);
router.delete('/regras/:id', controller.deleteRegra);

// Verificação manual
router.post('/verificar', controller.dispararAgora);

// Alertas disparados
router.get('/disparados', async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const role = req.user!.role;
    const alertas = await alertaService.listarDisparados(userId, role);
    res.json(alertas);
  } catch (error) { next(error); }
});

// Marcar alerta como lido
router.patch('/disparados/:id/ler', async (req, res, next) => {
  try {
    const alerta = await alertaService.marcarComoLido(req.params.id, req.user!.id);
    res.json(alerta);
  } catch (error) { next(error); }
});

export default router;