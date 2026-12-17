import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Esta web no usa cookies. Solo guarda tus preferencias en tu navegador.",
};

export default function CookiesPage() {
  return (
    <LegalPage
      title="Política de cookies"
      summary="Esta web no usa cookies. Solo guarda en tu navegador el tema que eliges y las últimas ciudades que has visto."
    >
      <h2>Qué se guarda en tu navegador</h2>
      <p>
        Usamos el almacenamiento local (<code>localStorage</code>), que se queda en tu dispositivo hasta que lo borres:
      </p>
      <ul>
        <li>
          <code>theme</code>: si prefieres el modo claro u oscuro. Se guarda al cambiarlo en los ajustes.
        </li>
        <li>
          <code>recentCities</code>: las 3 últimas ciudades que has abierto, para enseñártelas en el buscador.
        </li>
      </ul>
      <p>
        Esta lista no se envía a ningún servidor. Si vuelves a abrir una de esas ciudades, se consulta su tiempo como en
        cualquier búsqueda.
      </p>

      <h2>Por qué no hay un aviso de cookies</h2>
      <p>
        Lo que guardamos solo sirve para recordar lo que tú eliges en la web, no para analizar tu visita ni para publicidad.
        Por eso no hace falta pedir tu consentimiento (artículo 22.2 de la LSSI).
      </p>
      <p>
        Las visitas se cuentan sin guardar nada en tu navegador. La{" "}
        <Link href="/privacy">política de privacidad</Link> explica qué datos se registran.
      </p>

      <h2>Cómo borrarlo</h2>
      <p>
        Elimina los datos de este sitio desde los ajustes de privacidad de tu navegador. La web volverá al modo claro y
        olvidará tus ciudades.
      </p>

      <h2>Servicios de terceros</h2>
      <p>
        El mapa descarga imágenes de OpenStreetMap, que se rige por{" "}
        <a href="https://osmfoundation.org/wiki/Privacy_Policy">su propia política</a>.
      </p>
    </LegalPage>
  );
}
