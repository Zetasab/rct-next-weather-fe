"use client";

import dynamic from "next/dynamic";

// Leaflet usa window al importarse, así que no se puede renderizar en el servidor
const WorldMap = dynamic(() => import("./WorldMap"), {
  ssr: false,
  loading: () => <p className="p-6">Cargando mapa...</p>,
});

export default function MapLoader() {
  return <WorldMap />;
}
