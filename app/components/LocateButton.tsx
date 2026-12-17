import { LocateFixedIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputGroupAddon } from "@/components/ui/input-group";
import { cn } from "cn";

// Va dentro de un InputGroup y solo se ve con el buscador activo
export default function LocateButton({ className, onClick }: { className?: string; onClick: () => void }) {
  return (
    <InputGroupAddon
      align="inline-end"
      className={cn("invisible pr-2 group-focus-within/input-group:visible", className)}
    >
      <Button
        variant="link"
        // Safari no da el foco a los botones: sin esto, el enlace se escondería antes de recibir el clic
        onMouseDown={(event) => event.preventDefault()}
        onClick={onClick}
        className="text-[length:inherit]"
      >
        <LocateFixedIcon aria-hidden="true" />
        Ubicación actual
      </Button>
    </InputGroupAddon>
  );
}
