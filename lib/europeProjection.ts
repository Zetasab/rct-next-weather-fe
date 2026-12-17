// Los mismos límites que usa scripts/buildEuropeMap.mjs para dibujar public/europe-map.svg
const WEST = -27;
const EAST = 42;
const SOUTH = 34;
const NORTH = 67;

// Proyección Mercator en grados, la de los mapas web
function projectLatitude(lat: number): number {
  return (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
}

export const EUROPE_MAP_RATIO = (EAST - WEST) / (projectLatitude(NORTH) - projectLatitude(SOUTH));

// El navegador recorta los decimales del HTML del servidor; sin redondear, React avisa de que no coinciden
const roundPercent = (value: number) => Math.round(value * 100) / 100;

// Posición dentro del dibujo, en porcentaje
export function getEuropeMapPosition(lat: number, lon: number): { left: number; top: number } {
  const top = projectLatitude(NORTH);
  return {
    left: roundPercent(((lon - WEST) / (EAST - WEST)) * 100),
    top: roundPercent(((top - projectLatitude(lat)) / (top - projectLatitude(SOUTH))) * 100),
  };
}
