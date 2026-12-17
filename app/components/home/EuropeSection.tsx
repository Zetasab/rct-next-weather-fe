import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EUROPE_MAP_RATIO, getEuropeMapPosition } from "@/lib/europeProjection";
import { formatDegrees } from "@/lib/format";
import type { City } from "@/lib/mapData";
import { getConditionIconUrl, type ForecastResponse } from "@/lib/weatherApi";
import { getCityForecast } from "@/lib/forecastCache";
import { useCityResponses } from "../useCityResponses";
import WeatherAlerts from "./WeatherAlerts";

interface EuropeCity extends City {
  // Con las coordenadas, la API devolvería el nombre del barrio
  query: string;
  // En móvil no caben todas sin taparse
  isOnMobile?: boolean;
}

const CITIES: EuropeCity[] = [
  { id: 3117735, name: "Madrid", query: "Madrid, Spain", lat: 40.4165, lon: -3.70256, population: 3255944, isOnMobile: true },
  { id: 2988507, name: "París", query: "Paris, France", lat: 48.85341, lon: 2.3488, population: 2138551, isOnMobile: true },
  { id: 2643743, name: "Londres", query: "London, United Kingdom", lat: 51.50853, lon: -0.12574, population: 8961989 },
  { id: 2950159, name: "Berlín", query: "Berlin, Germany", lat: 52.52437, lon: 13.41053, population: 3426354, isOnMobile: true },
  { id: 3169070, name: "Roma", query: "Rome, Italy", lat: 41.89193, lon: 12.51133, population: 2318895, isOnMobile: true },
  { id: 264371, name: "Atenas", query: "Athens, Greece", lat: 37.98376, lon: 23.72784, population: 664046, isOnMobile: true },
  { id: 683506, name: "Bucarest", query: "Bucharest, Romania", lat: 44.43225, lon: 26.10626, population: 1877155 },
  { id: 2673730, name: "Estocolmo", query: "Stockholm, Sweden", lat: 59.32938, lon: 18.06871, population: 1515017, isOnMobile: true },
  { id: 3413829, name: "Reikiavik", query: "Reykjavik, Iceland", lat: 64.13548, lon: -21.89541, population: 118918, isOnMobile: true },
];
const NO_CITIES: City[] = [];

interface EuropeSectionProps {
  localForecast?: ForecastResponse;
  onSelect: (query: string) => void;
}

export default function EuropeSection({ localForecast, onSelect }: EuropeSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [isNear, setIsNear] = useState(false);
  const forecastByCity = useCityResponses(isNear ? CITIES : NO_CITIES, getCityForecast);

  // Las temperaturas se piden al acercarse a la sección, para no gastar el cupo si nadie baja hasta aquí
  useEffect(() => {
    if (!sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px" },
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const loadedCities = CITIES.filter(({ id }) => forecastByCity[id]).sort(
    (a, b) => forecastByCity[a.id].current.temp_c - forecastByCity[b.id].current.temp_c,
  );
  const coldest = loadedCities[0];
  const warmest = loadedCities[loadedCities.length - 1];
  const hasAllCities = loadedCities.length === CITIES.length;
  const cityForecasts = loadedCities.map(({ id }) => forecastByCity[id]);

  return (
    <>
      <section
        ref={sectionRef}
        aria-labelledby="europe-title"
        className="relative overflow-hidden bg-[linear-gradient(to_bottom,#1b2f57_55%,#6b5277_85%,#e58a6b)] text-white"
      >
        <div className="relative mx-auto w-full max-w-6xl lg:min-h-[45rem]">
          <div className="relative z-10 px-5 pt-16 sm:px-8 lg:max-w-md lg:pt-64">
            <h2 id="europe-title" className="font-heading text-4xl font-bold leading-tight text-balance sm:text-5xl">
              ¿Qué tiempo hace en el resto de Europa?
            </h2>
            <p className="mt-4 min-h-14 text-lg text-white/85">
              {hasAllCities
                ? `Ahora mismo, de los ${formatDegrees(forecastByCity[coldest.id].current.temp_c)} de ${coldest.name} a los ${formatDegrees(forecastByCity[warmest.id].current.temp_c)} de ${warmest.name}.`
                : "Pulsa una ciudad para ver su tiempo, o abre el mapa y elige un país."}
            </p>
            <Link
              href="/map"
              className="mt-6 inline-flex h-12 items-center rounded-xl bg-white px-6 font-semibold text-[#12263a] transition-colors hover:bg-[#f7b541] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
            >
              Abrir el mapa
            </Link>
          </div>

          <div
            className="relative mt-8 w-full lg:absolute lg:-right-24 lg:top-0 lg:mt-0 lg:w-[55rem]"
            style={{ aspectRatio: EUROPE_MAP_RATIO }}
          >
            <Image
              src="/europe-map.svg"
              alt=""
              fill
              unoptimized
              className="[clip-path:inset(2px)] mask-r-from-65% mask-b-from-85% mask-t-from-95%"
            />
            <ul>
              {CITIES.map((city) => {
                const { left, top } = getEuropeMapPosition(city.lat, city.lon);
                const weather = forecastByCity[city.id]?.current;
                return (
                  <li
                    key={city.id}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${city.isOnMobile ? "" : "hidden sm:block"}`}
                    style={{ left: `${left}%`, top: `${top}%` }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(city.query)}
                      className="flex min-h-11 flex-col items-center justify-center rounded-xl px-1.5 py-1 leading-tight transition-colors hover:bg-white hover:text-[#12263a] focus-visible:outline-3 focus-visible:outline-white sm:flex-row sm:gap-1 sm:pr-3"
                    >
                      {weather ? (
                        <Image
                          src={getConditionIconUrl(weather.condition)}
                          alt={weather.condition.text}
                          width={44}
                          height={44}
                          unoptimized
                          className="-my-1 size-9 sm:size-11"
                        />
                      ) : (
                        <span className="m-3 size-2.5 rounded-full bg-white/60" />
                      )}
                      <span className="sm:text-left">
                        {weather && (
                          <span className="block font-heading text-lg font-bold leading-none tabular-nums sm:text-xl">
                            {formatDegrees(weather.temp_c)}
                          </span>
                        )}
                        <span className="block text-xs font-medium sm:text-sm">{city.name}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
      <WeatherAlerts
        description="Los más importantes de tu zona y de los alrededores de las ciudades del mapa."
        maxPerPlace={2}
        forecasts={localForecast ? [localForecast, ...cityForecasts] : cityForecasts}
        isComplete={hasAllCities && localForecast !== undefined}
      />
    </>
  );
}
