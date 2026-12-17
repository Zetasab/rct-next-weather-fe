"use client";

import { MoonIcon, SettingsIcon, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";

function applyDarkMode(isDark: boolean) {
  const theme = isDark ? "dark" : "light";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Con el almacenamiento bloqueado el tema cambia igual, solo que no se recuerda
  }
}

interface SettingRowProps {
  label: string;
  Icon: LucideIcon;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function SettingRow({ label, Icon, checked, onChange }: SettingRowProps) {
  return (
    <li>
      {/* Toda la fila es la etiqueta, así se puede pulsar en cualquier punto */}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-accent">
        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <span className="flex-1">{label}</span>
        <Switch checked={checked} onCheckedChange={onChange} />
      </label>
    </li>
  );
}

// Solo se monta al abrir los ajustes, así que puede leer el tema del documento sin desajustes al hidratar
function SettingsList() {
  const [isDark, setIsDark] = useState(() => document.documentElement.dataset.theme === "dark");

  function handleDarkModeChange(nextIsDark: boolean) {
    setIsDark(nextIsDark);
    applyDarkMode(nextIsDark);
  }

  return (
    <ul>
      <SettingRow label="Modo oscuro" Icon={MoonIcon} checked={isDark} onChange={handleDarkModeChange} />
    </ul>
  );
}

export default function SettingsMenu() {
  return (
    // Por encima de Leaflet, y separado del borde para no tapar los créditos del mapa
    <div className="fixed bottom-8 right-4 z-[1100] sm:right-6">
      <Popover>
        <PopoverTrigger
          render={
            <Button
              size="icon"
              aria-label="Ajustes"
              className="size-12 rounded-full bg-(--nav) text-white shadow-lg ring-1 ring-white/25 hover:bg-(--nav) focus-visible:ring-3 focus-visible:ring-ring [&_svg]:transition-transform hover:[&_svg]:rotate-45 motion-reduce:[&_svg]:transition-none"
            />
          }
        >
          <SettingsIcon aria-hidden="true" className="size-6" />
        </PopoverTrigger>
        <PopoverContent side="top" align="end" sideOffset={8} className="w-64 gap-1 p-2">
          <PopoverTitle className="px-2 pt-1">Ajustes</PopoverTitle>
          <SettingsList />
        </PopoverContent>
      </Popover>
    </div>
  );
}
