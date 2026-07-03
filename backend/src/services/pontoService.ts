import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';

export class PontoService {
  async create(data: any, userId: string) {
    const fazenda = await prisma.fazenda.findFirst({ where: { id_fazenda: data.id_fazenda, id_usuario: userId } });
    if (!fazenda) throw new AppError('Fazenda não pertence ao utilizador', 403);
    return prisma.pontomonitoramento.create({ data });
  }

  async findAllByUser(userId: string) {
    return prisma.pontomonitoramento.findMany({
      where: { fazenda: { id_usuario: userId } },
      include: { fazenda: { select: { nome_fazenda: true } } },
    });
  }

  async findById(id: string, userId: string) {
    const ponto = await prisma.pontomonitoramento.findFirst({
      where: { id_ponto: id, fazenda: { id_usuario: userId } },
    });
    if (!ponto) throw new AppError('Ponto não encontrado', 404);
    return ponto;
  }

  async update(id: string, data: any, userId: string) {
    await this.findById(id, userId);
    return prisma.pontomonitoramento.update({ where: { id_ponto: id }, data });
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    return prisma.pontomonitoramento.delete({ where: { id_ponto: id } });
  }
}