import { useEffect, useState } from "react";
import type { City } from "@/lib/mapData";

const DEBOUNCE_MS = 400;
// Tope de seguridad para no gastar el cupo en zonas con muchas ciudades juntas
const MAX_CITIES = 40;
// El plan Free admite 10 peticiones por segundo
const BATCH_SIZE = 5;
const BATCH_PAUSE_MS = 600;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Pide el tiempo de varias ciudades cuando la lista lleva un momento sin cambiar, y lo devuelve por id de ciudad.
// load tiene que ser siempre la misma función: otra nueva repetiría todas las peticiones
export function useCityResponses<T>(cities: City[], load: (city: City) => Promise<T>): Record<number, T> {
  const [responseByCity, setResponseByCity] = useState<Record<number, T>>({});

  useEffect(() => {
    let isCancelled = false;

    async function loadWeather() {
      const targets = cities.slice(0, MAX_CITIES);
      for (let start = 0; start < targets.length; start += BATCH_SIZE) {
        if (start > 0) await wait(BATCH_PAUSE_MS);
        if (isCancelled) return;

        const batch = targets.slice(start, start + BATCH_SIZE);
        const results = await Promise.allSettled(batch.map(load));
        const loaded = results.flatMap((result, index) =>
          result.status === "fulfilled" ? [[batch[index].id, result.value]] : [],
        );
        setResponseByCity((previous) => ({ ...previous, ...Object.fromEntries(loaded) }));
      }
    }

    const timer = setTimeout(loadWeather, DEBOUNCE_MS);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [cities, load]);

  return responseByCity;
}
