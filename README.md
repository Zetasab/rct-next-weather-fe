<div align="center">

<img src="public/weazer-icon.png" alt="" width="96" />

<h1>Weazer</h1>

<p>El tiempo de hoy y de los próximos días, en tu ciudad y en cualquier otra.</p>

<p>Por si quieres ver → <a href="https://weazerweb.vercel.app"><strong>Live Demo</strong></a></p>

<img src="portada.gif" alt="Recorrido por Weazer: portada, tiempo de una ciudad, mapa e historial" width="100%" />

</div>

---

## 📋 Descripción

**Weazer** es una aplicación web personal (sin fines comerciales) para consultar el tiempo. Permite:

- **Inicio**: ver el tiempo de tu ciudad nada más entrar, con un gráfico del día que puedes recorrer hora a hora, el arco del sol, la fase de la luna y consejos antes de salir: el mejor rato para pasear, qué ropa llevar, si coger paraguas y si hace falta crema solar.
- **Buscar**: encontrar ciudades de todo el mundo por nombre o por cercanía, con tus 3 últimas a mano.
- **Ciudad**: ver el pronóstico por días y por horas, en tablas.
- **Mapa**: ir del mundo a un continente, a un país y a sus ciudades, y ver el tiempo de cada una.
- **Alertas**: leer los avisos por mal tiempo de una ciudad, de más a menos grave.
- **Historial**: elegir un día desde 2010 y ver qué tiempo hizo. Las fechas disponibles dependen del plan de WeatherAPI.

También tiene modo oscuro y se adapta al móvil. No hay cuentas ni login: el tema y las últimas ciudades se guardan en el `localStorage` del navegador.

### Arquitectura

El navegador nunca llama a WeatherAPI directamente. Pide los datos a `/api/weather/[endpoint]`, un Route Handler de Next.js que:

- Añade la clave en el servidor, así que no llega al navegador.
- Solo acepta los endpoints y parámetros que usa la web.
- Indica cuánto se guarda cada respuesta en la CDN de Vercel (15 minutos para el tiempo actual), para gastar menos cupo.

Las ciudades, las fronteras y los iconos son archivos estáticos de `public/`, generados con los scripts de `scripts/`.

---

## 🛠️ Tecnologías utilizadas

| Categoría | Tecnología |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack) |
| Lenguaje | [TypeScript 5](https://www.typescriptlang.org/) |
| UI Library | [React 19](https://react.dev/) |
| Componentes | [shadcn/ui](https://ui.shadcn.com/) + [Base UI](https://base-ui.com/) |
| Estilos | [Tailwind CSS v4](https://tailwindcss.com/) y CSS Modules |
| Mapa | [Leaflet](https://leafletjs.com/) + [React Leaflet](https://react-leaflet.js.org/) |
| Iconos | [Lucide](https://lucide.dev/) |
| Tipografías | Gabarito y Hanken Grotesk (`next/font`) |
| Datos del tiempo | [WeatherAPI.com](https://www.weatherapi.com/) |
| Linting | [ESLint 10](https://eslint.org/) |
| Deploy | [Vercel](https://vercel.com/) |

---

## 🗂️ Estructura del proyecto

```
├── app/                         # Rutas y páginas (Next.js App Router)
│   ├── page.tsx                 # Inicio
│   ├── layout.tsx               # Layout global, tema y splash screen
│   ├── globals.css              # Estilos globales y variables de color
│   ├── api/weather/[endpoint]/  # Proxy a WeatherAPI: oculta la clave y cachea
│   ├── search/                  # Buscador de ciudades
│   ├── city/                    # Tiempo de una ciudad o de un día pasado
│   ├── map/                     # Mapa del mundo
│   ├── alerts/                  # Avisos por mal tiempo
│   ├── history/                 # Calendario del historial
│   ├── legal/ privacy/ cookies/ # Páginas legales
│   └── components/              # Componentes de la web, por sección
│
├── components/ui/               # Componentes base de shadcn/ui
├── lib/                         # Cliente de la API, formatos y lógica del tiempo
├── public/
│   ├── data/                    # Ciudades, países y continentes
│   └── weather-icons/           # Iconos del tiempo, de día y de noche
├── scripts/                     # Generan los datos, la silueta de Europa y los iconos
└── vercel.json                  # Región de las funciones (París)
```

---

## 🚀 Cómo iniciar el proyecto

### Requisitos previos

- [Node.js](https://nodejs.org/) v20.9 o superior
- npm (incluido con Node.js)
- Una clave de [WeatherAPI.com](https://www.weatherapi.com/), que tiene plan gratuito

### Variables de entorno

Crea un archivo `.env.local` en la raíz con tu clave. No le pongas el prefijo `NEXT_PUBLIC_`, porque la haría visible en el navegador:

```
WEATHER_API_KEY=tu_clave_aqui
```

### Instalación y arranque en desarrollo

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar la web, con su API incluida
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Otros comandos disponibles

```bash
# Compilar para producción
npm run build

# Iniciar en modo producción (requiere build previo)
npm start

# Ejecutar el linter
npm run lint
```

---

## ☁️ Deploy

Importa el repositorio en **Vercel**, que detecta Next.js automáticamente, y añade `WEATHER_API_KEY` en **Settings → Environment Variables**.

---

## 🙌 Créditos

- Tiempo, alertas e iconos: [WeatherAPI.com](https://www.weatherapi.com/)
- Ciudades: [GeoNames](https://www.geonames.org/) (CC BY 4.0)
- Mapa: colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright)
- Fronteras: [Natural Earth](https://www.naturalearthdata.com/)
