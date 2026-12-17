"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { getPageTitle } from "@/lib/site";
import HomeSkeleton from "../home/HomeSkeleton";
import LoadError from "../home/LoadError";
import WeatherAlerts from "../home/WeatherAlerts";
import WeatherReport from "../home/WeatherReport";
import SiteFooter from "../SiteFooter";
import { useForecast } from "../useForecast";
import { CITY_PARAM, DATE_PARAM, NAME_PARAM } from "../useShowCity";
import EmptyState from "./EmptyState";
import PastDayWeather from "./PastDayWeather";
import WeatherTables from "./WeatherTables";

const FORECAST_DAYS = 14;
const MAX_ALERTS = 6;

function CityWeather({ query, name }: { query: string; name?: string }) {
  const { forecast: response, hasError, isNotFound, reload } = useForecast(query, FORECAST_DAYS);
  const forecast = response && name ? { ...response, location: { ...response.location, name } } : response;
  const cityName = forecast?.location.name;

  useEffect(() => {
    if (cityName) document.title = getPageTitle(`El tiempo en ${cityName} hoy y los próximos días`);
  }, [cityName]);

  if (isNotFound) {
    return <EmptyState title="No encontramos esa ciudad">Pulsa la lupa de arriba, escribe su nombre y elígela de la lista.</EmptyState>;
  }
  if (hasError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <LoadError onReload={reload} />
      </div>
    );
  }
  if (!forecast) return <HomeSkeleton />;

  return (
    <>
      <WeatherReport report={forecast} hasDayPicker>
        <WeatherTables report={forecast} />
      </WeatherReport>
      <WeatherAlerts
        description={`Los de ${forecast.location.name} y sus alrededores.`}
        forecasts={[forecast]}
        maxPerPlace={MAX_ALERTS}
        isComplete
      />
    </>
  );
}

export default function CityWeatherPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get(CITY_PARAM)?.trim();
  const name = searchParams.get(NAME_PARAM) ?? undefined;
  const date = searchParams.get(DATE_PARAM);

  function renderWeather() {
    if (!query) {
      return <EmptyState title="Elige una ciudad">Pulsa la lupa de arriba y escribe su nombre para ver su tiempo.</EmptyState>;
    }
    // La key descarta los datos anteriores al cambiar de ciudad o de fecha
    if (date) return <PastDayWeather key={`${query} ${date}`} query={query} name={name} date={date} />;
    return <CityWeather key={query} query={query} name={name} />;
  }

  return (
    <>
      <main className="flex-1 pt-20">{renderWeather()}</main>

      <SiteFooter />
    </>
  );
}
