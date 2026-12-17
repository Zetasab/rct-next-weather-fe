import {
  CloudFogIcon,
  CloudLightningIcon,
  CloudRainIcon,
  FlameIcon,
  MountainSnowIcon,
  SnowflakeIcon,
  ThermometerSnowflakeIcon,
  ThermometerSunIcon,
  TriangleAlertIcon,
  WavesIcon,
  WindIcon,
  type LucideIcon,
} from "lucide-react";
import type { AlertKind, AlertSummary } from "@/lib/alerts";

const ICONS: Record<AlertKind, LucideIcon> = {
  snow: SnowflakeIcon,
  storm: CloudLightningIcon,
  rain: CloudRainIcon,
  wind: WindIcon,
  fog: CloudFogIcon,
  cold: ThermometerSnowflakeIcon,
  heat: ThermometerSunIcon,
  coast: WavesIcon,
  avalanche: MountainSnowIcon,
  fire: FlameIcon,
  other: TriangleAlertIcon,
};

const SEVERITIES: Record<string, { label: string; className: string }> = {
  Extreme: { label: "Extremo", className: "bg-[#b3261e] text-white" },
  Severe: { label: "Grave", className: "bg-[#e8743b] text-[#12263a]" },
  Moderate: { label: "Moderado", className: "bg-[#f7b541] text-[#12263a]" },
  Minor: { label: "Leve", className: "bg-[#a9cf8f] text-[#12263a]" },
};
const UNKNOWN_SEVERITY = { label: "Sin nivel", className: "bg-muted text-foreground" };

interface AlertCardProps {
  alert: AlertSummary;
  hasDetails?: boolean;
}

export default function AlertCard({ alert, hasDetails = false }: AlertCardProps) {
  const { kind, title, severity, area, periodText, description, instruction } = alert;
  const Icon = ICONS[kind];
  const { label, className } = SEVERITIES[severity] ?? UNKNOWN_SEVERITY;

  return (
    <article className="flex h-full overflow-hidden rounded-3xl bg-card">
      <div className={`flex w-24 shrink-0 flex-col items-center justify-center gap-1.5 px-2 sm:w-28 ${className}`}>
        <Icon aria-hidden="true" className="size-9" />
        <span className="text-sm font-semibold">{label}</span>
      </div>
      <div className="min-w-0 p-5 wrap-anywhere sm:p-6">
        <h3 className="font-heading text-xl font-semibold">{title}</h3>
        <p className={`mt-1 ${hasDetails ? "" : "line-clamp-2"}`}>{area}</p>
        <p className="mt-1 text-sm text-muted-foreground">{periodText}</p>
        {hasDetails && description && <p className="mt-4 max-w-prose whitespace-pre-line">{description}</p>}
        {hasDetails && instruction && (
          <>
            <h4 className="mt-4 font-semibold">Qué hacer</h4>
            <p className="mt-1 max-w-prose whitespace-pre-line">{instruction}</p>
          </>
        )}
      </div>
    </article>
  );
}
