import { Request, Response, NextFunction } from 'express';
import { PontoService } from '../services/pontoService.js';

const pontoService = new PontoService();

export class PontoController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const ponto = await pontoService.create(req.body, req.user!.id);
      res.status(201).json(ponto);
    } catch (error) { next(error); }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const pontos = await pontoService.findAllByUser(req.user!.id);
      res.json(pontos);
    } catch (error) { next(error); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const ponto = await pontoService.findById(id, req.user!.id);
      res.json(ponto);
    } catch (error) { next(error); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const ponto = await pontoService.update(id, req.body, req.user!.id);
      res.json(ponto);
    } catch (error) { next(error); }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      await pontoService.delete(id, req.user!.id);
      res.status(204).send();
    } catch (error) { next(error); }
  }
}