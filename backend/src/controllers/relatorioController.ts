import { Request, Response, NextFunction } from 'express';
import { RelatorioService } from '../services/relatorioService.js';

const relatorioService = new RelatorioService();

export class RelatorioController {
  async historico(req: Request, res: Response, next: NextFunction) {
    try {
      const fazendaId = req.params.fazendaId as string;
      const dias = req.query.dias ? parseInt(req.query.dias as string) : 30;
      const data = await relatorioService.getHistoricoClima(fazendaId, req.user!.id, dias);
      res.json(data);
    } catch (error) { next(error); }
  }
}