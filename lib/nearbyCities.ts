import { getCountryCode, getCountryName } from "./countryNames";
import { fetchCities, type City } from "./mapData";
import { searchLocations, type SearchResult } from "./weatherApi";

const MAX_NEARBY_CITIES = 5;
const MAX_DISTANCE_KM = 100;
const KM_PER_DEGREE = 111.2;

export interface CitySuggestion {
  // Lo que acepta WeatherAPI: "id:123", "Paris, France" o "48.85,2.35"
  query: string;
  name: string;
  place: string;
  // Se enseña junto al lugar, pero no se guarda: depende de dónde esté la persona en ese momento
  distance?: string;
  // Si la API puede llamar al sitio de otra forma, la página de la ciudad usa este nombre
  hasOwnName?: boolean;
}

// WeatherAPI da los países en inglés
function translateCountry(country: string): string {
  const code = getCountryCode(country);
  return code ? getCountryName(code) : country;
}

export function toSuggestion({ id, name, region, country }: SearchResult): CitySuggestion {
  return { query: `id:${id}`, name, place: [region, translateCountry(country)].filter(Boolean).join(", ") };
}

// A estas distancias basta con tratar la Tierra como plana
function getDistanceKm(city: City, lat: number, lon: number): number {
  const latDistance = city.lat - lat;
  const lonDistance = (city.lon - lon) * Math.cos((lat * Math.PI) / 180);
  return Math.hypot(latDistance, lonDistance) * KM_PER_DEGREE;
}

async function fetchCountryCities(country: string): Promise<City[]> {
  const countryCode = getCountryCode(country);
  if (!countryCode) return [];
  // Si fallan, al menos se enseña el sitio exacto
  return fetchCities(countryCode).catch(() => []);
}

// coordinates es "latitud,longitud". Primero va el sitio exacto y después las ciudades de más cerca a más lejos
export async function getNearbyCities(coordinates: string): Promise<CitySuggestion[]> {
  const [here] = await searchLocations(coordinates);
  if (!here) return [];

  const [lat, lon] = coordinates.split(",").map(Number);
  const cities = await fetchCountryCities(here.country);
  const nearby = cities
    .filter(({ name }) => name !== here.name)
    .map((city) => ({ city, distance: getDistanceKm(city, lat, lon) }))
    .filter(({ distance }) => distance <= MAX_DISTANCE_KM)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_NEARBY_CITIES);

  return [
    toSuggestion(here),
    ...nearby.map(({ city, distance }) => ({
      query: `${city.lat},${city.lon}`,
      name: city.name,
      place: translateCountry(here.country),
      distance: `a ${Math.max(1, Math.round(distance))} km de ti`,
      hasOwnName: true,
    })),
  ];
}
