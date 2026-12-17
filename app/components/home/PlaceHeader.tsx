import { MapPinIcon } from "lucide-react";
import Image from "next/image";
import { getConditionIconUrl, type Condition } from "@/lib/weatherApi";

interface PlaceHeaderProps {
  heading?: "h1" | "h2";
  name: string;
  condition: Condition;
  temperature: string;
}

export default function PlaceHeader({ heading: Heading = "h1", name, condition, temperature }: PlaceHeaderProps) {
  return (
    <div className="mt-4 flex items-center gap-4 sm:gap-6">
      <Heading className="flex min-w-0 items-center gap-2 font-heading text-3xl font-bold leading-tight tracking-tight sm:gap-3 sm:text-5xl">
        <MapPinIcon aria-hidden="true" className="size-[0.8em] shrink-0 text-primary" />
        <span className="min-w-0 text-balance wrap-break-word">{name}</span>
      </Heading>
      <p className="flex shrink-0 items-center gap-1 font-heading text-2xl font-bold tabular-nums sm:gap-2 sm:text-4xl">
        <Image
          src={getConditionIconUrl(condition)}
          alt=""
          width={64}
          height={64}
          unoptimized
          className="size-14 sm:size-20"
        />
        {temperature}
      </p>
    </div>
  );
}
