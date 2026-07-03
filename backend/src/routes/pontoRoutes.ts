import { Router } from 'express';
import { PontoController } from '../controllers/pontoController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validator.js';
import { createPontoSchema, updatePontoSchema } from '../schemas/pontoSchemas.js';

const router = Router();
router.use(authMiddleware);
const controller = new PontoController();

router.post('/', validate(createPontoSchema), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.put('/:id', validate(updatePontoSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;