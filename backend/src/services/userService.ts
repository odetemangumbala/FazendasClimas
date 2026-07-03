import { prisma } from '../config/database.js';
import bcrypt from 'bcryptjs';
import { AppError } from '../errors/AppError.js';

export class UserService {
  async findAll() {
    return prisma.usuario.findMany({
      select: { id_usuario: true, nome: true, email: true, tipo_usuario: true, status: true },
    });
  }

  async toggleStatus(id: string) {
    const user = await prisma.usuario.findUnique({ where: { id_usuario: id } });
    if (!user) throw new AppError('Utilizador não encontrado', 404);
    return prisma.usuario.update({
      where: { id_usuario: id },
      data: { status: !user.status },
    });
  }
}