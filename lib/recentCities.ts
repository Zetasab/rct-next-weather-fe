import type { CitySuggestion } from "./nearbyCities";

const STORAGE_KEY = "recentCities";
const MAX_RECENT_CITIES = 3;
const NO_CITIES: CitySuggestion[] = [];

const listeners = new Set<() => void>();
// useSyncExternalStore necesita recibir la misma lista mientras no cambie lo guardado
let cachedText: string | null = null;
let cachedCities = NO_CITIES;

function isCity(value: unknown): value is CitySuggestion {
  if (typeof value !== "object" || value === null) return false;
  const { query, name, place } = value as Record<string, unknown>;
  return [query, name, place].every((field) => typeof field === "string");
}

// Lo guardado se puede editar a mano desde el navegador, así que se descarta lo que no encaje
function parseCities(text: string | null): CitySuggestion[] {
  if (!text) return NO_CITIES;
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) ? value.filter(isCity).slice(0, MAX_RECENT_CITIES) : NO_CITIES;
  } catch {
    return NO_CITIES;
  }
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    // Hay navegadores que bloquean localStorage según su configuración de privacidad
    return null;
  }
}

export function getRecentCities(): CitySuggestion[] {
  const text = readStorage();
  if (text !== cachedText) {
    cachedText = text;
    cachedCities = parseCities(text);
  }
  return cachedCities;
}

export const getServerRecentCities = () => NO_CITIES;

// La más reciente va primero y, al pasar del límite, se pierde la más antigua
export function saveRecentCity({ query, name, place, hasOwnName }: CitySuggestion): void {
  const others = getRecentCities().filter((city) => city.query !== query);
  const cities = [{ query, name, place, hasOwnName }, ...others].slice(0, MAX_RECENT_CITIES);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
  } catch {
    return;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToRecentCities(listener: () => void): () => void {
  listeners.add(listener);
  // "storage" avisa de los cambios hechos en otras pestañas
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
