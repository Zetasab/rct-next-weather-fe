import { useState } from "react";
import { getDayTimeline, getReadingAt } from "@/lib/dayTimeline";
import { formatMinutes } from "@/lib/format";
import type { ForecastResponse } from "@/lib/weatherApi";
import { getDayName } from "@/lib/weatherTables";
import CurrentDetails from "./CurrentDetails";
import DayPicker from "./DayPicker";
import SkyBand from "./SkyBand";

// Acertar el minuto exacto arrastrando es casi imposible, así que cerca de la hora actual se vuelve a "ahora"
const NOW_SNAP_MINUTES = 7;

interface DayExplorerProps {
  report: ForecastResponse;
  currentMinutes: number;
  hasDayPicker: boolean;
}

export default function DayExplorer({
  report: { current, forecast },
  currentMinutes,
  hasDayPicker,
}: DayExplorerProps) {
  const [dayIndex, setDayIndex] = useState(0);
  // null es la hora actual: "ahora" si el día es hoy, o esa misma hora en otro día
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(null);
  const minutes = selectedMinutes ?? currentMinutes;
  const isToday = dayIndex === 0;
  const isNow = isToday && selectedMinutes === null;
  const { date, astro } = forecast.forecastday[dayIndex];
  const dayName = getDayName(date, dayIndex);

  const timeline = getDayTimeline(forecast.forecastday.slice(dayIndex));
  const forecastReading = getReadingAt(timeline, minutes);
  // Para "ahora" usamos los datos medidos, que son más fiables que el pronóstico de esa hora
  const reading = isNow ? { ...forecastReading, ...current } : forecastReading;

  function selectMinutes(nextMinutes: number) {
    const isNearNow = isToday && Math.abs(nextMinutes - currentMinutes) <= NOW_SNAP_MINUTES;
    setSelectedMinutes(isNearNow ? null : nextMinutes);
  }

  function getDetailsTitle(): string {
    if (isNow) return "Ahora mismo";
    return isToday ? `A las ${formatMinutes(minutes)}` : `${dayName} a las ${formatMinutes(minutes)}`;
  }

  return (
    <>
      <SkyBand
        timeline={timeline}
        reading={reading}
        minutes={minutes}
        dayName={dayName}
        isToday={isToday}
        isNow={isNow}
        onSelect={selectMinutes}
        dayPicker={
          hasDayPicker && (
            <DayPicker days={forecast.forecastday} selectedIndex={dayIndex} onSelect={setDayIndex} />
          )
        }
      />

      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <CurrentDetails title={getDetailsTitle()} reading={reading} astro={astro} minutes={minutes} />
      </div>
    </>
  );
}
