import { getIndexKey, normalizeName } from "./cityNames";
import { getCountryName } from "./countryNames";
import { toSuggestion, type CitySuggestion } from "./nearbyCities";
import { searchLocations } from "./weatherApi";

// Nombre, región, código de país, latitud, longitud y otros nombres ya normalizados ("london" para Londres)
type IndexEntry = [string, string, string, number, number, string[]?];

const MAX_RESULTS = 12;
// Con el mismo nombre va primero la de aquí: Valencia, la de España antes que la de Venezuela
const HOME_COUNTRY = "ES";
const indexCache = new Map<string, Promise<IndexEntry[]>>();

async function fetchIndex(key: string): Promise<IndexEntry[]> {
  const response = await fetch(`/data/search/${key}.json`);
  // No hay archivo si ninguna ciudad empieza por esas letras
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function getIndex(key: string): Promise<IndexEntry[]> {
  const cached = indexCache.get(key);
  if (cached) return cached;
  const index = fetchIndex(key);
  indexCache.set(key, index);
  index.catch(() => indexCache.delete(key));
  return index;
}

// 0: se llama justo así, 1: empieza así, 2: lo hace alguna de sus palabras ("palmas" en Las Palmas)
function getRank([name, , , , , aliases = []]: IndexEntry, text: string): number | null {
  const names = [normalizeName(name), ...aliases];
  if (names.includes(text)) return 0;
  if (names.some((candidate) => candidate.startsWith(text))) return 1;
  return names.some((candidate) => candidate.includes(` ${text}`)) ? 2 : null;
}

async function searchIndex(query: string): Promise<CitySuggestion[]> {
  // "Santiago, Chile": lo de después de la coma acota la región o el país
  const [text, ...placeFilters] = query.split(",").map(normalizeName);
  const key = getIndexKey(text);
  if (key.length < 2) return [];

  const matches = (await getIndex(key)).flatMap((entry) => {
    const rank = getRank(entry, text);
    if (rank === null) return [];
    const [name, region, countryCode, lat, lon] = entry;
    const place = [region, getCountryName(countryCode)].filter(Boolean).join(", ");
    const normalizedPlace = normalizeName(place);
    if (!placeFilters.every((filter) => normalizedPlace.includes(filter))) return [];
    return [{ rank: rank + (countryCode === HOME_COUNTRY ? 0 : 0.5), city: { query: `${lat},${lon}`, name, place, hasOwnName: true } }];
  });

  // Dentro de cada grupo se conserva el orden del archivo, de mayor a menor población
  return matches
    .sort((a, b) => a.rank - b.rank)
    .slice(0, MAX_RESULTS)
    .map(({ city }) => city);
}

// Los datos propios tienen las ciudades de más de 5.000 habitantes; para los pueblos se pregunta a WeatherAPI
export async function searchCities(query: string): Promise<CitySuggestion[]> {
  const cities = await searchIndex(query);
  if (cities.length > 0) return cities;
  return (await searchLocations(query)).map(toSuggestion);
}
