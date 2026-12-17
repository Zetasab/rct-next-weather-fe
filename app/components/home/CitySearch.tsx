import { Label } from "@/components/ui/label";
import type { CitySuggestion } from "@/lib/nearbyCities";
import CityCombobox from "../CityCombobox";

interface CitySearchProps {
  id?: string;
  label?: string;
  onSelect: (city: CitySuggestion) => void;
}

export default function CitySearch({ id = "city-search", label = "Buscar ciudad", onSelect }: CitySearchProps) {
  return (
    <div className="w-full">
      <Label htmlFor={id} className="mb-2">
        {label}
      </Label>
      <CityCombobox
        id={id}
        onSelect={onSelect}
        className="bg-card h-11 w-full [&_input]:h-full [&_input]:px-3 [&_input]:text-base"
      />
    </div>
  );
}
