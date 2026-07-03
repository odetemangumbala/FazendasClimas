import { Request, Response, NextFunction } from 'express';
import { FazendaService } from '../services/fazendaService.js';

const fazendaService = new FazendaService();

export class FazendaController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const fazenda = await fazendaService.create(req.body, req.user!.id);
      res.status(201).json(fazenda);
    } catch (error) { next(error); }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await fazendaService.findAllByUser(req.user!.id, page, limit);
      res.json(result);
    } catch (error) { next(error); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const fazenda = await fazendaService.findById(id, req.user!.id);
      res.json(fazenda);
    } catch (error) { next(error); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const fazenda = await fazendaService.update(id, req.body, req.user!.id);
      res.json(fazenda);
    } catch (error) { next(error); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      await fazendaService.delete(id, req.user!.id);
      res.status(204).send();
    } catch (error) { next(error); }
  }
}