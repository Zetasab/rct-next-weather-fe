import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDegrees } from "@/lib/format";
import type { CitySuggestion } from "@/lib/nearbyCities";
import { saveRecentCity } from "@/lib/recentCities";
import { getConditionIconUrl } from "@/lib/weatherApi";
import { useCityWeather } from "../useCityWeather";
import { getCityUrl } from "../useShowCity";

export default function CityCard({ city }: { city: CitySuggestion }) {
  const { query, name, place, distance } = city;
  const { current, isLoading } = useCityWeather(query);

  return (
    <Link
      href={getCityUrl("/city", city)}
      onClick={() => saveRecentCity(city)}
      className="flex h-full min-h-40 flex-col justify-between gap-5 rounded-3xl border border-transparent bg-card p-6 transition-colors outline-none hover:border-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <div>
        <h3 className="font-heading text-2xl font-semibold text-balance wrap-break-word">{name}</h3>
        <p className="mt-1 text-muted-foreground">{distance ? `${place}, ${distance}` : place}</p>
      </div>
      {isLoading && <Skeleton className="h-14 w-40" />}
      {/* Si el tiempo falla, la tarjeta sigue sirviendo para abrir la ciudad */}
      {current && (
        <div className="flex items-center gap-2">
          <Image
            src={getConditionIconUrl(current.condition)}
            alt=""
            width={64}
            height={64}
            unoptimized
            className="-ml-2 size-14 shrink-0"
          />
          <p className="font-heading text-3xl font-bold tabular-nums">{formatDegrees(current.temp_c)}</p>
          <p className="ml-1 min-w-0 text-sm text-muted-foreground">{current.condition.text}</p>
        </div>
      )}
    </Link>
  );
}
