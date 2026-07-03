import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError.js';

export function adminMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    throw new AppError('Acesso negado: privilégios de administrador necessários', 403);
  }
  next();
}