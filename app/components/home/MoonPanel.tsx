import { formatTime } from "@/lib/format";
import { isWaningPhase, MOON_PHASES } from "@/lib/moon";
import type { Astro } from "@/lib/weatherApi";

const RADIUS = 48;

// Parte iluminada: medio círculo por fuera y, por dentro, una elipse que se estrecha hacia los cuartos
function getLitPath(illumination: number): string {
  const innerRadius = RADIUS * Math.abs(1 - 2 * illumination);
  const innerSweep = illumination > 0.5 ? 1 : 0;
  return `M0,${-RADIUS} A${RADIUS},${RADIUS} 0 0 1 0,${RADIUS} A${innerRadius},${RADIUS} 0 0 ${innerSweep} 0,${-RADIUS}Z`;
}

interface MoonPanelProps {
  astro: Astro;
  latitude: number;
}

export default function MoonPanel({ astro, latitude }: MoonPanelProps) {
  // Desde el hemisferio sur la luna se ve al revés
  const isLitOnLeft = isWaningPhase(astro.moon_phase) !== latitude < 0;
  const moonrise = /[AP]M$/.test(astro.moonrise) ? `Sale a las ${formatTime(astro.moonrise)}.` : "Hoy no sale.";

  return (
    <div className="flex items-center justify-between gap-6 rounded-3xl bg-[#1b2f57] p-7 text-white sm:p-9 lg:flex-col lg:items-start">
      <svg viewBox="-50 -50 100 100" className="order-last size-24 shrink-0 sm:size-32 lg:order-first" aria-hidden="true">
        <circle r={RADIUS} fill="#2c4678" />
        <path d={getLitPath(astro.moon_illumination / 100)} fill="#f6ead0" transform={isLitOnLeft ? "scale(-1 1)" : undefined} />
      </svg>
      <div>
        <h3 className="font-heading text-2xl font-semibold">{MOON_PHASES[astro.moon_phase] ?? astro.moon_phase}</h3>
        <p className="mt-1 text-white/80">
          Iluminada al {astro.moon_illumination}&nbsp;%. {moonrise}
        </p>
      </div>
    </div>
  );
}
