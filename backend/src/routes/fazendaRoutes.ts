import { Router } from 'express';
import { FazendaController } from '../controllers/fazendaController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validator.js';
import { createFarmSchema, updateFarmSchema } from '../schemas/fazendaSchema.js';

const router = Router();
router.use(authMiddleware);
const controller = new FazendaController();

router.post('/', validate(createFarmSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.put('/:id', validate(updateFarmSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;