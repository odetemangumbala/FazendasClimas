import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) throw new AppError('Token não fornecido', 401);

  const [, token] = authHeader.split(' ');
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; email: string; role: string };
    
    // Garantir que role é um dos valores válidos
    const role = decoded.role === 'ADMIN' ? 'ADMIN' : 'USER';
    
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role,
    };
    next();
  } catch {
    throw new AppError('Token inválido', 401);
  }
}