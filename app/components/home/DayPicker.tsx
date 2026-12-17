import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { formatDegrees } from "@/lib/format";
import { getConditionIconUrl, type ForecastDay } from "@/lib/weatherApi";
import { getDayName, getShortDayName } from "@/lib/weatherTables";
import { useHorizontalScroll } from "../useHorizontalScroll";

interface DayPickerProps {
  days: ForecastDay[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function DayPicker({ days, selectedIndex, onSelect }: DayPickerProps) {
  const { containerRef, canScroll, scroll } = useHorizontalScroll<HTMLDivElement>();
  const hasArrows = canScroll.left || canScroll.right;

  return (
    <div role="group" aria-label="Día del gráfico" className="flex min-w-0 items-center gap-1 md:flex-1 md:justify-end">
      {hasArrows && (
        <Button
          variant="outline"
          aria-label="Ver días anteriores"
          disabled={!canScroll.left}
          onClick={() => scroll(-1)}
          className="h-16 w-8 p-0"
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>
      )}
      <div ref={containerRef} className="flex min-w-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none]">
        {days.map(({ date, day }, index) => {
          const isSelected = index === selectedIndex;
          const minimum = formatDegrees(day.mintemp_c);
          const maximum = formatDegrees(day.maxtemp_c);
          return (
            <Button
              key={date}
              variant={isSelected ? "default" : "outline"}
              aria-pressed={isSelected}
              aria-label={`${getDayName(date, index)}: ${day.condition.text}, de ${minimum} a ${maximum}`}
              onClick={() => onSelect(index)}
              className="h-auto w-21 flex-col gap-0 px-2 py-2 tabular-nums"
            >
              <span className="font-semibold">{getShortDayName(date, index)}</span>
              <Image src={getConditionIconUrl(day.condition)} alt="" width={64} height={64} unoptimized className="size-11" />
              <span>
                {minimum} / {maximum}
              </span>
            </Button>
          );
        })}
      </div>
      {hasArrows && (
        <Button
          variant="outline"
          aria-label="Ver días siguientes"
          disabled={!canScroll.right}
          onClick={() => scroll(1)}
          className="h-16 w-8 p-0"
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
