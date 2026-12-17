import type { Metadata } from "next";
import { Gabarito, Hanken_Grotesk } from "next/font/google";
import { getPageTitle, SITE_NAME } from "@/lib/site";
import { SPLASH_SCRIPT } from "@/lib/splashScript";
import SettingsMenu from "./components/SettingsMenu";
import SiteNav from "./components/SiteNav";
import SplashScreen from "./components/SplashScreen";
import VisitTracker from "./components/VisitTracker";
import "./globals.css";

const displayFont = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin", "latin-ext"],
});

const bodyFont = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  applicationName: SITE_NAME,
  title: { default: getPageTitle("El tiempo hoy y los próximos días"), template: getPageTitle("%s") },
  description: "El tiempo de hoy y de los próximos días en tu ciudad, y el mapa de todo el mundo.",
};

// Se ejecuta antes de pintar la página para que el modo oscuro guardado no parpadee en claro
const THEME_SCRIPT = `(function(){try{if(localStorage.getItem("theme")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-theme="light"
      suppressHydrationWarning
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SplashScreen />
        <SiteNav />
        {children}
        <SettingsMenu />
        <VisitTracker />
      </body>
    </html>
  );
}
