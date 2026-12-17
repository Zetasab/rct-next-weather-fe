import { formatDegrees, formatHour, formatPercent } from "./format";
import type { ForecastDay, HourForecast } from "./weatherApi";

const FIRST_OUTDOOR_HOUR = 8;
const LAST_OUTDOOR_HOUR = 21;
const LIKELY_RAIN_PERCENT = 50;
const POSSIBLE_RAIN_PERCENT = 25;
const STRONG_UV = 3;
const VERY_STRONG_UV = 6;
const COMFORTABLE_DEGREES = 21;

export interface OutdoorPlan {
  hours: HourForecast[];
  isTomorrow: boolean;
}

export interface Advice {
  title: string;
  reason: string;
}

// "2026-12-16 09:00" -> 9
export function getHourOfDay({ time }: HourForecast): number {
  return Number(time.slice(11, 13));
}

// Las horas en las que se suele salir que quedan hoy o, si ya es tarde, las de mañana
export function getOutdoorPlan([today, tomorrow]: ForecastDay[], currentHour: number): OutdoorPlan {
  const isOutdoorHour = (hour: HourForecast) =>
    getHourOfDay(hour) >= FIRST_OUTDOOR_HOUR && getHourOfDay(hour) <= LAST_OUTDOOR_HOUR;
  const remaining = today.hour.filter((hour) => isOutdoorHour(hour) && getHourOfDay(hour) >= currentHour);
  if (remaining.length > 0 || !tomorrow) {
    return { hours: remaining.length > 0 ? remaining : today.hour.slice(-1), isTomorrow: false };
  }
  return { hours: tomorrow.hour.filter(isOutdoorHour), isTomorrow: true };
}

// Cuanto más bajo, mejor: pesa la lluvia, luego la temperatura y por último el viento
function getDiscomfort({ chance_of_rain, feelslike_c, wind_kph }: HourForecast): number {
  return chance_of_rain + Math.abs(feelslike_c - COMFORTABLE_DEGREES) * 2 + wind_kph / 2;
}

export function getBestHour(hours: HourForecast[]): HourForecast {
  return hours.reduce((best, hour) => (getDiscomfort(hour) < getDiscomfort(best) ? hour : best));
}

export function getClothingAdvice(hours: HourForecast[]): Advice {
  const coldest = Math.min(...hours.map((hour) => hour.feelslike_c));
  const reason = `La sensación bajará hasta ${formatDegrees(coldest)}.`;
  if (coldest < 5) return { title: "Abrigo, guantes y bufanda", reason };
  if (coldest < 12) return { title: "Lleva abrigo", reason };
  if (coldest < 18) return { title: "Con una chaqueta basta", reason };
  return { title: "Ropa ligera", reason: `La sensación no bajará de ${formatDegrees(coldest)}.` };
}

export function getRainAdvice(hours: HourForecast[]): Advice {
  const wettest = hours.reduce((max, hour) => (hour.chance_of_rain > max.chance_of_rain ? hour : max));
  const reason = `La mayor probabilidad de lluvia es del ${formatPercent(wettest.chance_of_rain)}, a las ${formatHour(getHourOfDay(wettest))}.`;
  if (wettest.chance_of_rain >= LIKELY_RAIN_PERCENT) return { title: "Coge el paraguas", reason };
  if (wettest.chance_of_rain >= POSSIBLE_RAIN_PERCENT) return { title: "Paraguas, por si acaso", reason };
  return { title: "Deja el paraguas en casa", reason: `La probabilidad de lluvia no pasa del ${formatPercent(wettest.chance_of_rain)}.` };
}

export function getSunAdvice(hours: HourForecast[]): Advice {
  const strongest = hours.reduce((max, hour) => (hour.uv > max.uv ? hour : max));
  const uv = Math.round(strongest.uv);
  const reason = `El índice UV llegará a ${uv} a las ${formatHour(getHourOfDay(strongest))}.`;
  if (uv >= VERY_STRONG_UV) return { title: "Crema solar y sombra", reason };
  if (uv >= STRONG_UV) return { title: "Ponte crema solar", reason };
  return { title: "No hace falta crema solar", reason: uv === 0 ? "El índice UV es 0." : `El índice UV no pasa de ${uv}.` };
}
