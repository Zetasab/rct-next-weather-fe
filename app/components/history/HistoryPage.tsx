"use client";

import { MapPinIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { parseApiDate, toApiDate } from "@/lib/format";
import { FIRST_HISTORY_DATE, getLastHistoryDate, isHistoryDate } from "@/lib/history";
import { CURRENT_LOCATION_QUERY, getTimezone } from "@/lib/weatherApi";
import CitySearch from "../home/CitySearch";
import SiteFooter from "../SiteFooter";
import { useRequest } from "../useRequest";
import { CITY_PARAM, DATE_PARAM, getCityUrl, NAME_PARAM, useShowCity } from "../useShowCity";

export default function HistoryPage() {
  const router = useRouter();
  const showCity = useShowCity();
  const searchParams = useSearchParams();
  const query = searchParams.get(CITY_PARAM)?.trim() || CURRENT_LOCATION_QUERY;
  const name = searchParams.get(NAME_PARAM) ?? undefined;
  const dateParam = searchParams.get(DATE_PARAM);
  const date = dateParam && isHistoryDate(dateParam) ? dateParam : undefined;

  // Es la llamada más pequeña que devuelve el nombre del lugar
  const loadPlace = useCallback(() => getTimezone(query), [query]);
  const { data: place, error } = useRequest(loadPlace);

  const firstDay = parseApiDate(FIRST_HISTORY_DATE);
  const lastDay = parseApiDate(getLastHistoryDate());
  const selectedDay = date ? parseApiDate(date) : undefined;

  return (
    <>
      <main className="flex-1 pt-28">
        <div className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-8 px-5 pb-20 sm:px-8 lg:grid-cols-[1fr_1.7fr]">
          <div>
            <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-5xl">Historial</h1>
            <p className="mt-3 text-lg">Elige un día y verás qué tiempo hizo. Hay datos desde enero de 2010.</p>
            <p className="mt-8 flex items-center gap-2 font-heading text-2xl font-semibold" aria-live="polite">
              <MapPinIcon aria-hidden="true" className="size-6 shrink-0 text-primary" />
              {error === null ? (name ?? place?.location.name ?? "Cargando...") : "No se ha podido cargar el lugar"}
            </p>
            <div className="mt-5">
              <CitySearch
                id="history-city-search"
                label="Cambiar de ciudad"
                onSelect={(city) => router.replace(getCityUrl("/history", city, date), { scroll: false })}
              />
            </div>
          </div>

          <Calendar
            // La key lleva el calendario al mes de la fecha con la que se abre
            key={date}
            mode="single"
            locale={es}
            captionLayout="dropdown"
            reverseYears
            startMonth={firstDay}
            endMonth={lastDay}
            defaultMonth={selectedDay ?? lastDay}
            selected={selectedDay}
            disabled={{ before: firstDay, after: lastDay }}
            onDayClick={(day, { disabled }) => {
              if (!disabled) showCity(query, { date: toApiDate(day), name });
            }}
            formatters={{ formatMonthDropdown: (month) => month.toLocaleString("es-ES", { month: "long" }) }}
            className="w-full self-start rounded-3xl bg-card p-4 tabular-nums [--cell-radius:var(--radius-xl)] [--cell-size:--spacing(9)] max-[22rem]:p-2 sm:p-7 sm:[--cell-size:--spacing(10)] [&_.rdp-caption\_label]:px-2 [&_.rdp-caption\_label]:font-heading [&_.rdp-caption\_label]:text-xl [&_.rdp-caption\_label]:font-semibold [&_.rdp-month\_caption]:first-letter:uppercase [&_td]:aspect-auto [&_td_button]:aspect-auto [&_td_button]:h-11 [&_td_button]:text-base sm:[&_td_button]:h-14 sm:[&_td_button]:text-lg [&_td_button:hover]:bg-primary [&_td_button:hover]:text-primary-foreground [&_th]:text-sm"
          />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
