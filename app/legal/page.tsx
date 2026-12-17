import type { Metadata } from "next";
import Link from "next/link";
import { OWNER } from "@/lib/legal";
import { SITE_NAME } from "@/lib/site";
import ContactLink from "../components/legal/ContactLink";
import LegalPage from "../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Aviso legal",
  description: "Quién está detrás de esta web, de dónde salen los datos y condiciones de uso.",
};

export default function LegalNoticePage() {
  return (
    <LegalPage
      title="Aviso legal"
      summary={`${SITE_NAME} es un proyecto personal y gratuito. No tiene publicidad, pagos ni cuentas de usuario.`}
    >
      <h2>Titular</h2>
      <p>
        El responsable de esta web es {OWNER.name}. Puedes escribir a <ContactLink />.
      </p>

      <h2>El pronóstico es orientativo</h2>
      <p>
        Los datos vienen de servicios externos y pueden tener errores, llegar con retraso o no estar disponibles. No los
        uses para tomar decisiones de las que dependa la seguridad de alguien.
      </p>
      <p>
        Las alertas pueden estar incompletas. Ante un aviso por mal tiempo, consulta los canales oficiales, como{" "}
        <a href="https://www.aemet.es/">AEMET</a> o <a href="https://www.meteoalarm.org/">Meteoalarm</a>, y sigue las
        indicaciones de las autoridades.
      </p>

      <h2>De dónde salen los datos</h2>
      <ul>
        <li>
          Tiempo, alertas e iconos: <a href="https://www.weatherapi.com/">WeatherAPI.com</a>.
        </li>
        <li>
          Ciudades: <a href="https://www.geonames.org/">GeoNames</a>, con licencia{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.es">CC BY 4.0</a>.
        </li>
        <li>
          Mapa: colaboradores de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>.
        </li>
        <li>
          Fronteras: <a href="https://www.naturalearthdata.com/">Natural Earth</a>, de dominio público.
        </li>
      </ul>
      <p>Esta web no está afiliada a ninguno de ellos. Cada uno conserva los derechos sobre su contenido.</p>

      <h2>Uso de la web</h2>
      <p>
        Puedes usarla libremente para consultar el tiempo. No está permitido hacer peticiones automáticas o masivas, ni
        nada que impida a otras personas usarla. La web puede cambiar o dejar de funcionar sin previo aviso.
      </p>

      <h2>Enlaces a otras webs</h2>
      <p>Los enlaces externos llevan a páginas que no controlamos y que tienen sus propias condiciones.</p>

      <h2>Privacidad</h2>
      <p>
        Lee qué datos se guardan en la <Link href="/privacy">política de privacidad</Link> y en la{" "}
        <Link href="/cookies">política de cookies</Link>.
      </p>
    </LegalPage>
  );
}
