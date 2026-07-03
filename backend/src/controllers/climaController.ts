import { Request, Response, NextFunction } from 'express';
import { ClimaService } from '../services/climaService.js';

const climaService = new ClimaService();

export class ClimaController {
  async current(req: Request, res: Response, next: NextFunction) {
    try {
      const pontoId = req.params.pontoId as string;
      const data = await climaService.getCurrentForPonto(pontoId, req.user!.id);
      res.json(data);
    } catch (error) { next(error); }
  }

  async forecast(req: Request, res: Response, next: NextFunction) {
    try {
      const pontoId = req.params.pontoId as string;
      const data = await climaService.getForecastForPonto(pontoId, req.user!.id);
      res.json(data);
    } catch (error) { next(error); }
  }
}