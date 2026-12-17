import { useCallback } from "react";
import { getForecast, isLocationNotFound, type ForecastResponse } from "@/lib/weatherApi";
import { useRequest } from "./useRequest";

interface ForecastState {
  forecast: ForecastResponse | null;
  hasError: boolean;
  isNotFound: boolean;
  reload: () => void;
}

export function useForecast(query: string, days?: 3 | 14): ForecastState {
  const load = useCallback(() => getForecast(query, days), [query, days]);
  const { data, error, reload } = useRequest(load);
  return { forecast: data, hasError: error !== null, isNotFound: isLocationNotFound(error), reload };
}
