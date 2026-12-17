import Image from "next/image";
import type { KeyboardEvent, ReactNode } from "react";
import { HOURS_PER_DAY, interpolateAt, MINUTES_PER_DAY, type WeatherReading } from "@/lib/dayTimeline";
import { formatDegrees, formatHour, formatMinutes, formatPercent } from "@/lib/format";
import { getConditionIconUrl, type HourForecast } from "@/lib/weatherApi";

const NIGHT = "#1b2f57";
const TWILIGHT = "#e58a6b";
const DAY = "#3f93d8";
const HOURS_PER_ICON = 3;
const KEYBOARD_STEPS: Record<string, number> = { ArrowLeft: -15, ArrowDown: -15, ArrowRight: 15, ArrowUp: 15 };

// Posición de cada hora dentro de la banda, en porcentaje
const getHourPosition = (hour: number) => (hour / HOURS_PER_DAY) * 100;

// Colorea la banda con la luz real de la ciudad: el tono cálido cae donde amanece y anochece
function buildSkyGradient(hours: HourForecast[]): string {
  const colorAt = (hour: HourForecast) => (hour.is_day ? DAY : NIGHT);
  const changesAt = (index: number) => index > 0 && index < hours.length && hours[index].is_day !== hours[index - 1].is_day;

  const stops = [`${colorAt(hours[0])} 0%`];
  hours.forEach((hour, index) => {
    if (changesAt(index)) stops.push(`${TWILIGHT} ${getHourPosition(index - 0.5)}%`);
    // Las horas pegadas al cambio se saltan para que la transición sea gradual
    else if (!changesAt(index + 1)) stops.push(`${colorAt(hour)} ${getHourPosition(index)}%`);
  });
  stops.push(`${colorAt(hours[hours.length - 1])} 100%`);
  return `linear-gradient(to right, ${stops.join(", ")})`;
}

// Altura de cada temperatura en la curva, de 0 (arriba) a 100 (abajo)
function getCurveHeights(hours: HourForecast[]): number[] {
  const temperatures = hours.map((hour) => hour.temp_c);
  const min = Math.min(...temperatures);
  const range = Math.max(...temperatures) - min || 1;
  return temperatures.map((temperature) => 90 - ((temperature - min) / range) * 75);
}

interface SkyBandProps {
  timeline: HourForecast[];
  reading: WeatherReading;
  minutes: number;
  dayName: string;
  isToday: boolean;
  isNow: boolean;
  // En un día pasado la API no da una probabilidad real, solo 0 o 100
  hasRainChance?: boolean;
  onSelect: (minutes: number) => void;
  // Va a la derecha de la hora
  dayPicker?: ReactNode;
}

export default function SkyBand({
  timeline,
  reading,
  minutes,
  dayName,
  isToday,
  isNow,
  hasRainChance = true,
  onSelect,
  dayPicker,
}: SkyBandProps) {
  const hours = timeline.slice(0, HOURS_PER_DAY);
  const heights = getCurveHeights(timeline);
  const line = heights.map((height, hour) => `${getHourPosition(hour)},${height}`).join(" ");
  const position = (minutes / MINUTES_PER_DAY) * 100;
  const rainText = hasRainChance ? `, lluvia ${formatPercent(reading.chance_of_rain)}` : "";
  const details = `${reading.condition.text}${rainText}, viento ${Math.round(reading.wind_kph)} km/h`;

  function selectMinutes(nextMinutes: number) {
    onSelect(Math.min(Math.max(nextMinutes, 0), MINUTES_PER_DAY - 1));
  }

  // Con el teclado, avanzar de minuto en minuto sería demasiado lento
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const step = KEYBOARD_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    selectMinutes(minutes + step);
  }

  return (
    <section aria-label={`${dayName}, hora a hora`}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-x-8 gap-y-4 px-5 tabular-nums sm:px-8 md:flex-row md:items-end">
        {/* Con el selector al lado, el ancho fijo evita que los días se muevan al cambiar el texto */}
        <div className={dayPicker ? "md:w-64 md:shrink-0" : ""}>
          <p className="font-heading text-4xl font-bold">
            {formatMinutes(minutes)}
            <span className="ml-3 text-2xl font-semibold">{formatDegrees(reading.temp_c)}</span>
          </p>
          {/* Reserva las líneas del texto para que la banda no salte al arrastrar */}
          <p className={`min-h-12 text-muted-foreground ${dayPicker ? "md:min-h-18" : "sm:min-h-6"}`}>
            {isNow && "Ahora. "}
            {!isToday && `${dayName}. `}
            {details}
          </p>
        </div>
        {dayPicker}
      </div>

      <div className="relative mt-4 h-64 w-full overflow-hidden" style={{ background: buildSkyGradient(timeline) }}>
        {/* El control ocupa toda la banda: se arrastra, se toca o se mueve con las flechas */}
        <input
          type="range"
          min={0}
          max={MINUTES_PER_DAY - 1}
          value={minutes}
          onChange={(event) => selectMinutes(Number(event.target.value))}
          onKeyDown={handleKeyDown}
          aria-label="Hora del día"
          aria-valuetext={`${formatMinutes(minutes)}, ${formatDegrees(reading.temp_c)}, ${details}`}
          className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />

        {hours.map((hour, index) =>
          index % HOURS_PER_ICON === 1 ? (
            <Image
              key={hour.time}
              src={getConditionIconUrl(hour.condition)}
              alt=""
              width={64}
              height={64}
              unoptimized
              className={`absolute top-2 size-14 -translate-x-1/2 sm:size-16 ${index % 6 === 1 ? "hidden sm:block" : ""}`}
              style={{ left: `${getHourPosition(index)}%` }}
            />
          ) : null,
        )}

        <div className="absolute inset-x-0 bottom-0 h-40">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            <polygon points={`0,100 ${line} 100,100`} fill="#ffffff" fillOpacity="0.18" />
            <polyline
              points={line}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span
            className="absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-[#12263a]"
            style={{ left: `${position}%`, top: `${interpolateAt(heights, minutes)}%` }}
          />
        </div>

        <span
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/70 peer-focus-visible:w-1 peer-focus-visible:bg-white"
          style={{ left: `${position}%` }}
        />
      </div>

      <div className="relative h-8 text-sm tabular-nums text-muted-foreground" aria-hidden="true">
        {hours.map((hour, index) =>
          index % HOURS_PER_ICON === 1 ? (
            <span
              key={hour.time}
              className={`absolute top-2 -translate-x-1/2 ${index % 6 === 1 ? "hidden sm:block" : ""}`}
              style={{ left: `${getHourPosition(index)}%` }}
            >
              {formatHour(index)}
            </span>
          ) : null,
        )}
      </div>
    </section>
  );
}
