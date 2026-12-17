"use client";

import { SearchIcon } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useId, type FormEvent } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Skeleton } from "@/components/ui/skeleton";
import type { CitySuggestion } from "@/lib/nearbyCities";
import LocateButton from "../LocateButton";
import SiteFooter from "../SiteFooter";
import { MIN_QUERY_LENGTH, useCitySearch } from "../useCitySearch";
import { useNearbyCities } from "../useNearbyCities";
import { useRecentCities } from "../useRecentCities";
import { useOpenCity } from "../useShowCity";
import CityCard from "./CityCard";

const SEARCH_PARAM = "q";
const SKELETON_CARDS = 3;
// Con las mismas coordenadas que da el buscador, para que una ciudad no salga a la vez aquí y en las previas
const SUGGESTED_CITIES: CitySuggestion[] = [
  { query: "40.4165,-3.70256", name: "Madrid", place: "Madrid, España", hasOwnName: true },
  { query: "41.38879,2.15899", name: "Barcelona", place: "Cataluña, España", hasOwnName: true },
  { query: "39.47391,-0.37966", name: "Valencia", place: "Comunidad Valenciana, España", hasOwnName: true },
  { query: "51.50853,-0.12574", name: "Londres", place: "Inglaterra, Reino Unido", hasOwnName: true },
  { query: "40.71427,-74.00597", name: "Nueva York", place: "Nueva York, Estados Unidos", hasOwnName: true },
  { query: "35.6895,139.69171", name: "Tokio", place: "Tokio, Japón", hasOwnName: true },
];

function CardGrid({ cities, isLoading = false }: { cities: CitySuggestion[]; isLoading?: boolean }) {
  return (
    <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {isLoading
        ? Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <li key={index} aria-hidden="true">
              <Skeleton className="h-44 rounded-3xl" />
            </li>
          ))
        : cities.map((city) => (
            <li key={city.query}>
              <CityCard city={city} />
            </li>
          ))}
    </ul>
  );
}

export default function SearchPage() {
  const inputId = useId();
  const openCity = useOpenCity();
  const urlQuery = useSearchParams().get(SEARCH_PARAM) ?? "";
  const { query, changeQuery, results, status } = useCitySearch(urlQuery);
  const { nearby, locate, reset } = useNearbyCities();
  const recentCities = useRecentCities();
  const hasQuery = query.trim().length >= MIN_QUERY_LENGTH;

  // Next conserva esta página al salir de ella: si se vuelve con otra búsqueda en la URL, hay que cambiar el texto.
  // Se lee de window.location porque urlQuery llega con retraso y, al escribir rápido, borraría las últimas letras
  const syncWithUrl = useEffectEvent(() => {
    if (window.location.pathname !== "/search") return;
    const currentQuery = new URLSearchParams(window.location.search).get(SEARCH_PARAM) ?? "";
    if (currentQuery === query.trim()) return;
    reset();
    changeQuery(currentQuery);
  });
  useEffect(() => syncWithUrl(), [urlQuery]);

  function handleChange(nextQuery: string) {
    reset();
    changeQuery(nextQuery);
    // Así al volver atrás desde una ciudad, o al recargar, siguen los mismos resultados
    const search = nextQuery.trim() ? `?${new URLSearchParams({ [SEARCH_PARAM]: nextQuery.trim() })}` : "";
    window.history.replaceState(null, "", `/search${search}`);
  }

  function handleLocate() {
    handleChange("");
    void locate();
  }

  // Intro abre el primer resultado
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (results.length > 0) openCity(results[0]);
  }

  // Las coordenadas no van a la URL, así que la búsqueda por ubicación no se recupera al recargar
  function getView(): { title: string; help?: string; cities?: CitySuggestion[]; isLoading?: boolean } {
    if (!hasQuery) {
      switch (nearby.status) {
        case "loading":
          return { title: "Buscando tu ubicación...", isLoading: true };
        case "error":
          return { title: "No se ha podido usar tu ubicación", help: nearby.message };
        case "done":
          return nearby.cities.length > 0
            ? { title: "Ciudades cerca de ti", cities: nearby.cities }
            : { title: "No hay ninguna ciudad cerca de ti", help: "Escribe el nombre de una para verla." };
        default:
          return {
            title: "Ciudades para empezar",
            cities: SUGGESTED_CITIES.filter(({ query: suggested }) =>
              recentCities.every((recent) => recent.query !== suggested),
            ),
          };
      }
    }
    if (status === "error") return { title: "No se ha podido buscar", help: "Comprueba la conexión y escribe de nuevo." };
    if (status === "idle") return { title: "Buscando...", isLoading: true };
    if (results.length === 0) {
      return { title: "No hay ninguna ciudad con ese nombre", help: "Revisa cómo está escrito." };
    }
    return {
      title: results.length === 1 ? "1 ciudad encontrada" : `${results.length} ciudades encontradas`,
      cities: results,
    };
  }

  const hasRecentCities = !hasQuery && nearby.status === "idle" && recentCities.length > 0;
  const { title, help, cities = [], isLoading = false } = getView();

  return (
    <>
      <main className="flex-1 pt-28">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">
            <label htmlFor={inputId}>Buscar ciudad</label>
          </h1>
          <form role="search" onSubmit={handleSubmit} className="mt-5">
            <InputGroup className="h-14 rounded-xl bg-card">
              <InputGroupAddon className="pl-4">
                <SearchIcon aria-hidden="true" className="size-5" />
              </InputGroupAddon>
              <InputGroupInput
                id={inputId}
                type="search"
                autoFocus
                autoComplete="off"
                enterKeyHint="search"
                placeholder="Por ejemplo, Sevilla"
                value={query}
                onChange={(event) => handleChange(event.target.value)}
                className="h-full px-3 text-lg md:text-lg"
              />
              <LocateButton onClick={handleLocate} className="text-base" />
            </InputGroup>
          </form>

          {hasRecentCities && (
            <section aria-labelledby="recent-title" className="mt-10">
              <h2 id="recent-title" className="font-heading text-2xl font-semibold">
                Ciudades previas
              </h2>
              <CardGrid cities={recentCities} />
            </section>
          )}

          <h2 aria-live="polite" className="mt-10 font-heading text-2xl font-semibold">
            {title}
          </h2>
          {help && <p className="mt-2 text-lg text-muted-foreground">{help}</p>}
          <CardGrid cities={cities} isLoading={isLoading} />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
