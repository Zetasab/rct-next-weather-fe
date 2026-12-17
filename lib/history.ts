import { formatDateFromToday, parseApiDate, toApiDate } from "./format";

// WeatherAPI no guarda nada anterior
export const FIRST_HISTORY_DATE = "2010-01-01";

export const getLastHistoryDate = () => formatDateFromToday(-1);

export function isHistoryDate(date: string): boolean {
  const parsed = parseApiDate(date);
  // Volver a formatearla descarta fechas que no existen, como el 30 de febrero
  const isValid = !Number.isNaN(parsed.getTime()) && toApiDate(parsed) === date;
  return isValid && date >= FIRST_HISTORY_DATE && date <= getLastHistoryDate();
}
