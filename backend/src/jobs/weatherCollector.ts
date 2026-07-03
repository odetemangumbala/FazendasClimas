import cron from 'node-cron';
import { prisma } from '../config/database.js';
import { WeatherApiService } from '../services/WeatherApiService.js';
import { env } from '../config/env.js';
import { AlertaService } from '../services/alertaService.js';

const weatherApi = new WeatherApiService();
const alertaService = new AlertaService();

async function collectWeatherForAllPontos() {
  const pontos = await prisma.pontomonitoramento.findMany({ include: { fazenda: true } });
  for (const ponto of pontos) {
    try {
      // 🔧 Converter Decimal para number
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
          id_ponto: ponto.id_ponto,
        },
      });
      console.log(`✅ Clima atual salvo para ponto ${ponto.nome_ponto}`);
    } catch (err) {
      console.error(`Erro ao coletar clima para ponto ${ponto.id_ponto}:`, err);
    }
  }
  await alertaService.verificarDispararAlertas();
}

export function startWeatherCollector() {
  cron.schedule(env.CRON_SCHEDULE, () => {
    console.log('🌦️ Coletando dados climáticos e verificando alertas...');
    collectWeatherForAllPontos();
  });
  collectWeatherForAllPontos(); // executa uma vez ao iniciar
}