// Genera public/data/continents.json y public/data/countries/<continente>.json con datos de Natural Earth.
// Uso: node scripts/buildCountries.mjs <carpeta>
// La carpeta debe tener ne_110m, ne_50m y ne_10m_admin_0_countries.geojson, de
// https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson, y countryInfo.txt de
// https://download.geonames.org/export/dump/. Hay que ejecutar antes buildCities.mjs
import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = new URL("../public/data/", import.meta.url);
const COUNTRIES_DIR = new URL("countries/", DATA_DIR);
// La Antártida no está: no tiene ciudades
const CONTINENTS = [
  { id: "europe", name: "Europa", source: "Europe", geonames: "EU" },
  { id: "africa", name: "África", source: "Africa", geonames: "AF" },
  { id: "asia", name: "Asia", source: "Asia", geonames: "AS" },
  { id: "north-america", name: "América del Norte", source: "North America", geonames: "NA" },
  { id: "south-america", name: "América del Sur", source: "South America", geonames: "SA" },
  { id: "oceania", name: "Oceanía", source: "Oceania", geonames: "OC" },
];
// Natural Earth no les da código ISO; sus ciudades están en GeoNames con las de este país
const COUNTRY_BY_AREA_NAME = { Somaliland: "SO", "N. Cyprus": "CY" };
// Territorios con código propio que Natural Earth dibuja dentro de otro país: [oeste, sur, este, norte]
const TERRITORIES = [
  { code: "GF", parent: "FR", scale: "50m", continent: "south-america", box: [-55, 2, -51, 6] },
  { code: "GP", parent: "FR", scale: "50m", continent: "north-america", box: [-62, 15.7, -60.9, 16.6] },
  { code: "MQ", parent: "FR", scale: "50m", continent: "north-america", box: [-61.3, 14.3, -60.7, 15] },
  { code: "RE", parent: "FR", scale: "50m", continent: "africa", box: [55, -22, 56, -20] },
  { code: "YT", parent: "FR", scale: "50m", continent: "africa", box: [45, -13.1, 45.4, -12.5] },
  { code: "SJ", parent: "NO", scale: "50m", continent: "europe", box: [-10, 70.5, 35, 82] },
  { code: "BQ", parent: "NL", scale: "10m", continent: "north-america", box: [-69, 12, -62, 18] },
  { code: "CC", parent: "AU", scale: "10m", continent: "asia", box: [96, -13, 97.5, -11] },
  { code: "CX", parent: "AU", scale: "10m", continent: "asia", box: [105, -11, 106, -10] },
  { code: "TK", parent: "NZ", scale: "10m", continent: "oceania", box: [-173, -10, -171, -8] },
];

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Uso: node scripts/buildCountries.mjs <carpeta con los archivos de origen>");
  process.exit(1);
}

const spanishNames = new Intl.DisplayNames("es", { type: "region" });

async function readFeatures(scale) {
  const text = await readFile(path.join(sourceDir, `ne_${scale}_admin_0_countries.geojson`), "utf8");
  return JSON.parse(text).features;
}

const getPolygons = ({ type, coordinates }) => (type === "Polygon" ? [coordinates] : coordinates);

function getCode({ properties }) {
  return COUNTRY_BY_AREA_NAME[properties.NAME] ?? properties.ISO_A2_EH;
}

function isInside([west, south, east, north], [outerRing]) {
  const lons = outerRing.map(([lon]) => lon);
  const lats = outerRing.map(([, lat]) => lat);
  return (
    Math.min(...lons) >= west && Math.max(...lons) <= east && Math.min(...lats) >= south && Math.max(...lats) <= north
  );
}

function simplifyPolygon(polygon, decimals, shift) {
  const round = (value) => Number(value.toFixed(decimals));
  return polygon
    .map((ring) =>
      ring
        .map(([lon, lat]) => [round(shift && lon < 0 ? lon + 360 : lon), round(lat)])
        .filter((point, index, points) => index === 0 || point.join() !== points[index - 1].join()),
    )
    .filter((ring) => ring.length >= 4);
}

// El Pacífico queda partido por el meridiano 180: lo que cae al otro lado se pasa a longitudes de más de 180
// para que Oceanía salga junta. lib/mapData.ts hace lo mismo con sus ciudades
function buildFeature(properties, polygons, continentId, decimals) {
  const coordinates = polygons
    .map((polygon) => simplifyPolygon(polygon, decimals, continentId === "oceania"))
    .filter((polygon) => polygon.length > 0);
  return { type: "Feature", properties, geometry: { type: "MultiPolygon", coordinates } };
}

const [small, medium, large] = await Promise.all(["110m", "50m", "10m"].map(readFeatures));
const countryInfo = new Map(
  (await readFile(path.join(sourceDir, "countryInfo.txt"), "utf8"))
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split("\t"))
    .map((columns) => [columns[0], { population: Number(columns[7]), continent: columns[8] }]),
);

function getContinentId({ properties }, code) {
  const continent =
    CONTINENTS.find(({ source }) => source === properties.CONTINENT) ??
    // Natural Earth pone en "Seven seas" islas como Mauricio o Maldivas
    (properties.CONTINENT === "Antarctica"
      ? undefined
      : CONTINENTS.find(({ geonames }) => geonames === countryInfo.get(code)?.continent));
  return continent?.id;
}

const countries = new Map();
function addCountry(code, continentId, polygons) {
  const country = countries.get(code) ?? { continentId, polygons: [] };
  country.polygons.push(...polygons);
  countries.set(code, country);
}

for (const territory of TERRITORIES) {
  const parents = (territory.scale === "50m" ? medium : large).filter((item) => getCode(item) === territory.parent);
  const polygons = parents
    .flatMap(({ geometry }) => getPolygons(geometry))
    .filter((polygon) => isInside(territory.box, polygon));
  if (polygons.length === 0) console.warn(`${territory.code}: sin dibujo`);
  else addCountry(territory.code, territory.continent, polygons);
}

const mediumCodes = new Set(medium.map(getCode));
for (const feature of [...medium, ...large.filter((item) => !mediumCodes.has(getCode(item)))]) {
  const code = getCode(feature);
  const continentId = getContinentId(feature, code);
  if (!continentId || !countryInfo.get(code)?.population) continue;
  const ownTerritories = TERRITORIES.filter(({ parent }) => parent === code);
  const polygons = getPolygons(feature.geometry).filter(
    (polygon) => !ownTerritories.some(({ box }) => isInside(box, polygon)),
  );
  addCountry(code, continentId, polygons);
}

await rm(COUNTRIES_DIR, { recursive: true, force: true });
await mkdir(COUNTRIES_DIR, { recursive: true });
for (const { id } of CONTINENTS) {
  const features = [...countries]
    .filter(([, { continentId }]) => continentId === id)
    .map(([code, { polygons }]) => buildFeature({ code, name: spanishNames.of(code) }, polygons, id, 3));
  const text = JSON.stringify({ type: "FeatureCollection", features });
  await writeFile(new URL(`${id}.json`, COUNTRIES_DIR), text);
  console.log(`${id}: ${features.length} países, ${Math.round(text.length / 1024)} KB`);
}

const frenchGuiana = TERRITORIES.find(({ code }) => code === "GF");
const continentFeatures = CONTINENTS.map(({ id, name }) => {
  const polygons = small.flatMap((feature) =>
    getPolygons(feature.geometry).filter((polygon) => {
      const isGuiana = getCode(feature) === "FR" && isInside([-56, 1, -50, 7], polygon);
      return (isGuiana ? frenchGuiana.continent : getContinentId(feature, getCode(feature))) === id;
    }),
  );
  // En el mapa del mundo no se desplaza nada: ahí Oceanía va a los dos lados
  return { ...buildFeature({ id, name }, polygons, null, 2) };
});
await writeFile(
  new URL("continents.json", DATA_DIR),
  JSON.stringify({ type: "FeatureCollection", features: continentFeatures }),
);

// Un país sin ciudades guarda una lista vacía, para que el mapa no reciba un 404
for (const code of countries.keys()) {
  const file = new URL(`cities/${code}.json`, DATA_DIR);
  await access(file).catch(async () => {
    console.log(`${code} (${spanishNames.of(code)}): sin ciudades`);
    await writeFile(file, "[]");
  });
}
