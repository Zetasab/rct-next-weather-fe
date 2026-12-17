import type { Metadata } from "next";
import Link from "next/link";
import { OWNER } from "@/lib/legal";
import ContactLink from "../components/legal/ContactLink";
import LegalPage from "../components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Qué datos se guardan de tu visita, para qué y cómo pedir que se borren.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Política de privacidad"
      summary="Lo único que guardamos sobre ti es un registro de tu visita, que incluye tu dirección IP. No hay cuentas, publicidad ni cookies, y no vendemos tus datos."
    >
      <h2>Responsable</h2>
      <p>
        {OWNER.name}. Para cualquier duda sobre tus datos, escribe a <ContactLink />.
      </p>

      <h2>Qué guardamos de tu visita</h2>
      <p>
        El registro se crea cuando interactúas con la web por primera vez, por ejemplo al pulsar o desplazarte, y no al
        cargarla. Contiene:
      </p>
      <ul>
        <li>Tu dirección IP.</li>
        <li>La fecha y la hora.</li>
        <li>
          Los datos técnicos que envía tu navegador con cada petición, como su nombre y versión, el sistema operativo y el
          idioma.
        </li>
        <li>Un identificador aleatorio, que cambia cada vez que cargas la web.</li>
        <li>Una marca de tiempo por cada minuto que tienes la web a la vista, para saber cuánto dura la visita.</li>
      </ul>
      <p>En ese registro no están las ciudades que buscas ni tu ubicación.</p>

      <h2>Para qué y con qué base legal</h2>
      <p>
        Lo usamos para saber cuántas personas visitan la web y durante cuánto tiempo, y para distinguirlas de los robots. La
        base legal es nuestro interés legítimo en conocer el uso de la web (artículo 6.1.f del RGPD). No creamos perfiles ni
        tomamos decisiones automatizadas.
      </p>

      <h2>Cuánto tiempo se conserva</h2>
      <p>
        Mientras sirva para esas estadísticas. No hay un borrado automático, pero puedes pedir que eliminemos tus registros
        en cualquier momento.
      </p>

      <h2>Tu ubicación</h2>
      <p>
        Al abrir la página de inicio, tu IP se envía a WeatherAPI.com para calcular tu ciudad aproximada y mostrarte su
        tiempo.
      </p>
      <p>
        Si pulsas el botón de ubicación, tu navegador te pide permiso. Solo si aceptas, se envían a WeatherAPI.com tus
        coordenadas redondeadas a 1 km, más o menos. No las guardamos en nuestra base de datos.
      </p>

      <h2>Quién más recibe datos</h2>
      <ul>
        <li>
          <a href="https://vercel.com/legal/privacy-policy">Vercel</a> aloja la web y recibe tu IP y las direcciones que
          visitas en ella.
        </li>
        <li>
          <a href="https://railway.com/legal/privacy">Railway</a> aloja el registro de visitas.
        </li>
        <li>
          <a href="https://www.weatherapi.com/privacy.aspx">WeatherAPI.com</a> recibe las ciudades que consultas y tu
          ubicación, como se explica arriba.
        </li>
        <li>
          <a href="https://osmfoundation.org/wiki/Privacy_Policy">OpenStreetMap</a> recibe tu IP y la zona que miras, solo
          si abres el mapa, porque tu navegador descarga las imágenes de sus servidores.
        </li>
      </ul>
      <p>
        Algunos de estos servicios pueden tratar datos fuera del Espacio Económico Europeo, en países como Estados Unidos.
        Sus políticas explican las garantías que aplican.
      </p>

      <h2>Lo que se queda en tu navegador</h2>
      <p>
        El tema elegido y tus últimas ciudades se guardan en tu dispositivo. Tienes el detalle en la{" "}
        <Link href="/cookies">política de cookies</Link>.
      </p>

      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceder a tus datos, corregirlos, borrarlos, limitar su uso u oponerte a él escribiendo a{" "}
        <ContactLink />. Como no sabemos quién eres, necesitaremos tu IP y la fecha aproximada de la visita para encontrar tu
        registro.
      </p>
      <p>
        Si crees que no hemos tratado bien tus datos, puedes reclamar ante la{" "}
        <a href="https://www.aepd.es/">Agencia Española de Protección de Datos</a>.
      </p>
    </LegalPage>
  );
}
