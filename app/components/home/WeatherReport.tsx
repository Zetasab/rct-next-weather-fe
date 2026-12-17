import type { ReactNode } from "react";
import { getLocalMinutes, MINUTES_PER_HOUR } from "@/lib/dayTimeline";
import { formatDegrees, formatHour, formatPercent } from "@/lib/format";
import type { ForecastResponse, HourForecast } from "@/lib/weatherApi";
import DayExplorer from "./DayExplorer";
import OutdoorAdvice from "./OutdoorAdvice";
import PlaceHeader from "./PlaceHeader";

const LIKELY_RAIN_PERCENT = 50;

function describeRain(hours: HourForecast[], currentHour: number): string {
  const rainyHour = hours.findIndex(
    ({ chance_of_rain }, hour) => hour >= currentHour && chance_of_rain >= LIKELY_RAIN_PERCENT,
  );
  if (rainyHour === -1) return "No se espera lluvia en lo que queda de día.";
  if (rainyHour === currentHour) return "Es probable que llueva ahora.";
  return `Es probable que llueva a partir de las ${formatHour(rainyHour)}.`;
}

interface WeatherReportProps {
  report: ForecastResponse;
  // Va a la derecha de "Actualmente"
  action?: ReactNode;
  // "h2" si la página ya tiene su propio título
  placeHeading?: "h1" | "h2";
  hasDayPicker?: boolean;
  // Va entre el resumen y el gráfico del día
  children?: ReactNode;
}

export default function WeatherReport({
  report,
  action,
  placeHeading,
  hasDayPicker = false,
  children,
}: WeatherReportProps) {
  const { location, current, forecast } = report;
  const [today] = forecast.forecastday;
  const currentMinutes = getLocalMinutes(location);
  const currentHour = Math.floor(currentMinutes / MINUTES_PER_HOUR);

  return (
    <>
      <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="font-heading text-2xl font-semibold">Actualmente</p>
          {action}
        </div>
        <PlaceHeader
          heading={placeHeading}
          name={location.name}
          condition={current.condition}
          temperature={formatDegrees(current.temp_c)}
        />
        <p className="mt-5 max-w-2xl text-lg sm:text-xl">
          {current.condition.text}, sensación de {formatDegrees(current.feelslike_c)}, viento de{" "}
          {Math.round(current.wind_kph)} km/h y humedad del {formatPercent(current.humidity)}.
        </p>
        <p className="mt-1 max-w-2xl text-lg sm:text-xl">
          Hoy, entre {formatDegrees(today.day.mintemp_c)} y{" "}
          {formatDegrees(today.day.maxtemp_c)}. {describeRain(today.hour, currentHour)}
        </p>
        <p className="mt-2 text-muted-foreground">{[location.region, location.country].filter(Boolean).join(", ")}</p>
      </div>

      {children}

      {/* La key reinicia la hora elegida al cambiar de ciudad */}
      <DayExplorer
        key={`${location.lat},${location.lon}`}
        report={report}
        currentMinutes={currentMinutes}
        hasDayPicker={hasDayPicker}
      />
      <OutdoorAdvice report={report} currentHour={currentHour} />
    </>
  );
}
