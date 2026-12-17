// Genera public/europe-map.svg, la silueta de Europa de la portada, con datos de Natural Earth.
// Uso: node scripts/buildEuropeMap.mjs
import { writeFile } from "node:fs/promises";

const COUNTRIES_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson";
const OUTPUT_FILE = new URL("../public/europe-map.svg", import.meta.url);
// Los mismos límites que lib/europeProjection.ts
const [WEST, EAST, SOUTH, NORTH] = [-27, 42, 34, 67];
const WIDTH = 1000;
const MARGIN = 20;
const MIN_POINT_DISTANCE = 1.5;

const projectLatitude = (lat) => (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
const scale = WIDTH / (EAST - WEST);
const top = projectLatitude(NORTH);
const height = Math.round((top - projectLatitude(SOUTH)) * scale);
const clamp = (value, max) => Math.min(Math.max(value, -MARGIN), max + MARGIN);

function projectPoint([lon, lat]) {
  // Los polos darían infinito
  const safeLat = Math.min(Math.max(lat, -80), 85);
  return [clamp((lon - WEST) * scale, WIDTH), clamp((top - projectLatitude(safeLat)) * scale, height)];
}

function buildRing(ring) {
  const points = [];
  for (const point of ring.map(projectPoint)) {
    const previous = points.at(-1);
    if (!previous || Math.hypot(point[0] - previous[0], point[1] - previous[1]) >= MIN_POINT_DISTANCE) points.push(point);
  }
  const isVisible = points.some(([x, y]) => x > 0 && x < WIDTH && y > 0 && y < height);
  if (points.length < 4 || !isVisible) return "";
  return `M${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L")}Z`;
}

function buildPath(features) {
  return features
    .flatMap(({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates))
    .flatMap((polygon) => polygon.map(buildRing))
    .join("");
}

const response = await fetch(COUNTRIES_URL);
if (!response.ok) throw new Error(`HTTP ${response.status}`);
const { features } = await response.json();
const isEuropean = ({ properties }) => properties.CONTINENT === "Europe";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" fill-rule="evenodd" stroke="#1b2f57" stroke-width="1.2" stroke-linejoin="round"><path fill="#27406f" d="${buildPath(features.filter((feature) => !isEuropean(feature)))}"/><path fill="#3f639d" d="${buildPath(features.filter(isEuropean))}"/></svg>`;
await writeFile(OUTPUT_FILE, svg);
console.log(`europe-map.svg: ${Math.round(svg.length / 1024)} KB, ${WIDTH}x${height}`);
