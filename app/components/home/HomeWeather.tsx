"use client";

import { useState } from "react";
import { CURRENT_LOCATION_QUERY } from "@/lib/weatherApi";
import SiteFooter from "../SiteFooter";
import { useForecast } from "../useForecast";
import { useOpenCity, useShowCity } from "../useShowCity";
import EuropeSection from "./EuropeSection";
import HomeHero from "./HomeHero";
import HomeSkeleton from "./HomeSkeleton";
import LoadError from "./LoadError";
import LocationButton from "./LocationButton";
import WeatherReport from "./WeatherReport";

export default function HomeWeather() {
  const showCity = useShowCity();
  const openCity = useOpenCity();
  const [query, setQuery] = useState(CURRENT_LOCATION_QUERY);
  const { forecast, hasError, reload } = useForecast(query);

  return (
    <>
      <main className="flex-1">
        <HomeHero onSelect={openCity} />
        {hasError && (
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <LoadError onReload={reload} />
          </div>
        )}

        {forecast && <WeatherReport report={forecast} placeHeading="h2" action={<LocationButton onLocate={setQuery} />} />}
        {!forecast && !hasError && <HomeSkeleton />}

        <EuropeSection localForecast={forecast ?? undefined} onSelect={(query) => showCity(query)} />
      </main>

      <SiteFooter />
    </>
  );
}
