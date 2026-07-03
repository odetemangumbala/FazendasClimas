import axios from 'axios';
import { env } from '../config/env.js';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 });

interface CurrentWeatherResult {
  temperatura: number;
  sensacao_termica: number;
  humidade: number;
  pressao: number;
  velocidade_vento: number;
  condicao_climatica: string;
  icone: string;
}

interface ForecastDay {
  data: Date;
  temp_min: number;
  temp_max: number;
  probabilidade_chuva: number;
  velocidade_vento: number;
  humidade: number;
  condicao: string;
}

export class WeatherApiService {
  private apiKey = env.WEATHERAPI_KEY;     // nova variável no .env
  private baseUrl = 'https://api.weatherapi.com/v1';

  async getCurrentWeather(lat: number, lon: number): Promise<CurrentWeatherResult> {
    const key = `current_${lat}_${lon}`;
    const cached = cache.get<CurrentWeatherResult>(key);
    if (cached) return cached;

    const url = `${this.baseUrl}/current.json?key=${this.apiKey}&q=${lat},${lon}&lang=pt`;
    const { data } = await axios.get(url);
    const result: CurrentWeatherResult = {
      temperatura: data.current.temp_c,
      sensacao_termica: data.current.feelslike_c,
      humidade: data.current.humidity,
      pressao: data.current.pressure_mb,
      velocidade_vento: data.current.wind_kph / 3.6, // converter km/h para m/s
      condicao_climatica: data.current.condition.text,
      icone: data.current.condition.icon,
    };
    cache.set(key, result);
    return result;
  }

  async getForecast(lat: number, lon: number): Promise<ForecastDay[]> {
    const key = `forecast_${lat}_${lon}`;
    const cached = cache.get<ForecastDay[]>(key);
    if (cached) return cached;

    const url = `${this.baseUrl}/forecast.json?key=${this.apiKey}&q=${lat},${lon}&days=7&lang=pt`;
    const { data } = await axios.get(url);
    const forecast: ForecastDay[] = data.forecast.forecastday.map((day: any) => ({
      data: new Date(day.date),
      temp_min: day.day.mintemp_c,
      temp_max: day.day.maxtemp_c,
      probabilidade_chuva: day.day.daily_chance_of_rain,
      velocidade_vento: day.day.maxwind_kph / 3.6, // converter para m/s
      humidade: day.day.avghumidity,
      condicao: day.day.condition.text,
    }));
    cache.set(key, forecast);
    return forecast;
  }
}