import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';

export class FazendaService {
  async create(data: any, userId: string) {
    return prisma.fazenda.create({
      data: { ...data, id_usuario: userId },
    });
  }

  async findAllByUser(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [fazendas, total] = await Promise.all([
      prisma.fazenda.findMany({
        where: { id_usuario: userId },
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
      }),
      prisma.fazenda.count({ where: { id_usuario: userId } }),
    ]);
    return { fazendas, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: string, userId: string) {
    const fazenda = await prisma.fazenda.findFirst({ where: { id_fazenda: id, id_usuario: userId } });
    if (!fazenda) throw new AppError('Fazenda não encontrada', 404);
    return fazenda;
  }

  async update(id: string, data: any, userId: string) {
    await this.findById(id, userId);
    return prisma.fazenda.update({ where: { id_fazenda: id }, data });
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    return prisma.fazenda.delete({ where: { id_fazenda: id } });
  }
}