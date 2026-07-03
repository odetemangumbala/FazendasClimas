import { WeatherApiService } from './WeatherApiService.js';
import { prisma } from '../config/database.js';
import { AppError } from '../errors/AppError.js';

const weatherApi = new WeatherApiService();

export class ClimaService {
  async getCurrentForPonto(pontoId: string, userId: string) {
    const ponto = await prisma.pontomonitoramento.findFirst({
      where: { id_ponto: pontoId, fazenda: { id_usuario: userId } },
    });
    if (!ponto) throw new AppError('Ponto não encontrado', 404);

    // Converter Decimal para number
    const lat = ponto.latitude.toNumber();
    const lon = ponto.longitude.toNumber();

    const current = await weatherApi.getCurrentWeather(lat, lon);
    await prisma.climaatual.create({
      data: {
        temperatura: current.temperatura,
        humidade: current.humidade,
        velocidade_vento: current.velocidade_vento,
        pressao: current.pressao,
        sensacao_termica: current.sensacao_termica,
        condicao_climatica: current.condicao_climatica,
        id_ponto: pontoId,
      },
    });
    return { ponto: ponto.nome_ponto, ...current };
  }

  async getForecastForPonto(pontoId: string, userId: string) {
    const ponto = await prisma.pontomonitoramento.findFirst({
      where: { id_ponto: pontoId, fazenda: { id_usuario: userId } },
    });
    if (!ponto) throw new AppError('Ponto não encontrado', 404);

    // Converter Decimal para number
    const lat = ponto.latitude.toNumber();
    const lon = ponto.longitude.toNumber();

    const forecast = await weatherApi.getForecast(lat, lon);
    for (const day of forecast) {
      await prisma.previsaoclimatica.upsert({
        where: { id_ponto_data_previsao: { id_ponto: pontoId, data_previsao: day.data } },
        update: {
          temperatura_min: day.temp_min,
          temperatura_max: day.temp_max,
          probabilidade_chuva: day.probabilidade_chuva,
          velocidade_vento: day.velocidade_vento,
          humidade_prevista: day.humidade,
          condicao: day.condicao,
        },
        create: {
          id_ponto: pontoId,
          data_previsao: day.data,
          temperatura_min: day.temp_min,
          temperatura_max: day.temp_max,
          probabilidade_chuva: day.probabilidade_chuva,
          velocidade_vento: day.velocidade_vento,
          humidade_prevista: day.humidade,
          condicao: day.condicao,
        },
      });
    }
    return forecast;
  }
}