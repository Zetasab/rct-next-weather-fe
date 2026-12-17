import { cn } from "cn";
import {
  ArrowRightIcon,
  DropletsIcon,
  SunIcon,
  SunriseIcon,
  SunsetIcon,
  UmbrellaIcon,
  WindIcon,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCityForecast } from "@/lib/forecastCache";
import { formatDay, formatDegrees, formatPercent, formatTime } from "@/lib/format";
import { getCoordinates, type City } from "@/lib/mapData";
import { getConditionIconUrl, type ForecastResponse } from "@/lib/weatherApi";
import { useRequest } from "./useRequest";
import { getPlaceUrl } from "./useShowCity";

interface Detail {
  label: string;
  value: string;
  Icon: LucideIcon;
}

function getDetails({ current, forecast }: ForecastResponse): Detail[] {
  const { day, astro } = forecast.forecastday[0];
  return [
    { label: "Viento", value: `${Math.round(current.wind_kph)} km/h`, Icon: WindIcon },
    { label: "Humedad", value: formatPercent(current.humidity), Icon: DropletsIcon },
    { label: "Lluvia hoy", value: formatPercent(day.daily_chance_of_rain), Icon: UmbrellaIcon },
    { label: "Índice UV", value: String(Math.round(current.uv)), Icon: SunIcon },
    { label: "Amanecer", value: formatTime(astro.sunrise), Icon: SunriseIcon },
    { label: "Atardecer", value: formatTime(astro.sunset), Icon: SunsetIcon },
  ];
}

function Details({ data }: { data: ForecastResponse }) {
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        {getDetails(data).map(({ label, value, Icon }) => (
          <div key={label} className="grid grid-cols-[auto_1fr] items-center gap-x-2.5">
            <Icon aria-hidden="true" className="row-span-2 size-5 text-primary" />
            <dt className="text-xs leading-tight text-muted-foreground">{label}</dt>
            <dd className="col-start-2 text-sm leading-tight font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-3 grid grid-cols-3 border-t border-border pt-2.5 text-center">
        {data.forecast.forecastday.map(({ date, day }, index) => (
          <li key={date}>
            <span className="block text-xs font-medium">{index === 0 ? "Hoy" : formatDay(date)}</span>
            <Image
              src={getConditionIconUrl(day.condition)}
              alt={day.condition.text}
              title={day.condition.text}
              width={44}
              height={44}
              unoptimized
              className="mx-auto -my-0.5"
            />
            <span className="block text-sm tabular-nums">
              <span className="text-muted-foreground">{formatDegrees(day.mintemp_c)}</span>{" "}
              <strong className="font-semibold">{formatDegrees(day.maxtemp_c)}</strong>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function CityWeather({ city }: { city: City }) {
  const load = useCallback(() => getCityForecast(city), [city]);
  const { data, error } = useRequest(load);
  const current = data?.current;

  return (
    <div className="w-68 text-popover-foreground">
      <div
        className={cn(
          "flex h-30 flex-col justify-between bg-linear-to-b px-4 pt-3 pb-2 text-white",
          current?.is_day ? "from-[#1b62b5] to-[#2f7fd0]" : "from-[#14264a] to-[#2b4a86]",
        )}
      >
        <h2 className="truncate pr-7 font-heading text-lg leading-tight font-semibold">{city.name}</h2>
        {current && (
          <div className="flex items-center gap-2">
            <Image
              src={getConditionIconUrl(current.condition)}
              alt=""
              width={72}
              height={72}
              unoptimized
              className="-my-2 -ml-2 shrink-0"
            />
            <span className="font-heading text-4xl leading-none font-bold">{formatDegrees(current.temp_c)}</span>
            <span className="min-w-0 text-xs leading-tight">
              <span className="line-clamp-2 font-semibold">{current.condition.text}</span>
              <span className="mt-0.5 block text-white/85">Sensación de {formatDegrees(current.feelslike_c)}</span>
            </span>
          </div>
        )}
      </div>

      <div className="p-4 pt-3.5">
        {/* Altura fija: si la ventana creciera al llegar los datos, se metería debajo del nav */}
        <div className="h-57">
          {data && <Details data={data} />}
          {!data && error === null && <Skeleton aria-label="Cargando el tiempo" className="h-full rounded-xl" />}
          {error !== null && (
            <p role="alert" className="text-sm">
              No se ha podido cargar el tiempo. Cierra esta ventana y vuelve a pulsar la ciudad.
            </p>
          )}
        </div>
        <Link
          href={getPlaceUrl("/city", getCoordinates(city), { name: city.name })}
          // Leaflet pone color azul a todos los enlaces que hay dentro del mapa
          className={cn(buttonVariants({ size: "lg" }), "mt-3 w-full text-primary-foreground!")}
        >
          Ver más detalles
          <ArrowRightIcon aria-hidden="true" data-icon="inline-end" />
        </Link>
      </div>
    </div>
  );
}
