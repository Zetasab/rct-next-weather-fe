// La API da las fases en inglés aunque se pida lang=es
export const MOON_PHASES: Record<string, string> = {
  "New Moon": "Luna nueva",
  "Waxing Crescent": "Luna creciente",
  "First Quarter": "Cuarto creciente",
  "Waxing Gibbous": "Gibosa creciente",
  "Full Moon": "Luna llena",
  "Waning Gibbous": "Gibosa menguante",
  "Last Quarter": "Cuarto menguante",
  "Waning Crescent": "Luna menguante",
};

export function isWaningPhase(phase: string): boolean {
  return phase.startsWith("Waning") || phase === "Last Quarter";
}
