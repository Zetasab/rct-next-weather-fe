import Image from "next/image";
import { cn } from "cn";

// Decorativo: el nombre de la web va siempre al lado o en la etiqueta del enlace.
// El borde claro lo separa del nav y del footer, del mismo azul que la parte de la noche
export default function SiteIcon({ className }: { className?: string }) {
  return (
    <Image
      src="/icon.svg"
      alt=""
      width={64}
      height={64}
      unoptimized
      className={cn("shrink-0 rounded-[24%] ring-1 ring-white/30", className)}
    />
  );
}
