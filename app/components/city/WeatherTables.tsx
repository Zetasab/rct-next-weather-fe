import { ArrowDownToLineIcon, ArrowUpIcon, ArrowUpToLineIcon, SunriseIcon, SunsetIcon } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLocalMinutes, MINUTES_PER_HOUR } from "@/lib/dayTimeline";
import { formatDegrees, formatHour, formatPercent, formatTime } from "@/lib/format";
import { MOON_PHASES } from "@/lib/moon";
import { getConditionIconUrl, type ForecastDay, type ForecastResponse, type HourForecast } from "@/lib/weatherApi";
import {
  formatDistance,
  formatMoonTime,
  formatNumber,
  formatPressure,
  formatRain,
  formatSnow,
  formatSpeed,
  getCurrentRows,
  getDayLabel,
  getWindiestHour,
  isWeekend,
  type DayLabel,
} from "@/lib/weatherTables";
import ForecastTable, { type ForecastRow } from "./ForecastTable";

const DAY_HOURS = [8, 14, 20];
const HOURS_SHOWN = 48;

export interface LabelledDay extends ForecastDay {
  label: DayLabel;
}

function ConditionCell({ hour }: { hour: HourForecast }) {
  return (
    <div className="flex flex-col items-center">
      <Image
        src={getConditionIconUrl(hour.condition)}
        alt={hour.condition.text}
        title={hour.condition.text}
        width={64}
        height={64}
        unoptimized
        className="size-12"
      />
      {formatDegrees(hour.temp_c)}
    </div>
  );
}

function WindCell({ speed, degree }: { speed: number; degree: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {/* La API dice de dónde viene el viento y la flecha señala hacia dónde va */}
      <ArrowUpIcon aria-hidden="true" className="size-5" style={{ rotate: `${(degree + 180) % 360}deg` }} />
      {formatSpeed(speed)}
    </div>
  );
}

type Metric<T> = [id: string, label: ReactNode, getCell: (item: T) => ReactNode];

const RAIN_CHANCE_METRIC: Metric<HourForecast> = [
  "rain-chance",
  "Prob. de lluvia",
  ({ chance_of_rain }) => formatPercent(chance_of_rain),
];

function buildRows<T>(items: T[], metrics: Metric<T>[]): ForecastRow[] {
  return metrics.map(([id, label, getCell]) => ({ id, label, cells: items.map(getCell) }));
}

function DaysTable({ label, days, currentHour }: { label: string; days: LabelledDay[]; currentHour: number }) {
  return (
    <ForecastTable
      label={label}
      columns={days.map(({ date, label: dayLabel, day }) => ({
        id: date,
        header: (
          <div className="flex flex-col items-center">
            <span className="font-heading text-lg font-semibold">{dayLabel.name}</span>
            <span className="text-sm font-normal text-muted-foreground">{dayLabel.date}</span>
            <span className="mt-1 flex items-center gap-1.5">
              <ArrowUpToLineIcon role="img" aria-label="Máxima" className="size-4" />
              {formatDegrees(day.maxtemp_c)}
            </span>
            <span className="flex items-center gap-1.5">
              <ArrowDownToLineIcon role="img" aria-label="Mínima" className="size-4" />
              {formatDegrees(day.mintemp_c)}
            </span>
          </div>
        ),
      }))}
      rows={buildRows(days, [
        ...DAY_HOURS.map((hour): Metric<LabelledDay> => [
          `hour-${hour}`,
          formatHour(hour),
          // Las horas de hoy que ya han pasado se quedan vacías
          (day) => (day.label.name === "Hoy" && hour < currentHour ? null : <ConditionCell hour={day.hour[hour]} />),
        ]),
        ["rain-chance", "Prob. de lluvia", ({ day }) => formatPercent(day.daily_chance_of_rain)],
        ["rain", "Lluvia", ({ day }) => formatRain(day.totalprecip_mm)],
        ["snow", "Nieve", ({ day }) => formatSnow(day.totalsnow_cm)],
        [
          "wind",
          "Viento",
          (day) => <WindCell speed={day.day.maxwind_kph} degree={getWindiestHour(day).wind_degree} />,
        ],
        ["humidity", "Humedad", ({ day }) => formatPercent(day.avghumidity)],
        ["visibility", "Visibilidad", ({ day }) => formatDistance(day.avgvis_km)],
        ["uv", "Índice UV", ({ day }) => formatNumber(day.uv)],
        [
          "sunrise",
          <SunriseIcon key="icon" role="img" aria-label="Amanecer" className="mx-auto size-7" />,
          ({ astro }) => formatTime(astro.sunrise),
        ],
        [
          "sunset",
          <SunsetIcon key="icon" role="img" aria-label="Atardecer" className="mx-auto size-7" />,
          ({ astro }) => formatTime(astro.sunset),
        ],
        ["moonrise", "Sale la luna", ({ astro }) => formatMoonTime(astro.moonrise)],
        ["moonset", "Se pone la luna", ({ astro }) => formatMoonTime(astro.moonset)],
        [
          "moon",
          "Luna",
          ({ astro }) => (
            <>
              {formatPercent(astro.moon_illumination)}
              <span className="mx-auto block w-20 text-sm whitespace-normal text-muted-foreground">
                {MOON_PHASES[astro.moon_phase] ?? astro.moon_phase}
              </span>
            </>
          ),
        ],
      ])}
    />
  );
}

interface HoursTableProps {
  label: string;
  days: LabelledDay[];
  currentHour: number;
  hasRainChance?: boolean;
}

export function HoursTable({ label, days, currentHour, hasRainChance = true }: HoursTableProps) {
  const hours = days
    .flatMap((day) => day.hour.map((hour) => ({ ...hour, dayLabel: day.label })))
    .slice(currentHour, currentHour + HOURS_SHOWN);

  return (
    <ForecastTable
      label={label}
      columns={hours.map(({ time, dayLabel }) => ({
        id: time,
        header: (
          <div className="flex flex-col items-center">
            <span className="font-heading text-lg font-semibold">{time.split(" ")[1]}</span>
            <span className="text-sm font-normal text-muted-foreground">
              {["Hoy", "Mañana"].includes(dayLabel.name) ? dayLabel.name : dayLabel.date}
            </span>
          </div>
        ),
      }))}
      rows={buildRows(hours, [
        ["condition", "Tiempo", (hour) => <ConditionCell hour={hour} />],
        ["feels-like", "Sensación", ({ feelslike_c }) => formatDegrees(feelslike_c)],
        ...(hasRainChance ? [RAIN_CHANCE_METRIC] : []),
        ["rain", "Lluvia", ({ precip_mm }) => formatRain(precip_mm)],
        ["snow", "Nieve", ({ snow_cm }) => formatSnow(snow_cm)],
        ["wind", "Viento", ({ wind_kph, wind_degree }) => <WindCell speed={wind_kph} degree={wind_degree} />],
        ["gust", "Rachas", ({ gust_kph }) => formatSpeed(gust_kph)],
        ["humidity", "Humedad", ({ humidity }) => formatPercent(humidity)],
        ["cloud", "Nubes", ({ cloud }) => formatPercent(cloud)],
        ["uv", "Índice UV", ({ uv }) => formatNumber(uv)],
        ["pressure", "Presión", ({ pressure_mb }) => formatPressure(pressure_mb)],
        ["visibility", "Visibilidad", ({ vis_km }) => formatDistance(vis_km)],
        ["dew-point", "Punto de rocío", ({ dewpoint_c }) => formatDegrees(dewpoint_c)],
      ])}
    />
  );
}

export function ValuesTable({ label, rows }: { label: string; rows: string[][] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card py-2">
      <Table aria-label={label} className="text-base tabular-nums">
        <TableBody>
          {rows.map(([name, value]) => (
            <TableRow key={name} className="hover:bg-transparent">
              <TableHead scope="row" className="w-1/2 px-5 whitespace-normal">
                {name}
              </TableHead>
              <TableCell className="px-5 py-2.5 whitespace-normal">{value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

interface DataTab {
  id: string;
  name: string;
  table: ReactNode;
}

export function DataTabs({ tabs }: { tabs: DataTab[] }) {
  return (
    <section aria-label="Tabla de datos" className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8">
      <Tabs defaultValue={tabs[0].id} className="gap-4">
        <div className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <TabsList className="gap-2 bg-transparent p-0 group-data-horizontal/tabs:h-10">
            {tabs.map(({ id, name }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="h-full rounded-lg border-border bg-card px-4 text-base text-foreground hover:bg-muted data-active:border-primary data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none! data-active:hover:bg-primary/80 dark:border-input dark:bg-input/30 dark:text-foreground dark:hover:bg-input/50 dark:data-active:border-primary dark:data-active:bg-primary dark:data-active:text-primary-foreground dark:data-active:hover:bg-primary/80"
              >
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {tabs.map(({ id, table }) => (
          <TabsContent key={id} value={id}>
            {table}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}

export default function WeatherTables({ report }: { report: ForecastResponse }) {
  const { location, forecast } = report;
  const currentHour = Math.floor(getLocalMinutes(location) / MINUTES_PER_HOUR);
  const days = forecast.forecastday.map((day, index) => ({ ...day, label: getDayLabel(day.date, index) }));
  const weekendDays = days.filter(({ date }) => isWeekend(date));
  const getLabel = (name: string) => `${name}, ${location.name}`;

  const tabs: DataTab[] = [
    { id: "days", name: "Días", table: <DaysTable label={getLabel("Días")} days={days} currentHour={currentHour} /> },
    { id: "hours", name: "Horas", table: <HoursTable label={getLabel("Horas")} days={days} currentHour={currentHour} /> },
    // Con un pronóstico de 3 días puede no haber ninguno
    ...(weekendDays.length > 0
      ? [
          {
            id: "weekend",
            name: "Fin de semana",
            table: <DaysTable label={getLabel("Fin de semana")} days={weekendDays} currentHour={currentHour} />,
          },
        ]
      : []),
    { id: "now", name: "Ahora", table: <ValuesTable label={getLabel("Ahora")} rows={getCurrentRows(report)} /> },
  ];

  return <DataTabs tabs={tabs} />;
}
