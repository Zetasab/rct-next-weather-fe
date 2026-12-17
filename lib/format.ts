export function formatDay(date: string, weekday: "short" | "long" = "short"): string {
  // Sin la hora, new Date interpreta la fecha en UTC y podría salir el día anterior
  return new Date(`${date}T00:00`).toLocaleDateString("es-ES", { weekday, day: "numeric" });
}

// La API da las horas del sol como "05:49 PM". Devuelve los minutos desde medianoche, o null si no es una hora
export function parseTime(time: string): number | null {
  const match = /^(\d{2}):(\d{2}) (AM|PM)$/.exec(time);
  if (!match) return null;
  const [, hours, minutes, period] = match;
  const hours24 = (Number(hours) % 12) + (period === "PM" ? 12 : 0);
  return hours24 * 60 + Number(minutes);
}

export function formatTime(time: string): string {
  const minutes = parseTime(time);
  return minutes === null ? time : formatMinutes(minutes);
}

export function formatHour(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatMinutes(minutes: number): string {
  // El módulo cubre las horas que pasan de medianoche
  const hours = Math.floor(minutes / 60) % 24;
  return `${String(hours).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function formatDegrees(value: number): string {
  // El "+ 0" evita que -0.3 se muestre como "-0°"
  return `${Math.round(value) + 0}°`;
}

// El espacio es "de no separación" para que el % no salte solo a la línea siguiente
export function formatPercent(value: number): string {
  return `${value}\u00a0%`;
}

// Formato YYYY-MM-DD, el que pide la API. No usamos toISOString porque convierte a UTC y de madrugada daría otro día
export function toApiDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseApiDate(date: string): Date {
  // Sin la hora, new Date interpreta la fecha en UTC y podría salir el día anterior
  return new Date(`${date}T00:00`);
}

export function formatDateFromToday(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toApiDate(date);
}

// "Martes, 16 de diciembre de 2025"
export function formatLongDate(date: string): string {
  const text = parseApiDate(date).toLocaleDateString("es-ES", { dateStyle: "full" });
  return text.charAt(0).toUpperCase() + text.slice(1);
}
