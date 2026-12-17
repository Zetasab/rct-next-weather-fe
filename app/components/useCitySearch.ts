import { useEffect, useState } from "react";
import { searchCities } from "@/lib/citySearch";
import type { CitySuggestion } from "@/lib/nearbyCities";

const DEBOUNCE_MS = 300;
export const MIN_QUERY_LENGTH = 3;

// "idle" es mientras no hay respuesta: texto demasiado corto o búsqueda en marcha
type SearchStatus = "idle" | "done" | "error";

interface CitySearchState {
  query: string;
  changeQuery: (query: string) => void;
  results: CitySuggestion[];
  status: SearchStatus;
}

export function useCitySearch(initialQuery = ""): CitySearchState {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<CitySuggestion[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < MIN_QUERY_LENGTH) return;
    let isCancelled = false;

    const timer = setTimeout(async () => {
      try {
        const found = await searchCities(trimmedQuery);
        if (isCancelled) return;
        setResults(found);
        setStatus("done");
      } catch {
        if (!isCancelled) setStatus("error");
      }
    }, DEBOUNCE_MS);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  function changeQuery(nextQuery: string) {
    setQuery(nextQuery);
    setResults([]);
    setStatus("idle");
  }

  return { query, changeQuery, results, status };
}
