import { latLngBounds, type LatLngBounds } from "leaflet";
import type { CountryFeature } from "./mapData";

// Sin este tope, países diminutos como el Vaticano se acercarían tanto que su ciudad quedaría fuera
export const MAX_COUNTRY_ZOOM = 11;

function getBoundsArea(bounds: LatLngBounds): number {
  return (bounds.getEast() - bounds.getWest()) * (bounds.getNorth() - bounds.getSouth());
}

// Usa solo el territorio más grande: si no, Canarias o la Guayana Francesa alejarían demasiado el zoom
export function getMainlandBounds({ geometry }: CountryFeature): LatLngBounds {
  return geometry.coordinates
    .map(([outerRing]) => latLngBounds(outerRing.map(([lon, lat]) => [lat, lon])))
    .reduce((largest, bounds) => (getBoundsArea(bounds) > getBoundsArea(largest) ? bounds : largest));
}
