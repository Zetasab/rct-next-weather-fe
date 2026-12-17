import type { Metadata } from "next";
import MapLoader from "../components/MapLoader";

export const metadata: Metadata = {
  title: "Mapa del tiempo en todo el mundo",
};

export default function MapPage() {
  return (
    // isolate encierra los z-index de Leaflet para que no tapen los menús
    <main className="isolate h-dvh w-full">
      <h1 className="sr-only">Mapa del tiempo</h1>
      <MapLoader />
    </main>
  );
}
