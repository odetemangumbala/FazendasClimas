// backend/src/controllers/alertaController.ts
import { Request, Response, NextFunction } from 'express';
import { AlertaService } from '../services/alertaService.js';

const alertaService = new AlertaService();

export class AlertaController {
  // ========== REGRAS ==========
  async createRegra(req: Request, res: Response, next: NextFunction) {
    try {
      const regra = await alertaService.createRegra(req.body, req.user!.id);
      res.status(201).json(regra);
    } catch (error) { next(error); }
  }

  async listRegras(req: Request, res: Response, next: NextFunction) {
    try {
      const regras = await alertaService.listRegras(req.user!.id);
      res.json(regras);
    } catch (error) { next(error); }
  }

  // NOVO: Obter uma regra específica (para edição)
  async obterRegra(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const regra = await alertaService.obterRegra(id, req.user!.id);
      res.json(regra);
    } catch (error) { next(error); }
  }

  async updateRegra(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const regra = await alertaService.updateRegra(id, req.body, req.user!.id);
      res.json(regra);
    } catch (error) { next(error); }
  }

  async deleteRegra(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      await alertaService.deleteRegra(id, req.user!.id);
      res.status(204).send();
    } catch (error) { next(error); }
  }

  // ========== VERIFICAÇÃO E DISPARO ==========
  async dispararAgora(req: Request, res: Response, next: NextFunction) {
    try {
      await alertaService.verificarDispararAlertas();
      res.json({ message: 'Verificação de alertas concluída' });
    } catch (error) { next(error); }
  }
}