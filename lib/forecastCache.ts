import { getCoordinates, type City } from "./mapData";
import { getForecast, type ForecastResponse } from "./weatherApi";

interface CacheEntry {
  expiresAt: number;
  forecast: Promise<ForecastResponse>;
}

const CACHE_DURATION_MS = 15 * 60 * 1000;
const cache = new Map<number, CacheEntry>();

// Guardamos la promesa y no el resultado para que dos peticiones simultáneas gasten una sola llamada
export function getCityForecast(city: City): Promise<ForecastResponse> {
  const { id } = city;
  const cached = cache.get(id);
  if (cached && cached.expiresAt > Date.now()) return cached.forecast;

  const forecast = getForecast(getCoordinates(city));
  cache.set(id, { expiresAt: Date.now() + CACHE_DURATION_MS, forecast });
  // Un fallo no se guarda, así se puede reintentar
  forecast.catch(() => cache.delete(id));
  return forecast;
}
