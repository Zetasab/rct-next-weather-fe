import { CalendarDaysIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { getDayTimeline, getReadingAt, MINUTES_PER_DAY } from "@/lib/dayTimeline";
import { formatDegrees, formatLongDate, formatMinutes, formatPercent } from "@/lib/format";
import { isHistoryDate } from "@/lib/history";
import { getPageTitle } from "@/lib/site";
import { getHistory, isLocationNotFound, isPlanLimit, type ForecastDay, type HistoryResponse } from "@/lib/weatherApi";
import { formatRain, formatSnow, formatSpeed, getDayLabel, getPastDayRows } from "@/lib/weatherTables";
import { cn } from "cn";
import CurrentDetails from "../home/CurrentDetails";
import HomeSkeleton from "../home/HomeSkeleton";
import LoadError from "../home/LoadError";
import PlaceHeader from "../home/PlaceHeader";
import SkyBand from "../home/SkyBand";
import { useRequest } from "../useRequest";
import { getPlaceUrl } from "../useShowCity";
import EmptyState from "./EmptyState";
import { DataTabs, HoursTable, ValuesTable } from "./WeatherTables";

const NOON = MINUTES_PER_DAY / 2;
// Cualquier posición que no sea la de hoy ni la de mañana: el día sale con su nombre
const PAST_DAY_INDEX = -1;

interface PastDayProps {
  query: string;
  name?: string;
  date: string;
}

function describePrecipitation({ day }: ForecastDay): string {
  if (day.totalsnow_cm > 0) return `Cayeron ${formatSnow(day.totalsnow_cm)} de nieve.`;
  if (day.totalprecip_mm > 0) return `Cayeron ${formatRain(day.totalprecip_mm)} de lluvia en todo el día.`;
  return "No llovió en todo el día.";
}

function CalendarLink({ query, name, date }: PastDayProps) {
  return (
    <Link
      href={getPlaceUrl("/history", query, { date, name })}
      className={cn(buttonVariants({ variant: "outline", size: "lg" }), "bg-card")}
    >
      <CalendarDaysIcon aria-hidden="true" />
      Elegir otra fecha
    </Link>
  );
}

function PastDayReport({ report, query, name }: { report: HistoryResponse; query: string; name?: string }) {
  const { forecast } = report;
  const location = name ? { ...report.location, name } : report.location;
  const [pastDay] = forecast.forecastday;
  const { date, day, astro, hour } = pastDay;
  const [minutes, setMinutes] = useState(NOON);
  const timeline = getDayTimeline(forecast.forecastday);
  const reading = getReadingAt(timeline, minutes);
  const longDate = formatLongDate(date);

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-heading text-2xl font-semibold">{longDate}</p>
          <CalendarLink query={query} name={name} date={date} />
        </div>
        <PlaceHeader
          name={location.name}
          condition={day.condition}
          temperature={`${formatDegrees(day.mintemp_c)} / ${formatDegrees(day.maxtemp_c)}`}
        />
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">
          {day.condition.text}, entre {formatDegrees(day.mintemp_c)} y {formatDegrees(day.maxtemp_c)}, viento de hasta{" "}
          {formatSpeed(day.maxwind_kph)} y humedad media del {formatPercent(day.avghumidity)}.
        </p>
        <p className="mt-1 max-w-2xl text-lg sm:text-xl">{describePrecipitation(pastDay)}</p>
        <p className="mt-2 text-muted-foreground">{[location.region, location.country].filter(Boolean).join(", ")}</p>
      </div>

      <DataTabs
        tabs={[
          {
            id: "hours",
            name: "Horas",
            table: (
              <HoursTable
                label={`Horas, ${location.name}`}
                days={[{ date, day, astro, hour, label: getDayLabel(date, PAST_DAY_INDEX) }]}
                currentHour={0}
                hasRainChance={false}
              />
            ),
          },
          {
            id: "summary",
            name: "Resumen del día",
            table: <ValuesTable label={`Resumen del día, ${location.name}`} rows={getPastDayRows(pastDay)} />,
          },
        ]}
      />

      <SkyBand
        timeline={timeline}
        reading={reading}
        minutes={minutes}
        dayName={longDate}
        isToday={false}
        isNow={false}
        hasRainChance={false}
        onSelect={setMinutes}
      />
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <CurrentDetails title={`A las ${formatMinutes(minutes)}`} reading={reading} astro={astro} minutes={minutes} />
      </div>
    </>
  );
}

function LoadedPastDay({ query, name, date }: PastDayProps) {
  const load = useCallback(() => getHistory(query, date), [query, date]);
  const { data, error, reload } = useRequest(load);
  const cityName = data && (name ?? data.location.name);

  useEffect(() => {
    if (cityName) document.title = getPageTitle(`El tiempo en ${cityName}, ${formatLongDate(date).toLowerCase()}`);
  }, [cityName, date]);

  if (isLocationNotFound(error)) {
    return <EmptyState title="No encontramos esa ciudad">Pulsa la lupa de arriba, escribe su nombre y elígela de la lista.</EmptyState>;
  }
  if (isPlanLimit(error)) {
    return (
      <EmptyState title="Esa fecha no está incluida">
        <p className="mb-6">El plan de WeatherAPI de esta web no llega a un día tan antiguo. Prueba con uno más reciente.</p>
        <CalendarLink query={query} name={name} date={date} />
      </EmptyState>
    );
  }
  if (error !== null) {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
        <LoadError onReload={reload} />
      </div>
    );
  }
  if (!data) return <HomeSkeleton />;
  return <PastDayReport report={data} query={query} name={name} />;
}

export default function PastDayWeather({ query, name, date }: PastDayProps) {
  if (!isHistoryDate(date)) {
    return (
      <EmptyState title="Esa fecha no está disponible">
        <p className="mb-6">Hay datos desde el 1 de enero de 2010 hasta ayer.</p>
        <Link href={getPlaceUrl("/history", query, { name })} className={buttonVariants({ size: "xl" })}>
          Abrir el calendario
        </Link>
      </EmptyState>
    );
  }
  return <LoadedPastDay query={query} name={name} date={date} />;
}
