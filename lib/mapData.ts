import type { Feature, FeatureCollection, MultiPolygon } from "geojson";

export type ContinentId = "europe" | "africa" | "asia" | "north-america" | "south-america" | "oceania";
export type ContinentFeature = Feature<MultiPolygon, { id: ContinentId; name: string }>;
export type ContinentCollection = FeatureCollection<MultiPolygon, ContinentFeature["properties"]>;

// code es el código ISO de dos letras
export type CountryFeature = Feature<MultiPolygon, { code: string; name: string }>;
export type CountryCollection = FeatureCollection<MultiPolygon, CountryFeature["properties"]>;

export interface City {
  id: number;
  name: string;
  lat: number;
  lon: number;
  population: number;
}

// Los archivos de public/data los generan scripts/buildCountries.mjs y scripts/buildCities.mjs
async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/data/${path}.json`, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export function fetchContinents(signal: AbortSignal): Promise<ContinentCollection> {
  return fetchJson("continents", signal);
}

export function fetchCountries(continentId: ContinentId, signal: AbortSignal): Promise<CountryCollection> {
  return fetchJson(`countries/${continentId}`, signal);
}

// Las ciudades vienen ordenadas de mayor a menor población
export function fetchCities(countryCode: string, signal?: AbortSignal): Promise<City[]> {
  return fetchJson(`cities/${countryCode}`, signal);
}

// "latitud,longitud", como las pide WeatherAPI, que no entiende las longitudes de más de 180 del mapa de Oceanía
export function getCoordinates({ lat, lon }: City): string {
  // Con 5 decimales, como en los datos: al restar saldrían cifras como -171.76666000000003
  return `${lat},${lon > 180 ? Number((lon - 360).toFixed(5)) : lon}`;
}

// El mapa de Oceanía sigue más allá del meridiano 180, para que Samoa salga junto a Fiyi y no en la otra punta
export function placeInContinent(city: City, continentId: ContinentId): City {
  return continentId === "oceania" && city.lon < 0 ? { ...city, lon: city.lon + 360 } : city;
}
