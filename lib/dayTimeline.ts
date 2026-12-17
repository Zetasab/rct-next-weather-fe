import { toApiDate } from "./format";
import type { Condition, ForecastDay, HourForecast, Location } from "./weatherApi";

export const MINUTES_PER_HOUR = 60;
export const HOURS_PER_DAY = 24;
export const MINUTES_PER_DAY = HOURS_PER_DAY * MINUTES_PER_HOUR;

export interface WeatherReading {
  temp_c: number;
  feelslike_c: number;
  wind_kph: number;
  humidity: number;
  uv: number;
  vis_km: number;
  pressure_mb: number;
  chance_of_rain: number;
  condition: Condition;
}

// Minutos desde medianoche en la hora de la propia ciudad. localtime ("2026-12-16 9:05") es la de cuando se guardó
// la respuesta, que puede tener un rato, así que se calcula la de ahora. Si allí ya es otro día se usa la guardada,
// porque los datos siguen siendo los del día anterior
export function getLocalMinutes({ localtime, tz_id }: Location): number {
  const [date, time] = localtime.split(" ");
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: tz_id }));
  if (toApiDate(now) === date) return now.getHours() * MINUTES_PER_HOUR + now.getMinutes();
  const [hours, minutes] = time.split(":").map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

// Añade las 00:00 de mañana para que el tramo de 23:00 a 24:00 también tenga final
export function getDayTimeline([today, tomorrow]: ForecastDay[]): HourForecast[] {
  return [...today.hour, tomorrow?.hour[0] ?? today.hour[today.hour.length - 1]];
}

export function interpolateAt(values: number[], minutes: number): number {
  const hour = Math.floor(minutes / MINUTES_PER_HOUR);
  const progress = (minutes % MINUTES_PER_HOUR) / MINUTES_PER_HOUR;
  const start = values[hour];
  const end = values[hour + 1] ?? start;
  return start + (end - start) * progress;
}

// La API solo da un dato por hora: los minutos intermedios se calculan entre esa hora y la siguiente
export function getReadingAt(timeline: HourForecast[], minutes: number): WeatherReading {
  const valueAt = (getValue: (hour: HourForecast) => number) => interpolateAt(timeline.map(getValue), minutes);
  return {
    temp_c: valueAt((hour) => hour.temp_c),
    feelslike_c: valueAt((hour) => hour.feelslike_c),
    wind_kph: valueAt((hour) => hour.wind_kph),
    humidity: Math.round(valueAt((hour) => hour.humidity)),
    uv: valueAt((hour) => hour.uv),
    vis_km: valueAt((hour) => hour.vis_km),
    pressure_mb: valueAt((hour) => hour.pressure_mb),
    chance_of_rain: Math.round(valueAt((hour) => hour.chance_of_rain)),
    condition: timeline[Math.floor(minutes / MINUTES_PER_HOUR)].condition,
  };
}
