import { ShirtIcon, SunIcon, UmbrellaIcon } from "lucide-react";
import { formatDegrees, formatHour, formatPercent } from "@/lib/format";
import {
  getBestHour,
  getClothingAdvice,
  getHourOfDay,
  getOutdoorPlan,
  getRainAdvice,
  getSunAdvice,
} from "@/lib/outdoorAdvice";
import type { ForecastResponse } from "@/lib/weatherApi";
import MoonPanel from "./MoonPanel";

interface OutdoorAdviceProps {
  report: ForecastResponse;
  currentHour: number;
}

export default function OutdoorAdvice({ report: { location, forecast }, currentHour }: OutdoorAdviceProps) {
  const { hours, isTomorrow } = getOutdoorPlan(forecast.forecastday, currentHour);
  const bestHour = getBestHour(hours);
  const isBestNow = !isTomorrow && getHourOfDay(bestHour) === currentHour;
  const advice = [
    { ...getClothingAdvice(hours), Icon: ShirtIcon },
    { ...getRainAdvice(hours), Icon: UmbrellaIcon },
    { ...getSunAdvice(hours), Icon: SunIcon },
  ];

  return (
    <section aria-labelledby="advice-title" className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8">
      <h2 id="advice-title" className="font-heading text-3xl font-semibold sm:text-4xl">
        {isTomorrow ? "Antes de salir mañana" : "Antes de salir"}
      </h2>

      <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col justify-between gap-10 rounded-3xl bg-[#f7b541] p-7 text-[#12263a] sm:p-9">
          <h3 className="max-w-xs text-xl font-semibold">
            El mejor rato para dar un paseo{isTomorrow ? " mañana" : ""}
          </h3>
          <div>
            <p className="font-heading text-7xl font-bold leading-none tracking-tight tabular-nums sm:text-9xl">
              {isBestNow ? "Ahora" : formatHour(getHourOfDay(bestHour))}
            </p>
            <p className="mt-4 text-lg">
              {bestHour.condition.text}, sensación de {formatDegrees(bestHour.feelslike_c)}, lluvia{" "}
              {formatPercent(bestHour.chance_of_rain)} y viento de {Math.round(bestHour.wind_kph)} km/h.
            </p>
          </div>
        </div>
        <MoonPanel astro={forecast.forecastday[0].astro} latitude={location.lat} />
      </div>

      <ul className="mt-4 grid gap-x-10 gap-y-7 rounded-3xl bg-card p-7 sm:p-9 md:grid-cols-3">
        {advice.map(({ title, reason, Icon }) => (
          <li key={title} className="flex gap-4">
            <Icon aria-hidden="true" className="mt-0.5 size-7 shrink-0 text-primary" />
            <div>
              <h3 className="font-heading text-xl font-semibold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{reason}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
