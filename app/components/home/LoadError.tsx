import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function LoadError({ onReload }: { onReload: () => void }) {
  return (
    <Alert variant="destructive" className="mt-10 max-w-xl p-5">
      <AlertTitle className="text-base">No se ha podido cargar el tiempo</AlertTitle>
      <AlertDescription className="text-base">
        Comprueba la conexión y vuelve a cargarlo, o busca otra ciudad.
      </AlertDescription>
      <Button size="xl" onClick={onReload} className="mt-4 justify-self-start">
        Volver a cargar
      </Button>
    </Alert>
  );
}
