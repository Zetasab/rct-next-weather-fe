import { SunIcon, SunriseIcon, SunsetIcon } from "lucide-react";
import { MINUTES_PER_DAY, MINUTES_PER_HOUR } from "@/lib/dayTimeline";
import { formatMinutes, parseTime } from "@/lib/format";
import type { Astro } from "@/lib/weatherApi";

const SUN_COLOR = "#f5a524";
const HORIZON_Y = 100;
const ARC_HEIGHT = 84;
const ARC_SEGMENTS = 60;
const HOURS_PER_LABEL = 2;
const MARGIN_MINUTES = 60;

interface SunArcProps {
  astro: Astro;
  minutes: number;
}

export default function SunArc({ astro, minutes }: SunArcProps) {
  const sunrise = parseTime(astro.sunrise);
  const sunsetTime = parseTime(astro.sunset);
  // Cerca de los polos hay días sin amanecer o sin atardecer
  if (sunrise === null || sunsetTime === null) {
    return <p className="mt-10 text-muted-foreground">El sol no sale o no se pone ese día en este lugar.</p>;
  }

  // En verano, muy al norte, el sol puede ponerse pasada la medianoche
  const sunset = sunsetTime > sunrise ? sunsetTime : sunsetTime + MINUTES_PER_DAY;
  // La API no da la hora en la que el sol está más alto: suponemos que es a mitad de camino
  const noon = Math.round((sunrise + sunset) / 2);

  // Mismo margen a cada lado para que el punto más alto quede en el centro
  const start = sunrise - MARGIN_MINUTES;
  const end = sunset + MARGIN_MINUTES;
  const firstHour = Math.ceil(start / MINUTES_PER_HOUR);
  const lastHour = Math.floor(end / MINUTES_PER_HOUR);
  const hours = Array.from({ length: lastHour - firstHour + 1 }, (_, index) => firstHour + index);
  const getPosition = (value: number) => ((value - start) / (end - start)) * 100;

  // progress va de 0 (amanecer) a 1 (atardecer) siguiendo el contorno del óvalo
  const getArcPoint = (progress: number) => {
    const angle = Math.PI * (1 - progress);
    return {
      x: getPosition((sunrise + sunset) / 2 + (Math.cos(angle) * (sunset - sunrise)) / 2),
      y: HORIZON_Y - Math.sin(angle) * ARC_HEIGHT,
    };
  };
  const getArcLine = (endProgress: number) =>
    Array.from({ length: ARC_SEGMENTS + 1 }, (_, index) => {
      const { x, y } = getArcPoint((index / ARC_SEGMENTS) * endProgress);
      return `${x},${y}`;
    }).join(" ");

  const isSunUp = minutes >= sunrise && minutes <= sunset;
  const daylight = Math.min(Math.max((minutes - sunrise) / (sunset - sunrise), 0), 1);
  // Convierte la hora, que avanza en horizontal, en el punto del óvalo que está justo encima
  const sunProgress = 1 - Math.acos(2 * daylight - 1) / Math.PI;
  const sun = getArcPoint(sunProgress);

  const moments = [
    { label: "Amanecer", value: sunrise, Icon: SunriseIcon, align: "items-start" },
    { label: "Más alto", value: noon, Icon: SunIcon, align: "items-center" },
    { label: "Atardecer", value: sunset, Icon: SunsetIcon, align: "items-end" },
  ];

  return (
    <div className="mt-10">
      <dl className="grid grid-cols-3">
        {moments.map(({ label, value, Icon, align }) => (
          <div key={label} className={`flex flex-col ${align}`}>
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
              {label}
            </dt>
            <dd className="font-heading text-2xl font-semibold tabular-nums">{formatMinutes(value)}</dd>
          </div>
        ))}
      </dl>

      <div aria-hidden="true">
        <div className="relative mt-4 h-44 border-b-2 border-border">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
            {moments.map(({ label, value }) => (
              <line
                key={label}
                x1={getPosition(value)}
                x2={getPosition(value)}
                y1={value === noon ? HORIZON_Y - ARC_HEIGHT : 0}
                y2={HORIZON_Y}
                className="stroke-muted-foreground/50"
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polyline
              points={getArcLine(1)}
              fill="none"
              className="stroke-muted-foreground/50"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
            <polygon points={`${getArcLine(sunProgress)} ${sun.x},${HORIZON_Y}`} fill={SUN_COLOR} fillOpacity="0.2" />
            <polyline
              points={getArcLine(sunProgress)}
              fill="none"
              stroke={SUN_COLOR}
              strokeWidth="4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {isSunUp && (
            <span
              className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-background"
              style={{ left: `${sun.x}%`, top: `${sun.y}%`, backgroundColor: SUN_COLOR }}
            />
          )}
        </div>

        <div className="relative h-8 text-sm tabular-nums text-muted-foreground">
          {hours.map((hour) =>
            hour % HOURS_PER_LABEL === 0 ? (
              <span
                key={hour}
                className={`absolute top-3 -translate-x-1/2 ${hour % 4 === 0 ? "" : "hidden sm:block"}`}
                style={{ left: `${getPosition(hour * MINUTES_PER_HOUR)}%` }}
              >
                {formatMinutes(hour * MINUTES_PER_HOUR + MINUTES_PER_DAY)}
              </span>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
