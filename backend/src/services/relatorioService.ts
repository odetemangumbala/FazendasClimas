import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';

export class RelatorioService {
  async getHistoricoClima(fazendaId: string, userId: string, dias = 30) {
    const fazenda = await prisma.fazenda.findFirst({ where: { id_fazenda: fazendaId, id_usuario: userId } });
    if (!fazenda) throw new AppError('Fazenda não encontrada', 404);

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - dias);
    const pontos = await prisma.pontomonitoramento.findMany({ where: { id_fazenda: fazendaId } });
    const pontosIds = pontos.map(p => p.id_ponto);

    const historico = await prisma.climaatual.findMany({
      where: { id_ponto: { in: pontosIds }, data_hora: { gte: startDate } },
      orderBy: { data_hora: 'asc' },
    });

    const daily: any = {};
    for (const reg of historico) {
      const day = reg.data_hora.toISOString().split('T')[0];
      if (!daily[day]) daily[day] = { temps: [], humidades: [], ventos: [], count: 0 };
      daily[day].temps.push(Number(reg.temperatura));
      daily[day].humidades.push(Number(reg.humidade));
      daily[day].ventos.push(Number(reg.velocidade_vento));
      daily[day].count++;
    }

    const result = Object.entries(daily).map(([date, vals]: [string, any]) => ({
      date,
      temp_min: Math.min(...vals.temps),
      temp_max: Math.max(...vals.temps),
      temp_media: vals.temps.reduce((a: number, b: number) => a + b, 0) / vals.count,
      humidade_media: vals.humidades.reduce((a: number, b: number) => a + b, 0) / vals.count,
      vento_medio: vals.ventos.reduce((a: number, b: number) => a + b, 0) / vals.count,
    }));
    return result;
  }
}