import { useRef } from "react";
import type { CitySuggestion } from "@/lib/nearbyCities";
import { SITE_NAME } from "@/lib/site";
import { cn } from "cn";
import CityCombobox from "../CityCombobox";
import SiteIcon from "../SiteIcon";
import styles from "./HomeHero.module.css";
import { useParallax } from "./useParallax";

// x e y en porcentaje del cielo, r en píxeles. Son fijas para que el servidor y el navegador pinten lo mismo
// Más abajo de aquí, en móvil, las estrellas caerían sobre el título
const TITLE_TOP_PERCENT = 32;
const STARS = [
  { x: 4, y: 22, r: 1.2 }, { x: 9, y: 44, r: 1.8 }, { x: 13, y: 12, r: 1 }, { x: 17, y: 63, r: 1.1 },
  { x: 21, y: 31, r: 1.5 }, { x: 26, y: 8, r: 1.2 }, { x: 34, y: 20, r: 1.7 },
  { x: 40, y: 10, r: 1 }, { x: 46, y: 26, r: 1.2 }, { x: 53, y: 9, r: 1.5 }, { x: 58, y: 24, r: 1 },
  { x: 64, y: 13, r: 1.8 }, { x: 72, y: 28, r: 1.2 }, { x: 77, y: 60, r: 1.6 },
  { x: 81, y: 10, r: 1 }, { x: 88, y: 56, r: 1.2 }, { x: 93, y: 16, r: 1.6 }, { x: 96, y: 40, r: 1 },
];

function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 80" className={className}>
      <path
        d="M34 76a24 24 0 0 1-3-47.8A38 38 0 0 1 101 20a30 30 0 0 1 49 17 20 20 0 0 1 16 39z"
        fill="currentColor"
      />
    </svg>
  );
}

// El mismo dibujo que el icono, en grande: de la noche, arriba, al sol que sale por el horizonte
function Sky() {
  return (
    <div aria-hidden="true" className={styles.sky}>
      <svg className={styles.stars}>
        {STARS.map(({ x, y, r }, index) => (
          <circle
            key={`${x}-${y}`}
            cx={`${x}%`}
            cy={`${y}%`}
            r={r}
            className={cn(y > TITLE_TOP_PERCENT && "max-md:hidden", index % 2 === 0 && styles.twinkling)}
            // Cada una a su ritmo, para que no se apaguen todas a la vez
            style={{ animationDuration: `${8 + (index % 5) * 1.5}s`, animationDelay: `${index * -1.7}s` }}
          />
        ))}
      </svg>
      <svg viewBox="0 0 64 64" className={styles.moon}>
        <path d="M36 6a26 26 0 1 0 22 35A23 23 0 0 1 36 6z" fill="currentColor" />
      </svg>
      <div className={styles.sun} />
      <Cloud className={`${styles.cloud} ${styles.cloudLeft}`} />
      <Cloud className={`${styles.cloud} ${styles.cloudRight}`} />
      <Cloud className={`${styles.cloud} ${styles.cloudSmall}`} />
      <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className={styles.hills}>
        <path d="M0 110C220 30 430 40 660 104s470 70 780-34v170H0z" className={styles.hillFar} />
        <path d="M0 168c260-66 520-50 760-8s460 24 680-50v130H0z" className={styles.hillNear} />
        {/* Del color de la página, para que la cabecera no acabe en un corte recto */}
        <path d="M0 214c300-34 560-18 800 2s440 8 640-22v46H0z" className={styles.ground} />
      </svg>
    </div>
  );
}

export default function HomeHero({ onSelect }: { onSelect: (city: CitySuggestion) => void }) {
  const heroRef = useRef<HTMLElement>(null);
  useParallax(heroRef);

  return (
    <section ref={heroRef} aria-labelledby="site-title" className={styles.hero}>
      <Sky />
      <div className={styles.content}>
        <h1
          id="site-title"
          className="flex items-center justify-center gap-3 font-heading text-[clamp(3rem,16vw,3.75rem)] leading-none font-bold tracking-tight sm:gap-5 sm:text-8xl"
        >
          <SiteIcon className="size-[0.92em]" />
          {SITE_NAME}
        </h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-balance sm:text-2xl">
          El tiempo de hoy y de los próximos días, en tu ciudad y en cualquier otra.
        </p>
        <CityCombobox
          id="city-search"
          aria-label="Buscar ciudad"
          hasSearchMore
          onSelect={onSelect}
          className="mt-8 h-14 w-full rounded-2xl border-transparent bg-card text-left text-foreground shadow-[0_18px_40px_-16px_rgb(10_24_46/0.6)] dark:bg-card [&_input]:h-full [&_input]:px-5 [&_input]:text-lg md:[&_input]:text-lg"
        />
      </div>
    </section>
  );
}
