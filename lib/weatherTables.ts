import { describeAirQuality } from "./airQuality";
import { formatDay, formatDegrees, formatPercent, formatTime } from "./format";
import { MOON_PHASES } from "./moon";
import type { ForecastDay, ForecastResponse, HourForecast } from "./weatherApi";

export const formatNumber = (value: number) => value.toLocaleString("es-ES", { maximumFractionDigits: 1 });
export const formatSnow = (value: number) => `${formatNumber(value)}\u00a0cm`;
export const formatSpeed = (value: number) => `${Math.round(value)} km/h`;
export const formatPressure = (value: number) => `${Math.round(value)} hPa`;
export const formatDistance = (value: number) => `${formatNumber(value)} km`;
export const formatRain = (value: number) => `${formatNumber(value)} mm`;
const formatConcentration = (value: number) => `${formatNumber(value)} µg/m³`;

// La API usa las siglas inglesas, donde el oeste es W
const formatWindDirection = (direction: string) => direction.replaceAll("W", "O");

// Hay días en los que la luna no sale o no se pone, y la API devuelve una frase en vez de la hora
export const formatMoonTime = (time: string) => (/[AP]M$/.test(time) ? formatTime(time) : "Ese día no");

export function getCurrentRows({ location, current }: ForecastResponse): string[][] {
  const rows = [
    ["Estado", current.condition.text],
    ["Temperatura", formatDegrees(current.temp_c)],
    ["Sensación", formatDegrees(current.feelslike_c)],
    ["Punto de rocío", formatDegrees(current.dewpoint_c)],
    ["Humedad", formatPercent(current.humidity)],
    ["Nubosidad", formatPercent(current.cloud)],
    ["Precipitación", formatRain(current.precip_mm)],
    ["Viento", `${formatSpeed(current.wind_kph)}, ${formatWindDirection(current.wind_dir)}`],
    ["Rachas", formatSpeed(current.gust_kph)],
    ["Presión", formatPressure(current.pressure_mb)],
    ["Visibilidad", formatDistance(current.vis_km)],
    ["Índice UV", formatNumber(current.uv)],
  ];
  const air = current.air_quality;
  if (air) {
    rows.push(
      ["Calidad del aire", describeAirQuality(air["us-epa-index"])],
      ["Partículas PM2.5", formatConcentration(air.pm2_5)],
      ["Partículas PM10", formatConcentration(air.pm10)],
      ["Ozono (O₃)", formatConcentration(air.o3)],
      ["Dióxido de nitrógeno (NO₂)", formatConcentration(air.no2)],
      ["Dióxido de azufre (SO₂)", formatConcentration(air.so2)],
      ["Monóxido de carbono (CO)", formatConcentration(air.co)],
    );
  }
  rows.push(
    ["Coordenadas", `${location.lat}, ${location.lon}`],
    ["Zona horaria", location.tz_id],
    ["Hora local", location.localtime.split(" ")[1]],
    ["Última medición", current.last_updated.split(" ")[1]],
  );
  return rows;
}

export interface DayLabel {
  name: string;
  date: string;
}

// "Hoy" y "16 dic". index es la posición del día en el pronóstico, que empieza hoy
export function getDayLabel(date: string, index: number): DayLabel {
  // Sin la hora, new Date interpreta la fecha en UTC y podría salir el día anterior
  const day = new Date(`${date}T00:00`);
  const weekday = day.toLocaleDateString("es-ES", { weekday: "short" });
  return {
    name: ["Hoy", "Mañana"][index] ?? weekday.charAt(0).toUpperCase() + weekday.slice(1),
    date: day.toLocaleDateString("es-ES", { day: "numeric", month: "short" }),
  };
}

// "Hoy", "Mañana" o "Viernes 18"
export function getDayName(date: string, index: number): string {
  const name = formatDay(date, "long").replace(",", "");
  return ["Hoy", "Mañana"][index] ?? name.charAt(0).toUpperCase() + name.slice(1);
}

export function isWeekend(date: string): boolean {
  return [0, 6].includes(new Date(`${date}T00:00`).getDay());
}

// El día no trae dirección del viento: usamos la de su hora más ventosa
export function getWindiestHour({ hour }: ForecastDay): HourForecast {
  return hour.reduce((windiest, current) => (current.wind_kph > windiest.wind_kph ? current : windiest));
}

// "Hoy", "Mañana" o "Vie 18"
export function getShortDayName(date: string, index: number): string {
  const { name } = getDayLabel(date, index);
  return index < 2 ? name : `${name} ${Number(date.slice(-2))}`;
}

export function getPastDayRows({ day, astro }: ForecastDay): string[][] {
  return [
    ["Estado", day.condition.text],
    ["Máxima", formatDegrees(day.maxtemp_c)],
    ["Mínima", formatDegrees(day.mintemp_c)],
    ["Media", formatDegrees(day.avgtemp_c)],
    ["Lluvia", formatRain(day.totalprecip_mm)],
    ["Nieve", formatSnow(day.totalsnow_cm)],
    ["Viento máximo", formatSpeed(day.maxwind_kph)],
    ["Humedad media", formatPercent(day.avghumidity)],
    ["Visibilidad media", formatDistance(day.avgvis_km)],
    ["Índice UV", formatNumber(day.uv)],
    ["Amanecer", formatTime(astro.sunrise)],
    ["Atardecer", formatTime(astro.sunset)],
    ["Sale la luna", formatMoonTime(astro.moonrise)],
    ["Se pone la luna", formatMoonTime(astro.moonset)],
    ["Fase lunar", MOON_PHASES[astro.moon_phase] ?? astro.moon_phase],
    ["Luna iluminada", formatPercent(astro.moon_illumination)],
  ];
}
