import { ChevronRightIcon } from "lucide-react";
import { Fragment } from "react";
import { cn } from "cn";

export interface MapStep {
  // Qué es: "Mapa", "Continente", "País"...
  kind: string;
  name: string;
  // Sin onSelect es el paso actual y no se puede pulsar
  onSelect?: () => void;
}

interface MapBreadcrumbProps {
  steps: MapStep[];
  // Qué se puede elegir a continuación
  hint?: string;
}

function StepContent({ kind, name }: MapStep) {
  return (
    <>
      <span className="block text-[0.6875rem] leading-tight text-white/75">{kind}</span>
      <span className="block truncate leading-tight font-semibold">{name}</span>
    </>
  );
}

// Asoma por debajo del nav, que lo tapa por arriba: por eso empieza más alto y lleva tanto margen interior
export default function MapBreadcrumb({ steps, hint }: MapBreadcrumbProps) {
  // En móvil no cabe la ayuda junto a los nombres
  const hintClass = cn("shrink-0 text-white/75", steps.length > 1 && "max-sm:hidden");
  // Ni los cuatro pasos a la vez: con una ciudad abierta se quita "Mundo"
  const isFirstHidden = steps.length > 3;

  return (
    <nav
      aria-label="Lugar del mapa"
      className="absolute top-11 left-1/2 z-[1000] w-max max-w-[calc(100vw-4rem)] -translate-x-1/2 rounded-b-3xl bg-(--nav) px-2 pt-9 sm:px-4 pb-2 text-sm text-white shadow-lg"
    >
      <ol className="flex items-center sm:gap-1">
        {steps.map((step, index) => (
          <Fragment key={step.kind}>
            {index > 0 && (
              <ChevronRightIcon
                aria-hidden="true"
                className={cn("size-4 shrink-0 text-white/60", isFirstHidden && index === 1 && "max-sm:hidden")}
              />
            )}
            <li className={index === 0 ? cn("shrink-0", isFirstHidden && "max-sm:hidden") : "min-w-0"}>
              {step.onSelect ? (
                <button
                  type="button"
                  onClick={step.onSelect}
                  className="block max-w-full rounded-lg px-2 py-1 text-left outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white"
                >
                  <StepContent {...step} />
                </button>
              ) : (
                <span aria-current="location" className="block px-2 py-1">
                  <StepContent {...step} />
                </span>
              )}
            </li>
          </Fragment>
        ))}
        {hint && (
          <>
            <ChevronRightIcon aria-hidden="true" className={cn("size-4", hintClass)} />
            <li aria-live="polite" className={cn("px-2", hintClass)}>
              {hint}
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}
