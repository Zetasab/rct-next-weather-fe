"use client";

import "leaflet/dist/leaflet.css";

import { useEffect, useState } from "react";
import type { LatLngBoundsExpression, LatLngBoundsLiteral, Map as LeafletMap } from "leaflet";
import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { CONTINENT_BOUNDS, WORLD_BOUNDS } from "@/lib/continentBounds";
import { getMainlandBounds, MAX_COUNTRY_ZOOM } from "@/lib/countryBounds";
import {
  fetchCities,
  fetchContinents,
  fetchCountries,
  placeInContinent,
  type City,
  type ContinentCollection,
  type ContinentFeature,
  type ContinentId,
  type CountryCollection,
  type CountryFeature,
} from "@/lib/mapData";
import CityLayer from "./CityLayer";
import ContinentLayer from "./ContinentLayer";
import CountryLayer from "./CountryLayer";
import MapBreadcrumb, { type MapStep } from "./MapBreadcrumb";

// Con menos, en móvil el mundo sale diminuto y los nombres de los continentes se pisan
const MIN_ZOOM = 1;
const PAN_BOUNDS: LatLngBoundsExpression = [
  [-75, -180],
  [84, 180],
];
// Oceanía sigue más allá del meridiano 180
const OCEANIA_PAN_BOUNDS: LatLngBoundsExpression = [
  [-75, -180],
  [84, 260],
];
// Los trozos de mapa que existen: sin esto se piden también los de fuera y dan error
const TILE_BOUNDS: LatLngBoundsExpression = [
  [-85.05, -180],
  [85.05, 180],
];
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | ' +
  '<a href="https://www.geonames.org/">GeoNames</a> | <a href="https://www.weatherapi.com/">WeatherAPI.com</a>';

interface ContinentCountries {
  continentId: ContinentId;
  countries: CountryCollection;
}

interface CountryCities {
  countryCode: string;
  cities: City[];
}

export default function WorldMap() {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [continents, setContinents] = useState<ContinentCollection | null>(null);
  const [selectedContinent, setSelectedContinent] = useState<ContinentFeature | null>(null);
  const [continentCountries, setContinentCountries] = useState<ContinentCountries | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryFeature | null>(null);
  const [countryCities, setCountryCities] = useState<CountryCities | null>(null);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const continentId = selectedContinent?.properties.id;
  const selectedCode = selectedCountry?.properties.code;
  // Al cambiar de continente o de país no se enseña lo del anterior mientras carga lo nuevo
  const countries = continentCountries?.continentId === continentId ? continentCountries?.countries : undefined;
  const cities = countryCities?.countryCode === selectedCode ? countryCities?.cities : undefined;

  useEffect(() => {
    const controller = new AbortController();
    fetchContinents(controller.signal)
      .then(setContinents)
      .catch(() => {
        // Si se ha abortado es porque el componente se ha desmontado, no es un fallo
        if (!controller.signal.aborted) setErrorMessage("No se ha podido cargar el mapa. Recarga la página.");
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!continentId) return;
    const controller = new AbortController();
    fetchCountries(continentId, controller.signal)
      .then((loadedCountries) => setContinentCountries({ continentId, countries: loadedCountries }))
      .catch(() => {
        if (!controller.signal.aborted) setErrorMessage("No se han podido cargar los países. Recarga la página.");
      });
    return () => controller.abort();
  }, [continentId]);

  useEffect(() => {
    if (!selectedCode || !continentId) return;
    const controller = new AbortController();
    fetchCities(selectedCode, controller.signal)
      .then((loadedCities) =>
        setCountryCities({
          countryCode: selectedCode,
          cities: loadedCities.map((city) => placeInContinent(city, continentId)),
        }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setErrorMessage("No se han podido cargar las ciudades. Recarga la página.");
      });
    return () => controller.abort();
  }, [selectedCode, continentId]);

  // No deja alejarse más de lo que ocupa el continente elegido: para salir de él está el breadcrumb.
  // El zoom que hace falta depende del tamaño de la pantalla
  useEffect(() => {
    if (!map) return;
    const limitBounds = continentId ? CONTINENT_BOUNDS[continentId] : WORLD_BOUNDS;
    const limitZoom = () => map.setMinZoom(Math.max(MIN_ZOOM, map.getBoundsZoom(limitBounds)));
    map.setMaxBounds(continentId === "oceania" ? OCEANIA_PAN_BOUNDS : PAN_BOUNDS);
    // Al terminar de moverse: antes, el límite nuevo cortaría el acercamiento al continente
    map.once("moveend", limitZoom);
    map.on("resize", limitZoom);
    return () => {
      map.off("moveend", limitZoom);
      map.off("resize", limitZoom);
    };
  }, [map, continentId]);

  function showBounds(bounds: LatLngBoundsLiteral) {
    map?.closePopup();
    setSelectedCountry(null);
    setSelectedCity(null);
    map?.setMinZoom(MIN_ZOOM);
    map?.fitBounds(bounds);
  }

  function showWorld() {
    setSelectedContinent(null);
    showBounds(WORLD_BOUNDS);
  }

  function showContinent(continent: ContinentFeature) {
    setSelectedContinent(continent);
    showBounds(CONTINENT_BOUNDS[continent.properties.id]);
  }

  function showCountry(country: CountryFeature) {
    map?.closePopup();
    setSelectedCountry(country);
    setSelectedCity(null);
    map?.fitBounds(getMainlandBounds(country), { maxZoom: MAX_COUNTRY_ZOOM });
  }

  function getHint(): string | undefined {
    if (!selectedContinent) return "Elige un continente";
    if (!selectedCountry) return "Elige un país";
    if (selectedCity) return undefined;
    return cities?.length === 0 ? "Sin ciudades de más de 5.000 habitantes" : "Elige una ciudad";
  }

  const steps: MapStep[] = [{ kind: "Mapa", name: "Mundo", onSelect: showWorld }];
  if (selectedContinent) {
    steps.push({
      kind: "Continente",
      name: selectedContinent.properties.name,
      onSelect: () => showContinent(selectedContinent),
    });
  }
  if (selectedCountry) {
    steps.push({
      kind: "País",
      name: selectedCountry.properties.name,
      onSelect: () => showCountry(selectedCountry),
    });
  }
  if (selectedCity) steps.push({ kind: "Ciudad", name: selectedCity.name });

  return (
    <div className="relative h-full w-full">
      <MapContainer
        ref={setMap}
        bounds={WORLD_BOUNDS}
        minZoom={MIN_ZOOM}
        zoomControl={false}
        maxBoundsViscosity={1}
        className="h-full w-full"
      >
        <TileLayer
          // noWrap solo se lee al crear la capa
          key={String(continentId === "oceania")}
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution={ATTRIBUTION}
          noWrap={continentId !== "oceania"}
          bounds={continentId === "oceania" ? undefined : TILE_BOUNDS}
        />
        {/* Abajo, porque arriba quedaría debajo del nav en móvil */}
        <ZoomControl position="bottomleft" />
        {continents && (
          <ContinentLayer
            key={continentId ?? "world"}
            continents={continents}
            selectedId={continentId}
            onSelect={showContinent}
          />
        )}
        {countries && (
          <CountryLayer key={`${continentId}-countries`} countries={countries} selectedCode={selectedCode} onSelect={showCountry} />
        )}
        {selectedCountry && cities && (
          <CityLayer
            key={selectedCode}
            country={selectedCountry}
            cities={cities}
            onOpenCity={setSelectedCity}
            onCloseCity={() => setSelectedCity(null)}
          />
        )}
      </MapContainer>

      <MapBreadcrumb steps={steps} hint={getHint()} />

      {errorMessage && (
        <Alert variant="destructive" className="absolute inset-x-4 bottom-8 z-[1000] mx-auto w-auto max-w-sm shadow-md">
          <AlertTitle>{errorMessage}</AlertTitle>
        </Alert>
      )}
    </div>
  );
}
