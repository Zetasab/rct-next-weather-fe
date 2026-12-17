import Link from "next/link";
import { LEGAL_PAGES } from "@/lib/legal";
import { SITE_NAME } from "@/lib/site";
import SiteIcon from "./SiteIcon";

const PAGES = [
  { href: "/", label: "Inicio" },
  { href: "/search", label: "Buscar ciudad" },
  { href: "/map", label: "Mapa del tiempo" },
  { href: "/alerts", label: "Alertas" },
  { href: "/history", label: "Historial" },
];
const SOURCES = [
  { href: "https://www.weatherapi.com/", label: "WeatherAPI.com", use: "Tiempo" },
  { href: "https://www.geonames.org/", label: "GeoNames", use: "Ciudades" },
  { href: "https://www.openstreetmap.org/copyright", label: "OpenStreetMap", use: "Mapa" },
  { href: "https://www.naturalearthdata.com/", label: "Natural Earth", use: "Fronteras" },
];
const LINK_CLASS =
  "inline-block py-1.5 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function SiteFooter() {
  return (
    <footer className="bg-[#0e1c33] text-white">
      <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="flex items-center gap-3 font-heading text-4xl font-bold leading-none tracking-tight sm:text-5xl">
            <SiteIcon className="size-11 sm:size-13" />
            {SITE_NAME}
          </p>
          <p className="mt-4 max-w-sm text-white/75">
            El tiempo de hoy en tu ciudad y en todo el mundo.
          </p>
        </div>

        <nav aria-labelledby="footer-pages">
          <h2 id="footer-pages" className="mb-2 font-heading text-lg font-semibold">
            Páginas
          </h2>
          <ul className="text-white/85">
            {PAGES.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={LINK_CLASS}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-2 font-heading text-lg font-semibold">De dónde salen los datos</h2>
          <ul className="text-white/85">
            {SOURCES.map(({ href, label, use }) => (
              <li key={href}>
                {use}:{" "}
                <a href={href} className={LINK_CLASS}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-labelledby="footer-legal">
          <h2 id="footer-legal" className="mb-2 font-heading text-lg font-semibold">
            Legal
          </h2>
          <ul className="text-white/85">
            {LEGAL_PAGES.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={LINK_CLASS}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
