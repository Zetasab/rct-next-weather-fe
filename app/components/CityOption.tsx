import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDegrees } from "@/lib/format";
import type { CitySuggestion } from "@/lib/nearbyCities";
import { getConditionIconUrl } from "@/lib/weatherApi";
import { useCityWeather } from "./useCityWeather";

// Contenido de cada ciudad en la lista de los buscadores
export default function CityOption({ city }: { city: CitySuggestion }) {
  const { current, isLoading } = useCityWeather(city.query);

  return (
    <div className="flex w-full min-w-0 items-center gap-1.5">
      {/* El ancho fijo alinea los nombres aunque el tiempo no haya llegado o falle */}
      <div className="flex w-19 shrink-0 items-center gap-1.5">
        {isLoading && <Skeleton className="h-8 w-full" />}
        {current && (
          <>
            <Image
              src={getConditionIconUrl(current.condition)}
              alt=""
              width={64}
              height={64}
              unoptimized
              className="size-9 shrink-0"
            />
            <p className="font-heading text-base font-bold tabular-nums">{formatDegrees(current.temp_c)}</p>
          </>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="max-w-2/3 shrink-0 truncate">{city.name}</p>
          {current && (
            <p className="min-w-0 truncate text-xs text-muted-foreground">{current.condition.text}</p>
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {city.distance ? `${city.place}, ${city.distance}` : city.place}
        </p>
      </div>
    </div>
  );
}
