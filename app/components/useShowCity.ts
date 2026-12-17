import { useRouter } from "next/navigation";
import type { CitySuggestion } from "@/lib/nearbyCities";
import { saveRecentCity } from "@/lib/recentCities";

export const CITY_PARAM = "q";
export const DATE_PARAM = "date";
export const NAME_PARAM = "name";

type PlacePath = "/city" | "/history" | "/alerts";

interface PlaceOptions {
  // En formato YYYY-MM-DD; sin ella se muestra el tiempo actual
  date?: string;
  // Para enseñar este nombre en vez del que da la API, que con coordenadas puede ser el de un barrio
  name?: string;
}

export function getPlaceUrl(path: PlacePath, query: string, { date, name }: PlaceOptions = {}): string {
  const searchParams = new URLSearchParams({ [CITY_PARAM]: query });
  if (name) searchParams.set(NAME_PARAM, name);
  if (date) searchParams.set(DATE_PARAM, date);
  return `${path}?${searchParams}`;
}

export function getCityUrl(path: PlacePath, { query, name, hasOwnName }: CitySuggestion, date?: string): string {
  return getPlaceUrl(path, query, { date, name: hasOwnName ? name : undefined });
}

// Abre la página de una ciudad. query es lo que acepta WeatherAPI: "id:123" o "Paris, France"
export function useShowCity(): (query: string, options?: PlaceOptions) => void {
  const router = useRouter();

  return (query, options) => {
    router.push(getPlaceUrl("/city", query, options));
    // Al pasar de una ciudad a otra la página es la misma y Next no siempre sube arriba
    window.scrollTo({ top: 0, behavior: "instant" });
  };
}

// Para los buscadores: además de abrir la ciudad, la guarda en "Ciudades previas"
export function useOpenCity(): (city: CitySuggestion) => void {
  const showCity = useShowCity();

  return (city) => {
    saveRecentCity(city);
    showCity(city.query, { name: city.hasOwnName ? city.name : undefined });
  };
}
