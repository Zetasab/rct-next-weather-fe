import { useRef, useState } from "react";
import { getBrowserLocation } from "@/lib/browserLocation";
import { getNearbyCities, type CitySuggestion } from "@/lib/nearbyCities";

type NearbyState =
  | { status: "idle" | "loading" }
  | { status: "done"; cities: CitySuggestion[] }
  | { status: "error"; message: string };

interface NearbyCities {
  nearby: NearbyState;
  locate: () => Promise<void>;
  reset: () => void;
}

export function useNearbyCities(): NearbyCities {
  const [nearby, setNearby] = useState<NearbyState>({ status: "idle" });
  // Si la persona escribe mientras se busca su ubicación, la respuesta ya no interesa
  const latestRequest = useRef(0);

  async function locate() {
    const request = ++latestRequest.current;
    const update = (state: NearbyState) => {
      if (request === latestRequest.current) setNearby(state);
    };

    update({ status: "loading" });
    let coordinates: string;
    try {
      coordinates = await getBrowserLocation();
    } catch (error) {
      update({
        status: "error",
        message: error instanceof Error ? error.message : "No se ha podido obtener tu ubicación.",
      });
      return;
    }
    try {
      update({ status: "done", cities: await getNearbyCities(coordinates) });
    } catch {
      update({ status: "error", message: "Comprueba la conexión y vuelve a intentarlo." });
    }
  }

  function reset() {
    latestRequest.current++;
    setNearby({ status: "idle" });
  }

  return { nearby, locate, reset };
}
