import { DropletsIcon, GaugeIcon, WindIcon, type LucideIcon } from "lucide-react";
import type { WeatherReading } from "@/lib/dayTimeline";
import { formatDegrees } from "@/lib/format";
import type { Astro } from "@/lib/weatherApi";
import SunArc from "./SunArc";

interface Detail {
  label: string;
  value: string;
  Icon?: LucideIcon;
}

interface CurrentDetailsProps {
  title: string;
  reading: WeatherReading;
  astro: Astro;
  minutes: number;
}

export default function CurrentDetails({ title, reading, astro, minutes }: CurrentDetailsProps) {
  const details: Detail[] = [
    { label: "Sensación", value: formatDegrees(reading.feelslike_c) },
    { label: "Viento", value: `${Math.round(reading.wind_kph)} km/h`, Icon: WindIcon },
    { label: "Humedad", value: `${reading.humidity} %`, Icon: DropletsIcon },
    { label: "Índice UV", value: String(Math.round(reading.uv)) },
    { label: "Visibilidad", value: `${Math.round(reading.vis_km)} km` },
    { label: "Presión", value: `${Math.round(reading.pressure_mb)} hPa`, Icon: GaugeIcon },
  ];

  return (
    <section aria-labelledby="details-title">
      <h2 id="details-title" className="font-heading text-2xl font-semibold tabular-nums">
        {title}
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-x-8 sm:grid-cols-3">
        {details.map(({ label, value, Icon }) => (
          <div key={label} className="border-b border-border py-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              {Icon && <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />}
              {label}
            </dt>
            <dd className="font-heading text-2xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <SunArc astro={astro} minutes={minutes} />
    </section>
  );
}
