import { LocateFixedIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getBrowserLocation } from "@/lib/browserLocation";

export default function LocationButton({ onLocate }: { onLocate: (coordinates: string) => void }) {
  const [isLocating, setIsLocating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleClick() {
    setIsLocating(true);
    setErrorMessage("");
    try {
      onLocate(await getBrowserLocation());
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "No se ha podido obtener tu ubicación.");
    } finally {
      setIsLocating(false);
    }
  }

  return (
    <>
      <Button variant="outline" size="lg" onClick={handleClick} disabled={isLocating}>
        <LocateFixedIcon aria-hidden="true" />
        {isLocating ? "Buscando..." : "Ubicación actual"}
      </Button>
      {/* Ocupa su propia línea debajo de la fila */}
      <p role="status" className="basis-full text-right text-sm text-destructive empty:hidden">
        {errorMessage}
      </p>
    </>
  );
}
