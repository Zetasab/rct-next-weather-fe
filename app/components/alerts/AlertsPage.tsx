"use client";

import { MapPinIcon } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPlaceAlerts } from "@/lib/alerts";
import { getAlerts, isLocationNotFound } from "@/lib/weatherApi";
import AlertCard from "../AlertCard";
import CitySearch from "../home/CitySearch";
import MeteoalarmNote from "../MeteoalarmNote";
import SiteFooter from "../SiteFooter";
import { useRequest } from "../useRequest";
import { CITY_PARAM, getCityUrl, getPlaceUrl, NAME_PARAM } from "../useShowCity";

const SKELETON_CARDS = 2;

function CityAlerts({ query, name }: { query: string; name?: string }) {
  const load = useCallback(() => getAlerts(query), [query]);
  const { data, error, reload } = useRequest(load);

  if (isLocationNotFound(error)) {
    return <p className="text-lg">No encontramos esa ciudad. Escribe su nombre y elígela de la lista.</p>;
  }
  if (error !== null) {
    return (
      <div>
        <p className="text-lg">No se han podido cargar las alertas. Comprueba la conexión.</p>
        <Button size="xl" onClick={reload} className="mt-4">
          Volver a cargar
        </Button>
      </div>
    );
  }
  if (!data) {
    return (
      <div role="status">
        <span className="sr-only">Cargando las alertas...</span>
        <Skeleton className="h-10 w-56" />
        <div className="mt-12 grid gap-4">
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  const { location } = data;
  const cityName = name ?? location.name;
  const alerts = getPlaceAlerts(data.alerts.alert);
  const place = [location.region, location.country].filter(Boolean).join(", ");

  return (
    <section aria-labelledby="place-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="place-title" className="flex items-center gap-2 font-heading text-3xl font-semibold">
            <MapPinIcon aria-hidden="true" className="size-7 shrink-0 text-primary" />
            {cityName}
          </h2>
          <p className="mt-1 text-muted-foreground">{place}</p>
        </div>
        <Link href={getPlaceUrl("/city", query, { name })} className={buttonVariants({ size: "xl" })}>
          Ver el tiempo
        </Link>
      </div>

      {alerts.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-card p-7 text-lg">Ahora mismo no hay ninguna alerta en {cityName}.</p>
      ) : (
        <>
          <p className="mt-6 text-lg">
            {alerts.length === 1 ? "Hay 1 alerta" : `Hay ${alerts.length} alertas`} en la zona, de más a
            menos grave.
          </p>
          <ul className="mt-4 grid gap-4">
            {alerts.map((alert) => (
              <li key={alert.id}>
                <AlertCard alert={alert} hasDetails />
              </li>
            ))}
          </ul>
        </>
      )}
      <MeteoalarmNote />
    </section>
  );
}

export default function AlertsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get(CITY_PARAM)?.trim();

  return (
    <>
      <main className="flex-1 pt-28">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">Alertas</h1>
          <p className="mt-3 mb-6 text-lg">Elige una ciudad y verás los avisos por mal tiempo que tiene ahora.</p>
          <CitySearch
            id="alerts-city-search"
            onSelect={(city) => router.push(getCityUrl("/alerts", city), { scroll: false })}
          />
          {query && (
            <div className="mt-12">
              {/* La key descarta las alertas de la ciudad anterior */}
              <CityAlerts key={query} query={query} name={searchParams.get(NAME_PARAM) ?? undefined} />
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
