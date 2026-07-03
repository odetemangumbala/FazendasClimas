// backend/src/services/alertaService.ts
import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';
import { WeatherApiService } from './WeatherApiService.js';

const weatherApi = new WeatherApiService();

export class AlertaService {
  // ========== REGRAS DE ALERTA (CRUD) ==========
  async createRegra(data: any, userId: string) {
    if (data.id_fazenda) {
      const fazenda = await prisma.fazenda.findFirst({ where: { id_fazenda: data.id_fazenda, id_usuario: userId } });
      if (!fazenda) throw new AppError('Fazenda não pertence ao utilizador', 403);
    }
    if (data.id_ponto) {
      const ponto = await prisma.pontomonitoramento.findFirst({
        where: { id_ponto: data.id_ponto, fazenda: { id_usuario: userId } },
      });
      if (!ponto) throw new AppError('Ponto não pertence ao utilizador', 403);
    }
    return prisma.alerta_config.create({
      data: { ...data, id_usuario: userId },
    });
  }

  async listRegras(userId: string) {
    return prisma.alerta_config.findMany({
      where: { id_usuario: userId },
      include: { fazenda: true, ponto: true },
    });
  }

  async obterRegra(id: string, userId: string) {
    const regra = await prisma.alerta_config.findFirst({
      where: { id_config: id, id_usuario: userId },
    });
    if (!regra) throw new AppError('Regra não encontrada', 404);
    return regra;
  }

  async updateRegra(id: string, data: any, userId: string) {
    const regra = await prisma.alerta_config.findFirst({ where: { id_config: id, id_usuario: userId } });
    if (!regra) throw new AppError('Regra não encontrada', 404);
    return prisma.alerta_config.update({ where: { id_config: id }, data });
  }

  async deleteRegra(id: string, userId: string) {
    const regra = await prisma.alerta_config.findFirst({ where: { id_config: id, id_usuario: userId } });
    if (!regra) throw new AppError('Regra não encontrada', 404);
    return prisma.alerta_config.delete({ where: { id_config: id } });
  }

  // ========== VERIFICAÇÃO E DISPARO ==========
  async verificarDispararAlertas() {
    // 1. Verificar regras personalizadas
    const regras = await prisma.alerta_config.findMany({ where: { ativo: true } });
    for (const regra of regras) {
      let ponto = null;
      let fazenda = null;
      if (regra.id_ponto) {
        ponto = await prisma.pontomonitoramento.findUnique({ where: { id_ponto: regra.id_ponto } });
      } else if (regra.id_fazenda) {
        fazenda = await prisma.fazenda.findUnique({ where: { id_fazenda: regra.id_fazenda } });
      }
      if (!ponto && !fazenda) continue;

      let lat: number | null = null;
      let lon: number | null = null;
      if (ponto) {
        lat = ponto.latitude.toNumber();
        lon = ponto.longitude.toNumber();
      } else if (fazenda) {
        lat = fazenda.latitude.toNumber();
        lon = fazenda.longitude.toNumber();
      }
      if (lat === null || lon === null) continue;

      const current = await weatherApi.getCurrentWeather(lat, lon);
      let disparado = false;
      let mensagem = '';
      let nivel = 'MEDIO';

      if (regra.min_temp && current.temperatura < regra.min_temp) {
        mensagem = `Temperatura abaixo de ${regra.min_temp}°C (atual ${current.temperatura}°C)`;
        disparado = true;
      } else if (regra.max_temp && current.temperatura > regra.max_temp) {
        mensagem = `Temperatura acima de ${regra.max_temp}°C (atual ${current.temperatura}°C)`;
        disparado = true;
        nivel = 'ALTO';
      } else if (regra.vento_max && current.velocidade_vento > regra.vento_max) {
        mensagem = `Vento acima de ${regra.vento_max} m/s (atual ${current.velocidade_vento} m/s)`;
        disparado = true;
      } else if (regra.chuva_prob_min) {
        const forecast = await weatherApi.getForecast(lat, lon);
        const prob = forecast[0]?.probabilidade_chuva || 0;
        if (prob >= regra.chuva_prob_min) {
          mensagem = `Probabilidade de chuva de ${prob}% ultrapassou limite de ${regra.chuva_prob_min}%`;
          disparado = true;
        }
      }

      if (disparado) {
        await prisma.alerta_disparado.create({
          data: {
            tipo_alerta: regra.min_temp || regra.max_temp ? 'TEMPERATURA' : (regra.vento_max ? 'VENTO' : 'CHUVA'),
            mensagem,
            nivel_risco: nivel as any,
            id_fazenda: regra.id_fazenda || (ponto ? ponto.id_fazenda : ''),
            id_ponto: regra.id_ponto,
            id_regra: regra.id_config,
            id_usuario: regra.id_usuario,
          },
        });
      }
    }

    // 2. Alertas normais (pré‑definidos) – ativos para todos os pontos
    const todosPontos = await prisma.pontomonitoramento.findMany({
      include: { fazenda: true }
    });

    for (const ponto of todosPontos) {
      const lat = ponto.latitude.toNumber();
      const lon = ponto.longitude.toNumber();
      const current = await weatherApi.getCurrentWeather(lat, lon);
      const forecast = await weatherApi.getForecast(lat, lon);
      const probChuva = forecast[0]?.probabilidade_chuva || 0;

      const alertasPadrao = [];

      // Geada
      if (current.temperatura < 0) {
        alertasPadrao.push({
          tipo: 'GEADA',
          mensagem: `Temperatura abaixo de 0°C (atual ${current.temperatura}°C). Risco de geada!`,
          nivel: 'ALTO'
        });
      }

      // Calor extremo
      if (current.temperatura > 35) {
        alertasPadrao.push({
          tipo: 'CALOR_EXTREMO',
          mensagem: `Temperatura acima de 35°C (atual ${current.temperatura}°C). Risco de estresse térmico.`,
          nivel: 'ALTO'
        });
      }

      // Vento forte (convertido para km/h, pois a API devolve em m/s)
      const ventoKmh = current.velocidade_vento * 3.6;
      if (ventoKmh > 40) {
        alertasPadrao.push({
          tipo: 'VENTO_FORTE',
          mensagem: `Vento acima de 40 km/h (atual ${ventoKmh.toFixed(1)} km/h).`,
          nivel: 'MEDIO'
        });
      }

      // Chuva intensa
      if (probChuva > 80) {
        alertasPadrao.push({
          tipo: 'CHUVA_INTENSA',
          mensagem: `Probabilidade de chuva superior a 80% (atual ${probChuva}%).`,
          nivel: 'ALTO'
        });
      }

      // Guardar alertas normais (evitar duplicados nas últimas 6h)
      for (const alerta of alertasPadrao) {
        const existe = await prisma.alerta_disparado.findFirst({
          where: {
            id_ponto: ponto.id_ponto,
            tipo_alerta: alerta.tipo,
            data_emissao: { gte: new Date(Date.now() - 6 * 60 * 60 * 1000) },
            status: 'ATIVO'
          }
        });
        if (!existe) {
          await prisma.alerta_disparado.create({
            data: {
              tipo_alerta: alerta.tipo,
              mensagem: alerta.mensagem,
              nivel_risco: alerta.nivel as any,
              id_fazenda: ponto.id_fazenda,
              id_ponto: ponto.id_ponto,
              id_usuario: ponto.fazenda.id_usuario,
              status: 'ATIVO'
            }
          });
        }
      }
    }
  }

  // ========== ALERTAS DISPARADOS ==========
  async listarDisparados(userId: string, role: string) {
    const where = role === 'ADMIN' ? {} : { id_usuario: userId };
    return prisma.alerta_disparado.findMany({
      where,
      include: {
        fazenda: { select: { nome_fazenda: true } },
        ponto: { select: { nome_ponto: true } },
        regra: { select: { nome: true } }
      },
      orderBy: { data_emissao: 'desc' }
    });
  }

  async marcarComoLido(id: string, userId: string) {
    const alerta = await prisma.alerta_disparado.findFirst({
      where: { id_alerta: id, id_usuario: userId }
    });
    if (!alerta) throw new AppError('Alerta não encontrado', 404);
    return prisma.alerta_disparado.update({
      where: { id_alerta: id },
      data: { status: 'LIDO', data_leitura: new Date() }
    });
  }
}