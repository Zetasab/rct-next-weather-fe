import type { LatLngBoundsLiteral } from "leaflet";
import type { ContinentId } from "./mapData";

// Sin los polos, donde no hay ciudades
export const WORLD_BOUNDS: LatLngBoundsLiteral = [
  [-56, -170],
  [74, 180],
];

// Solo la parte principal de cada uno: con Siberia o las islas más lejanas saldrían demasiado pequeños
export const CONTINENT_BOUNDS: Record<ContinentId, LatLngBoundsLiteral> = {
  europe: [
    [35, -12],
    [65, 35],
  ],
  africa: [
    [-35, -18],
    [37, 52],
  ],
  asia: [
    [-10, 28],
    [55, 146],
  ],
  "north-america": [
    [8, -130],
    [62, -55],
  ],
  "south-america": [
    [-55, -82],
    [13, -34],
  ],
  oceania: [
    [-47, 112],
    [12, 190],
  ],
};
