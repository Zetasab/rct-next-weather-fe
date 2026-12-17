import type { PathOptions } from "leaflet";
import { GeoJSON } from "react-leaflet";
import type { CountryCollection, CountryFeature } from "@/lib/mapData";

interface CountryLayerProps {
  countries: CountryCollection;
  selectedCode?: string;
  onSelect: (country: CountryFeature) => void;
}

const COUNTRY_STYLE: PathOptions = { color: "#1d4ed8", weight: 1.2, fillColor: "#1d4ed8", fillOpacity: 0.08 };
const SELECTED_STYLE: PathOptions = { ...COUNTRY_STYLE, weight: 2.5, fillOpacity: 0 };

export default function CountryLayer({ countries, selectedCode, onSelect }: CountryLayerProps) {
  return (
    <GeoJSON
      data={countries}
      style={(feature) => (feature?.properties.code === selectedCode ? SELECTED_STYLE : COUNTRY_STYLE)}
      onEachFeature={(feature: CountryFeature, layer) => {
        layer.bindTooltip(feature.properties.name, { sticky: true });
        layer.on("click", () => {
          // Si no, el nombre se queda encima de las ciudades
          layer.closeTooltip();
          onSelect(feature);
        });
      }}
    />
  );
}
