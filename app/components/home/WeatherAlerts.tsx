import { summarizeAlerts } from "@/lib/alerts";
import type { ForecastResponse } from "@/lib/weatherApi";
import AlertCard from "../AlertCard";
import MeteoalarmNote from "../MeteoalarmNote";

interface WeatherAlertsProps {
  description: string;
  forecasts: ForecastResponse[];
  maxPerPlace: number;
  isComplete: boolean;
}

export default function WeatherAlerts({ description, forecasts, maxPerPlace, isComplete }: WeatherAlertsProps) {
  const alerts = summarizeAlerts(forecasts, maxPerPlace);

  return (
    <section aria-labelledby="alerts-title" className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8">
      <h2 id="alerts-title" className="font-heading text-3xl font-semibold sm:text-4xl">
        Avisos meteorológicos
      </h2>
      <p className="mt-2 max-w-prose text-muted-foreground">
        {description}
      </p>

      {alerts.length === 0 && (
        <p className="mt-6 rounded-3xl bg-card p-7 text-lg">
          {/* No se puede decir que no hay avisos si falta alguna ciudad por responder */}
          {isComplete ? "Ahora mismo no hay ningún aviso." : "Todavía no se han podido comprobar todos los avisos."}
        </p>
      )}
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {alerts.map((alert) => (
          <li key={alert.id}>
            <AlertCard alert={alert} />
          </li>
        ))}
      </ul>

      <MeteoalarmNote />
    </section>
  );
}
