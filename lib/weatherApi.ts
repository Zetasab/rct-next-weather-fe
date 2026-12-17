// Las llamadas pasan por app/api/weather/[endpoint]/route.ts, que añade la clave y guarda las respuestas
const BASE_URL = "/api/weather";
// Unos 1,1 km: no cambia el tiempo, protege la ubicación exacta y los vecinos comparten respuesta guardada
const COORDINATE_DECIMALS = 2;

// La API deduce la ciudad por la IP, así no hay que pedir permiso de ubicación al navegador
export const CURRENT_LOCATION_QUERY = "auto:ip";

export interface Location {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  tz_id: string;
  localtime: string;
}

export interface Condition {
  text: string;
  icon: string;
  code: number;
}

export interface AirQuality {
  pm2_5: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  co: number;
  "us-epa-index": number;
}

export interface CurrentWeather {
  last_updated: string;
  temp_c: number;
  feelslike_c: number;
  is_day: number;
  condition: Condition;
  wind_kph: number;
  wind_dir: string;
  gust_kph: number;
  humidity: number;
  cloud: number;
  dewpoint_c: number;
  uv: number;
  precip_mm: number;
  pressure_mb: number;
  vis_km: number;
  // Solo llega si se pide con aqi=yes
  air_quality?: AirQuality;
}

export interface Astro {
  sunrise: string;
  sunset: string;
  moonrise: string;
  moonset: string;
  moon_phase: string;
  moon_illumination: number;
}

export interface HourForecast {
  time: string;
  is_day: number;
  temp_c: number;
  condition: Condition;
  chance_of_rain: number;
  precip_mm: number;
  snow_cm: number;
  wind_kph: number;
  wind_degree: number;
  wind_dir: string;
  gust_kph: number;
  cloud: number;
  dewpoint_c: number;
  feelslike_c: number;
  humidity: number;
  uv: number;
  vis_km: number;
  pressure_mb: number;
}

export interface ForecastDay {
  date: string;
  day: {
    maxtemp_c: number;
    mintemp_c: number;
    avgtemp_c: number;
    condition: Condition;
    daily_chance_of_rain: number;
    totalprecip_mm: number;
    totalsnow_cm: number;
    daily_chance_of_snow: number;
    maxwind_kph: number;
    avghumidity: number;
    avgvis_km: number;
    uv: number;
  };
  astro: Astro;
  hour: HourForecast[];
}

export interface CurrentResponse {
  location: Location;
  current: CurrentWeather;
}

export interface WeatherAlert {
  identifier?: string;
  headline: string;
  event: string;
  msgtype: string;
  severity: string;
  areas: string;
  effective: string;
  expires: string;
  desc: string;
  instruction: string;
}

export interface ForecastResponse extends CurrentResponse {
  forecast: { forecastday: ForecastDay[] };
  // Solo llega si se pide con alerts=yes
  alerts?: { alert: WeatherAlert[] };
}

export interface SearchResult {
  id: number;
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
}

export interface TimezoneResponse {
  location: Location;
}

export type HistoryResponse = Omit<ForecastResponse, "current" | "alerts">;

export interface AlertsResponse {
  location: Location;
  alerts: { alert: WeatherAlert[] };
}

// La API devuelve "//cdn.weatherapi.com/weather/64x64/day/113.png" y usamos nuestra copia local,
// descargada con scripts/downloadIcons.mjs. Si el formato cambiara, se usa la imagen original.
export function getConditionIconUrl({ icon }: Condition): string {
  const iconPath = /(?:day|night)\/\d+\.png$/.exec(icon)?.[0];
  return iconPath ? `/weather-icons/${iconPath}` : `https:${icon}`;
}

// Código con el que WeatherAPI responde cuando no encuentra el lugar pedido
export const LOCATION_NOT_FOUND_CODE = 1006;
// Y cuando el plan contratado no incluye lo que se pide, como una fecha demasiado antigua
const PLAN_LIMIT_CODE = 1008;

export function isLocationNotFound(error: unknown): boolean {
  return error instanceof Error && error.cause === LOCATION_NOT_FOUND_CODE;
}

export function isPlanLimit(error: unknown): boolean {
  return error instanceof Error && error.cause === PLAN_LIMIT_CODE;
}

interface QueryParams {
  q: string;
  // En formato YYYY-MM-DD
  dt?: string;
  days?: number;
}

function roundCoordinates(query: string): string {
  if (!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(query)) return query;
  return query
    .split(",")
    .map((value) => Number(Number(value).toFixed(COORDINATE_DECIMALS)))
    .join(",");
}

async function request<T>(endpoint: string, { q, ...params }: QueryParams): Promise<T> {
  const searchParams = new URLSearchParams({ q: roundCoordinates(q.trim()) });
  for (const [name, value] of Object.entries(params)) searchParams.set(name, String(value));

  const response = await fetch(`${BASE_URL}/${endpoint}?${searchParams}`);
  const data = await response.json();

  // Los errores llegan como { error: { code, message } }, con el código de WeatherAPI
  if (!response.ok) {
    const message = data?.error?.message ?? `HTTP ${response.status}`;
    throw new Error(`WeatherAPI (${endpoint}): ${message}`, { cause: data?.error?.code });
  }
  return data as T;
}

export function getCurrentWeather(query: string) {
  return request<CurrentResponse>("current", { q: query });
}

// El plan Free solo devuelve 3 días, aunque se pidan más; los de pago, hasta 14
export function getForecast(query: string, days: 3 | 14 = 3) {
  return request<ForecastResponse>("forecast", { q: query, days });
}

export function searchLocations(query: string) {
  // En minúsculas, para que "Ronda" y "ronda" compartan respuesta guardada
  return request<SearchResult[]>("search", { q: query.toLowerCase() });
}

// date en formato YYYY-MM-DD, desde 2010-01-01; en el plan Free solo funcionan los últimos días
export function getHistory(query: string, date: string) {
  return request<HistoryResponse>("history", { q: query, dt: date });
}

export function getTimezone(query: string) {
  return request<TimezoneResponse>("timezone", { q: query });
}

export function getAlerts(query: string) {
  return request<AlertsResponse>("alerts", { q: query });
}
