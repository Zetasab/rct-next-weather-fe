import { useSyncExternalStore } from "react";
import type { CitySuggestion } from "@/lib/nearbyCities";
import { getRecentCities, getServerRecentCities, subscribeToRecentCities } from "@/lib/recentCities";

export function useRecentCities(): CitySuggestion[] {
  return useSyncExternalStore(subscribeToRecentCities, getRecentCities, getServerRecentCities);
}
