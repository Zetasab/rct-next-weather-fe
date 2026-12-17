import { useMemo, useState } from "react";
import { divIcon, type Map as LeafletMap } from "leaflet";
import { Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { formatDegrees } from "@/lib/format";
import { getMainlandBounds, MAX_COUNTRY_ZOOM } from "@/lib/countryBounds";
import { getCoordinates, type City, type CountryFeature } from "@/lib/mapData";
import { getConditionIconUrl, type CurrentWeather } from "@/lib/weatherApi";
import CityWeather from "./CityWeather";
import { useCityResponses } from "./useCityResponses";
import { getCachedWeather } from "./useCityWeather";

interface CityLayerProps {
  country: CountryFeature;
  cities: City[];
  onOpenCity: (city: City) => void;
  onCloseCity: () => void;
}

// Deja libre la altura del nav y del breadcrumb para que no tapen la ventana de la ciudad
const POPUP_PADDING: [number, number] = [12, 144];
const INITIAL_CITY_LIMIT = 9;
// Cada nivel de zoom multiplica por 3 las ciudades del país que pueden salir: 9, 27, 81... y al alejarse, 3 y 1
const CITY_LIMIT_GROWTH = 3;
// Medidas de .city-label en globals.css, para saber qué etiquetas se taparían
const LABEL_HEIGHT_PX = 36;
const LABEL_TAIL_PX = 8;
const LABEL_GAP_PX = 6;
const COMPACT_LABEL_WIDTH_PX = 78;
const NAME_CHARACTER_WIDTH_PX = 7.5;

function getLabelWidth({ name }: City, isCompact: boolean): number {
  return COMPACT_LABEL_WIDTH_PX + (isCompact ? 0 : name.length * NAME_CHARACTER_WIDTH_PX);
}

// Las etiquetas solo necesitan el tiempo actual, que pesa 70 veces menos que el pronóstico
const loadCityWeather = (city: City) => getCachedWeather(getCoordinates(city));

// Recorre las ciudades de mayor a menor y descarta las que taparían a otra más poblada.
// Al acercarse hay más espacio, así que van apareciendo las pequeñas.
function selectNonOverlapping(cities: City[], map: LeafletMap, zoom: number, isCompact: boolean): City[] {
  const placed: { x: number; y: number; width: number }[] = [];
  return cities.filter((city) => {
    const { x, y } = map.project([city.lat, city.lon], zoom);
    const width = getLabelWidth(city, isCompact);
    const overlaps = placed.some(
      (other) =>
        Math.abs(other.x - x) < (other.width + width) / 2 + LABEL_GAP_PX &&
        Math.abs(other.y - y) < LABEL_HEIGHT_PX + LABEL_TAIL_PX,
    );
    if (!overlaps) placed.push({ x, y, width });
    return !overlaps;
  });
}

// Se mide desde el zoom con el que se encuadra el país, así funciona igual en países grandes y pequeños
function getCityLimit(zoom: number, countryZoom: number): number {
  return Math.max(1, Math.floor(INITIAL_CITY_LIMIT * CITY_LIMIT_GROWTH ** (zoom - countryZoom)));
}

function createCityIcon(name: string, isCompact: boolean, weather?: CurrentWeather) {
  const label = document.createElement("div");
  label.className = "city-label";
  if (weather) {
    const image = document.createElement("img");
    image.className = "city-label-icon";
    image.src = getConditionIconUrl(weather.condition);
    image.alt = weather.condition.text;
    const temperature = document.createElement("strong");
    temperature.textContent = formatDegrees(weather.temp_c);
    label.append(image, temperature);
  }
  // Mientras no hay tiempo se enseña el nombre, para que la etiqueta no salga vacía
  if (!isCompact || !weather) label.append(name);
  return divIcon({
    html: label,
    className: "city-marker",
    iconSize: [0, 0],
    popupAnchor: [0, -(LABEL_HEIGHT_PX + LABEL_TAIL_PX)],
  });
}

interface CityMarkerProps {
  city: City;
  isCompact: boolean;
  weather?: CurrentWeather;
  onOpen: () => void;
}

function CityMarker({ city, isCompact, weather, onOpen }: CityMarkerProps) {
  const icon = useMemo(() => createCityIcon(city.name, isCompact, weather), [city.name, isCompact, weather]);
  return (
    <Marker position={[city.lat, city.lon]} icon={icon} title={city.name} riseOnHover eventHandlers={{ popupopen: onOpen }}>
      <Popup autoPanPaddingTopLeft={POPUP_PADDING}>
        <CityWeather city={city} />
      </Popup>
    </Marker>
  );
}

export default function CityLayer({ country, cities, onOpenCity, onCloseCity }: CityLayerProps) {
  const map = useMap();
  const readViewport = () => ({ zoom: map.getZoom(), bounds: map.getBounds() });
  const [{ zoom, bounds }, setViewport] = useState(readViewport);
  useMapEvents({
    moveend: () => setViewport(readViewport()),
    // En el mapa y no en el marcador: si la ciudad desaparece al alejarse, su marcador ya no avisa
    popupclose: onCloseCity,
  });

  const countryZoom = useMemo(
    () => Math.min(map.getBoundsZoom(getMainlandBounds(country)), MAX_COUNTRY_ZOOM),
    [country, map],
  );
  // Más lejos que el encuadre del país solo caben el icono y los grados; el nombre sale al pasar por encima
  const isCompact = zoom < countryZoom;
  const largestCities = useMemo(
    () => selectNonOverlapping(cities, map, zoom, isCompact).slice(0, getCityLimit(zoom, countryZoom)),
    [cities, map, zoom, countryZoom, isCompact],
  );
  const visibleCities = useMemo(
    () => largestCities.filter(({ lat, lon }) => bounds.contains([lat, lon])),
    [largestCities, bounds],
  );
  const weatherByCity = useCityResponses(visibleCities, loadCityWeather);

  return visibleCities.map((city) => (
    <CityMarker
      key={city.id}
      city={city}
      isCompact={isCompact}
      weather={weatherByCity[city.id]?.current}
      onOpen={() => onOpenCity(city)}
    />
  ));
}
