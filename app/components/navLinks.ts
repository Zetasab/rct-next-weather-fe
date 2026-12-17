import { BellIcon, HistoryIcon, HouseIcon, MapIcon, TextSearchIcon, type LucideIcon } from "lucide-react";
import styles from "./SiteNav.module.css";

interface NavLink {
  href: string;
  label: string;
  Icon: LucideIcon;
  // Cómo se mueve el icono: una clase de SiteNav.module.css
  motion: string;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Inicio", Icon: HouseIcon, motion: styles.hop },
  // Distinto de la lupa del nav, que abre el buscador sin salir de la página
  { href: "/search", label: "Buscar", Icon: TextSearchIcon, motion: styles.scan },
  { href: "/map", label: "Mapa", Icon: MapIcon, motion: styles.unfold },
  { href: "/alerts", label: "Alertas", Icon: BellIcon, motion: styles.ring },
  { href: "/history", label: "Historial", Icon: HistoryIcon, motion: styles.rewind },
];
