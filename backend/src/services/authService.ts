import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors/AppError.js';

export class AuthService {
  async register(data: { nome: string; email: string; senha: string; telefone?: string }) {
    const existing = await prisma.usuario.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError('Email já registado', 400);
    const hashed = await bcrypt.hash(data.senha, 10);
    const user = await prisma.usuario.create({
      data: {
        nome: data.nome,
        email: data.email,
        senha: hashed,
        telefone: data.telefone,
        tipo_usuario: 'USER',
      },
      select: { id_usuario: true, nome: true, email: true, tipo_usuario: true },
    });
    return user;
  }


async login(email: string, senha: string) {
  const user = await prisma.usuario.findUnique({ where: { email } });
  if (!user || !user.status) throw new AppError('Credenciais inválidas', 401);
  const valid = await bcrypt.compare(senha, user.senha);
  if (!valid) throw new AppError('Credenciais inválidas', 401);

  // Garantir que são strings
  const secret = String(env.JWT_SECRET);
  const expiresIn = String(env.JWT_EXPIRES_IN);

  
  const token = jwt.sign(
    { id: user.id_usuario, email: user.email, role: user.tipo_usuario },
    secret,
    { expiresIn } as any  
  );

  return {
    token,
    user: { id: user.id_usuario, nome: user.nome, email: user.email, role: user.tipo_usuario },
  };
}
}
