import Image from "next/image";
import { formatDay, formatDegrees, formatPercent } from "@/lib/format";
import { getConditionIconUrl, type ForecastDay } from "@/lib/weatherApi";

export default function DayList({ days }: { days: ForecastDay[] }) {
  // Todas las barras comparten escala para poder comparar los días de un vistazo
  const lowest = Math.min(...days.map(({ day }) => day.mintemp_c));
  const highest = Math.max(...days.map(({ day }) => day.maxtemp_c));
  const range = highest - lowest || 1;

  return (
    <section aria-labelledby="days-title">
      <h2 id="days-title" className="font-heading text-2xl font-semibold">
        Próximos días
      </h2>
      <ul className="mt-4 divide-y divide-border">
        {days.map(({ date, day }, index) => (
          <li key={date} className="flex items-center gap-4 py-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-[#2f6fb5]">
              <Image src={getConditionIconUrl(day.condition)} alt="" width={56} height={56} unoptimized />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold first-letter:uppercase">{index === 0 ? "Hoy" : formatDay(date, "long")}</p>
              <p className="text-muted-foreground">
                {day.condition.text}, lluvia {formatPercent(day.daily_chance_of_rain)}
              </p>
            </div>
            <div className="w-28 shrink-0 tabular-nums sm:w-48">
              <div className="flex justify-between font-semibold">
                <span>
                  <span className="sr-only">Mínima </span>
                  {formatDegrees(day.mintemp_c)}
                </span>
                <span>
                  <span className="sr-only">Máxima </span>
                  {formatDegrees(day.maxtemp_c)}
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-border" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{
                    marginLeft: `${((day.mintemp_c - lowest) / range) * 100}%`,
                    width: `${((day.maxtemp_c - day.mintemp_c) / range) * 100}%`,
                  }}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
