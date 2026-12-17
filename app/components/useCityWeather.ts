import { useCallback } from "react";
import { getCurrentWeather } from "@/lib/weatherApi";
import { useRequest } from "./useRequest";

type WeatherRequest = ReturnType<typeof getCurrentWeather>;

const MAX_AGE_MS = 5 * 60 * 1000;
const cache = new Map<string, { request: WeatherRequest; startedAt: number }>();

// Las listas de ciudades se abren y se cierran a menudo: sin esto se repetirían las mismas llamadas cada vez
export function getCachedWeather(query: string): WeatherRequest {
  const cached = cache.get(query);
  if (cached && Date.now() - cached.startedAt < MAX_AGE_MS) return cached.request;

  const request = getCurrentWeather(query);
  cache.set(query, { request, startedAt: Date.now() });
  request.catch(() => cache.delete(query));
  return request;
}

export function useCityWeather(query: string) {
  const load = useCallback(() => getCachedWeather(query), [query]);
  const { data, error } = useRequest(load);
  return { current: data?.current, isLoading: !data && error === null };
}
