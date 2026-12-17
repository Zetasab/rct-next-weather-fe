import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useState, type Ref } from "react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import type { CitySuggestion } from "@/lib/nearbyCities";
import CityOption from "./CityOption";
import LocateButton from "./LocateButton";
import { useCitySearch } from "./useCitySearch";
import { useNearbyCities } from "./useNearbyCities";
import { useRecentCities } from "./useRecentCities";

interface CityList {
  title?: string;
  cities?: CitySuggestion[];
  // Se enseña en lugar de las ciudades cuando no hay ninguna
  message?: string;
}

interface CityComboboxProps {
  id: string;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
  listOffset?: number;
  "aria-label"?: string;
  onSelect: (city: CitySuggestion) => void;
  // Añade al final de la lista un enlace a la página Buscar
  hasSearchMore?: boolean;
  onSearchMore?: () => void;
}

export default function CityCombobox({
  id,
  className,
  inputRef,
  listOffset,
  onSelect,
  hasSearchMore = false,
  onSearchMore,
  "aria-label": ariaLabel,
}: CityComboboxProps) {
  const { query, changeQuery, results, status } = useCitySearch();
  const { nearby, locate, reset } = useNearbyCities();
  const recentCities = useRecentCities();
  const [isOpen, setIsOpen] = useState(false);

  // Si alguien escribe antes de que React tome el control de la página, al hidratar se perdería ese texto
  useLayoutEffect(() => {
    const input = document.getElementById(id);
    if (input instanceof HTMLInputElement && input.value) changeQuery(input.value);
    // Solo al montar: changeQuery cambia en cada render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  function handleSelect(city: CitySuggestion | null) {
    if (!city) return;
    changeQuery("");
    reset();
    onSelect(city);
  }

  function handleSearchMore() {
    setIsOpen(false);
    changeQuery("");
    reset();
    onSearchMore?.();
  }

  async function handleLocate() {
    setIsOpen(true);
    await locate();
    // El aviso de permiso del navegador quita el foco a la página y eso cierra la lista
    setIsOpen(true);
  }

  function getSearchList(): CityList | null {
    switch (status) {
      case "idle":
        return null;
      case "error":
        return { message: "No se ha podido buscar. Comprueba la conexión y escribe de nuevo." };
      case "done":
        return {
          cities: results,
          message: "No hay ninguna ciudad con ese nombre.",
        };
    }
  }

  function getList(): CityList | null {
    if (query) return getSearchList();
    switch (nearby.status) {
      case "loading":
        return { message: "Buscando tu ubicación..." };
      case "error":
        return { message: nearby.message };
      case "done":
        return { title: "Ciudades cerca de ti", cities: nearby.cities, message: "No hay ninguna ciudad cerca de ti." };
      case "idle":
        return recentCities.length > 0 ? { title: "Ciudades previas", cities: recentCities } : null;
    }
  }

  const list = getList();
  const searchText = query.trim();
  const title = list?.cities?.length ? list.title : undefined;

  return (
    <Combobox
      items={list?.cities ?? []}
      // La API ya devuelve la lista filtrada
      filter={null}
      // Solo con texto: si no, Intro en el campo vacío abriría la primera ciudad previa
      autoHighlight={query !== ""}
      value={null}
      onValueChange={handleSelect}
      itemToStringLabel={(city: CitySuggestion) => city.name}
      inputValue={query}
      onInputValueChange={(nextQuery, { reason }) => {
        // Solo cuenta lo que escribe la persona. Al cerrarse la lista, y se cierra con cada letra, el componente
        // vacía el campo por su cuenta ("input-clear"); y al elegir una ciudad escribiría su nombre ("item-press")
        if (reason !== "input-change" && reason !== "escape-key") return;
        reset();
        changeQuery(nextQuery);
      }}
      open={isOpen && list !== null}
      onOpenChange={setIsOpen}
    >
      <ComboboxInput
        ref={inputRef}
        id={id}
        aria-label={ariaLabel}
        showTrigger={false}
        autoComplete="off"
        placeholder="Por ejemplo, Sevilla"
        onFocus={() => setIsOpen(true)}
        className={className}
      >
        {/* Al escribir se quita para dejar sitio al texto */}
        {!query && <LocateButton onClick={handleLocate} />}
      </ComboboxInput>
      <ComboboxContent
        // Por defecto se ajusta al campo de texto, que es más estrecho por el enlace de la derecha
        anchor={() => document.getElementById(id)?.closest('[data-slot="input-group"]') ?? null}
        sideOffset={listOffset}
        className="flex flex-col"
      >
        {title && (
          <p aria-hidden="true" className="px-2.5 pt-2.5 pb-1 text-sm font-semibold">
            {title}
          </p>
        )}
        <ComboboxEmpty className="px-3">{list?.message}</ComboboxEmpty>
        <ComboboxList aria-label={title} className="max-h-80 min-h-0">
          {(city: CitySuggestion) => (
            <ComboboxItem key={city.query} value={city} className="pr-2">
              <CityOption city={city} />
            </ComboboxItem>
          )}
        </ComboboxList>
        {hasSearchMore && (
          <Link
            href={searchText ? `/search?${new URLSearchParams({ q: searchText })}` : "/search"}
            // Sin esto, el campo pierde el foco y la lista se cierra antes de recibir el clic
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleSearchMore}
            className="flex shrink-0 items-center gap-1.5 border-t px-3 py-2.5 text-sm font-medium text-primary outline-none hover:underline focus-visible:underline"
          >
            <SearchIcon aria-hidden="true" className="size-3.5" />
            Buscar más
          </Link>
        )}
      </ComboboxContent>
    </Combobox>
  );
}
