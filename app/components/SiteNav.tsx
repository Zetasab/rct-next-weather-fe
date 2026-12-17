"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { SITE_NAME } from "@/lib/site";
import CityCombobox from "./CityCombobox";
import MobileMenu from "./MobileMenu";
import { NAV_LINKS } from "./navLinks";
import SiteIcon from "./SiteIcon";
import styles from "./SiteNav.module.css";
import { useOpenCity } from "./useShowCity";

const SCROLL_THRESHOLD_PX = 8;
const SEARCH_PANEL_ID = "nav-search-panel";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

// Solo vuelve a renderizar cuando cambia de true a false, no en cada píxel de scroll
function useIsScrolled(): boolean {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > SCROLL_THRESHOLD_PX,
    () => false,
  );
}

export default function SiteNav() {
  const pathname = usePathname();
  const isScrolled = useIsScrolled();
  const openCity = useOpenCity();
  const [isSearching, setIsSearching] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isSearching) return;
    function handlePointerDown({ target }: PointerEvent) {
      if (!(target instanceof Element)) return;
      // La lista de ciudades se pinta fuera del nav, en un portal
      if (navRef.current?.contains(target) || target.closest('[data-slot="combobox-content"]')) return;
      setIsSearching(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isSearching]);

  function toggleSearch() {
    if (isSearching) {
      setIsSearching(false);
      return;
    }
    // iOS solo abre el teclado si el foco llega dentro del propio toque, sin esperar al siguiente render
    flushSync(() => setIsSearching(true));
    inputRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    setIsSearching(false);
    toggleRef.current?.focus();
  }

  const ToggleIcon = isSearching ? XIcon : SearchIcon;

  return (
    <header className={styles.header}>
      <nav
        ref={navRef}
        aria-label="Principal"
        className={styles.bar}
        data-mode={isScrolled ? "notch" : "island"}
        data-searching={isSearching || undefined}
      >
        {/* Solo en móvil, donde sustituye a los enlaces */}
        <div className={styles.menu} inert={isSearching}>
          <MobileMenu className={styles.toggle} />
        </div>

        <ul className={styles.links} inert={isSearching}>
          <li>
            <Link href="/" aria-label={`${SITE_NAME}, ir al inicio`} className={styles.logo}>
              <SiteIcon className={styles.logoIcon} />
              <span className={styles.siteName}>{SITE_NAME}</span>
            </Link>
          </li>
          {NAV_LINKS.map(({ href, label, Icon, motion }) => (
            <li key={href} className={styles.linkItem}>
              <Link href={href} aria-current={pathname === href ? "page" : undefined} className={styles.link}>
                <Icon aria-hidden="true" className={cn(styles.linkIcon, motion)} />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div id={SEARCH_PANEL_ID} className={styles.search} inert={!isSearching} onKeyDown={handleKeyDown}>
          <CityCombobox
            // Al cerrar se monta de nuevo, para empezar vacío la próxima vez
            key={String(isSearching)}
            id="nav-city-search"
            inputRef={inputRef}
            aria-label="Buscar ciudad"
            listOffset={16}
            // En la propia página Buscar no llevaría a ningún sitio
            hasSearchMore={pathname !== "/search"}
            onSearchMore={() => setIsSearching(false)}
            onSelect={(city) => {
              setIsSearching(false);
              openCity(city);
            }}
            className="h-10 w-full rounded-full border-0 bg-white text-[#12263a] dark:bg-white [&_input]:h-full [&_input]:pl-4 [&_button]:text-[#1b62b5] pr-9 [&_input]:text-base [&_input]:placeholder:text-[#4a6076]"
          />
        </div>

        <button
          ref={toggleRef}
          type="button"
          onClick={toggleSearch}
          aria-label={isSearching ? "Cerrar búsqueda" : "Buscar ciudad"}
          aria-expanded={isSearching}
          aria-controls={SEARCH_PANEL_ID}
          className={styles.toggle}
        >
          <ToggleIcon key={String(isSearching)} aria-hidden="true" className={styles.toggleIcon} />
        </button>
      </nav>
    </header>
  );
}
