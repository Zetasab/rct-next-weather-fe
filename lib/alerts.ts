import { formatDay } from "./format";
import type { ForecastResponse, WeatherAlert } from "./weatherApi";

export type AlertKind =
  | "snow"
  | "storm"
  | "rain"
  | "wind"
  | "fog"
  | "cold"
  | "heat"
  | "coast"
  | "avalanche"
  | "fire"
  | "other";

export interface AlertSummary {
  id: string;
  kind: AlertKind;
  title: string;
  severity: string;
  area: string;
  periodText: string;
  // Textos del organismo oficial, en su propio idioma; pueden venir vacíos
  description: string;
  instruction: string;
}

const MAX_ALERTS = 6;
const SEVERITY_RANK: Record<string, number> = { Extreme: 3, Severe: 2, Moderate: 1 };

// Cada país publica los avisos en su idioma, así que el tipo se deduce de las palabras del título
const KINDS: { kind: AlertKind; title: string; pattern: RegExp }[] = [
  { kind: "avalanche", title: "Aviso por aludes", pattern: /avalanch|alud|valangh|lawine/i },
  { kind: "snow", title: "Aviso por nieve o hielo", pattern: /snow|\bice\b|\bicy\b|nieve|neve|neige|schnee|ghiaccio|verglas|glätte/i },
  { kind: "storm", title: "Aviso por tormentas", pattern: /thunder|tormenta|temporal|orage|gewitter/i },
  { kind: "rain", title: "Aviso por lluvia", pattern: /\brain|flood|lluvia|pioggia|pluie|regen|inondation/i },
  { kind: "coast", title: "Aviso por mala mar", pattern: /coast|costero|\bwaves?\b|mareggiat|vague/i },
  { kind: "wind", title: "Aviso por viento", pattern: /\bwind|\bgale|viento|\bvento|\bvent\b|sturm/i },
  { kind: "fog", title: "Aviso por niebla", pattern: /\bfog|niebla|nebbia|brouillard|nebel/i },
  { kind: "cold", title: "Aviso por frío", pattern: /low.temperature|\bcold|\bfrost|frío|freddo|grand froid/i },
  { kind: "heat", title: "Aviso por calor", pattern: /high.temperature|\bheat|calor|caldo|canicule|hitze/i },
  { kind: "fire", title: "Aviso por incendios", pattern: /\bfire|incendi|waldbrand/i },
];

function formatMoment(dateTime: string): string {
  // La hora ya viene en la del lugar del aviso; con new Date() se convertiría a la de quien mira la web
  return `el ${formatDay(dateTime.slice(0, 10), "long").replace(",", "")} a las ${dateTime.slice(11, 16)}`;
}

function formatPeriod({ effective, expires }: WeatherAlert): string {
  const end = formatMoment(expires);
  const hasStarted = Date.parse(effective) <= Date.now();
  return hasStarted ? `Hasta ${end}` : `Desde ${formatMoment(effective)} hasta ${end}`;
}

function summarizeAlert(alert: WeatherAlert): AlertSummary {
  const text = `${alert.event} ${alert.headline}`;
  const match = KINDS.find(({ pattern }) => pattern.test(text));
  return {
    id: alert.identifier ?? `${alert.event}-${alert.areas}-${alert.effective}`,
    kind: match?.kind ?? "other",
    title: match?.title ?? alert.event,
    severity: alert.severity,
    area: alert.areas,
    periodText: formatPeriod(alert),
    description: (alert.desc ?? "").trim(),
    instruction: (alert.instruction ?? "").trim(),
  };
}

function isActive({ expires, msgtype }: WeatherAlert): boolean {
  return msgtype !== "Cancel" && Date.parse(expires) > Date.now();
}

// Todas las de un lugar, de más a menos grave. Solo se descartan las que se repiten enteras
export function getPlaceAlerts(alerts: WeatherAlert[]): AlertSummary[] {
  const seen = new Set<string>();
  return alerts
    .filter(isActive)
    .map(summarizeAlert)
    .filter(({ title, area, periodText, description }) => {
      const key = [title, area, periodText, description].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => getSeverityRank(b) - getSeverityRank(a));
}

// El primer pronóstico es el del lugar que se está viendo; sus avisos tienen prioridad a igual gravedad
export function summarizeAlerts(forecasts: ForecastResponse[], maxPerPlace: number): AlertSummary[] {
  const seen = new Set<string>();
  return forecasts
    .flatMap(({ alerts }) =>
      (alerts?.alert ?? [])
        .filter(isActive)
        // Las actualizaciones repiten el aviso: primero la más reciente y se descarta el resto
        .sort((a, b) => Date.parse(b.effective) - Date.parse(a.effective))
        .map(summarizeAlert)
        .filter(({ title, area }) => {
          const key = `${title}|${area}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .sort((a, b) => getSeverityRank(b) - getSeverityRank(a))
        .slice(0, maxPerPlace),
    )
    .sort((a, b) => getSeverityRank(b) - getSeverityRank(a))
    .slice(0, MAX_ALERTS);
}

function getSeverityRank({ severity }: AlertSummary): number {
  return SEVERITY_RANK[severity] ?? 0;
}
