// Índice de calidad del aire de la EPA de EE. UU., de 1 a 6
const AIR_QUALITY_LABELS = [
  "Buena",
  "Moderada",
  "Mala para grupos sensibles",
  "Mala",
  "Muy mala",
  "Peligrosa",
];

export function describeAirQuality(epaIndex: number): string {
  return AIR_QUALITY_LABELS[epaIndex - 1] ?? "Sin datos";
}
