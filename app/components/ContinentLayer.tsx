import { divIcon, latLngBounds, type Path, type PolylineOptions } from "leaflet";
import { GeoJSON, Marker } from "react-leaflet";
import { CONTINENT_BOUNDS } from "@/lib/continentBounds";
import type { ContinentCollection, ContinentFeature, ContinentId } from "@/lib/mapData";

interface ContinentLayerProps {
  continents: ContinentCollection;
  selectedId?: ContinentId;
  onSelect: (continent: ContinentFeature) => void;
}

const COLORS: Record<ContinentId, string> = {
  europe: "#1d4ed8",
  africa: "#d97706",
  asia: "#be185d",
  "north-america": "#15803d",
  "south-america": "#7c3aed",
  oceania: "#0e7490",
};
const WORLD_OPACITY = 0.4;
// Con un continente elegido, los demás siguen ahí para poder cambiar, pero más apagados
const OTHER_OPACITY = 0.12;
const HOVER_OPACITY = 0.6;

function createNameIcon(name: string) {
  const label = document.createElement("div");
  label.className = "continent-label";
  label.textContent = name;
  return divIcon({ html: label, className: "city-marker", iconSize: [0, 0] });
}

// Leaflet solo lee los datos al crear la capa: al cambiar selectedId hay que darle otra key
export default function ContinentLayer({ continents, selectedId, onSelect }: ContinentLayerProps) {
  const fillOpacity = selectedId ? OTHER_OPACITY : WORLD_OPACITY;
  const getStyle = (id: ContinentId): PolylineOptions => ({
    // Sin borde, porque cada continente está hecho de países y se verían todas las fronteras
    stroke: false,
    fillColor: COLORS[id],
    fillOpacity,
    // Leaflet simplifica cada país por su cuenta y quedarían rendijas entre ellos
    smoothFactor: 0,
  });

  return (
    <>
      <GeoJSON
        data={continents}
        filter={(feature) => feature.properties.id !== selectedId}
        style={(feature) => getStyle(feature?.properties.id)}
        onEachFeature={(feature: ContinentFeature, layer) => {
          const path = layer as Path;
          // smoothFactor no se puede cambiar con style: se lee de las opciones al dibujar
          path.options = { ...path.options, ...getStyle(feature.properties.id) };
          if (selectedId) path.bindTooltip(feature.properties.name, { sticky: true });
          path.on({
            click: () => onSelect(feature),
            mouseover: () => path.setStyle({ fillOpacity: HOVER_OPACITY }),
            mouseout: () => path.setStyle({ fillOpacity }),
          });
        }}
      />
      {!selectedId &&
        continents.features.map((feature) => (
          <Marker
            key={feature.properties.id}
            position={latLngBounds(CONTINENT_BOUNDS[feature.properties.id]).getCenter()}
            icon={createNameIcon(feature.properties.name)}
            title={feature.properties.name}
            eventHandlers={{ click: () => onSelect(feature) }}
          />
        ))}
    </>
  );
}
