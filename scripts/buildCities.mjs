// Genera las ciudades del mapa (public/data/cities/<PAÍS>.json) y las del buscador (public/data/search/<letras>.json).
// Uso: node scripts/buildCities.mjs <carpeta>
// La carpeta debe tener, ya descomprimidos, estos archivos de https://download.geonames.org/export/dump/:
// cities5000.txt, admin1CodesASCII.txt, countryInfo.txt y alternateNamesV2.txt
import { createReadStream } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { getIndexKey, normalizeName } from "../lib/cityNames.ts";

// Barrios y lugares abandonados, destruidos o históricos: no son ciudades
const EXCLUDED_FEATURE_CODES = new Set(["PPLX", "PPLQ", "PPLW", "PPLH", "PPLCH"]);
const COMMON_WORDS = new Set(["del", "las", "los", "the", "and", "der", "den", "des", "von"]);
const MIN_WORD_LENGTH = 3;
// En ellos el nombre original ya está en español, y entre las traducciones hay apodos como "Pucela"
const SPANISH_SPEAKING = new Set(
  "AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE".split(" "),
);
// GeoNames no marca cuál de sus nombres en español es el habitual
const NAME_FIXES = { 2990440: "Niza", 2988507: "París", 1796236: "Shanghái" };
// "Comunidad Autónoma de Galicia" -> "Galicia"
const REGION_PREFIX = /^(Comunidad Autónoma del?|Comunidad de|Estado de|Estado|Provincia de|Departamento de) /;
const CITIES_DIR = new URL("../public/data/cities/", import.meta.url);
const SEARCH_DIR = new URL("../public/data/search/", import.meta.url);

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Uso: node scripts/buildCities.mjs <carpeta con los archivos de GeoNames>");
  process.exit(1);
}

async function readRows(fileName) {
  const text = await readFile(path.join(sourceDir, fileName), "utf8");
  return text.split("\n").filter(Boolean).map((line) => line.split("\t"));
}

// Columnas documentadas en https://download.geonames.org/export/dump/readme.txt
const cities = (await readRows("cities5000.txt"))
  .filter((columns) => !EXCLUDED_FEATURE_CODES.has(columns[7]))
  .map((columns) => ({
    id: Number(columns[0]),
    originalName: columns[1],
    asciiName: columns[2],
    lat: Number(columns[4]),
    lon: Number(columns[5]),
    countryCode: columns[8],
    regionCode: `${columns[8]}.${columns[10]}`,
    population: Number(columns[14]),
  }))
  .sort((a, b) => b.population - a.population);
const regions = new Map(
  (await readRows("admin1CodesASCII.txt")).map(([code, name, , id]) => [code, { id: Number(id), name }]),
);

// Los idiomas vienen como "es-ES,ca,gl,eu,oc"
const languagesByCountry = new Map(
  (await readRows("countryInfo.txt"))
    .filter(([code]) => !code.startsWith("#"))
    .map((columns) => [columns[0], new Set(columns[15].split(",").map((language) => language.split("-")[0]))]),
);
const countryByCity = new Map(cities.map(({ id, countryCode }) => [id, countryCode]));

// El archivo de nombres ocupa casi 800 MB, así que se lee línea a línea
async function readTranslations(ids) {
  const translations = new Map();
  const lines = createInterface({ input: createReadStream(path.join(sourceDir, "alternateNamesV2.txt")) });
  for await (const line of lines) {
    const [, id, language, name, isPreferred, isShort, isColloquial, isHistoric] = line.split("\t");
    if (!ids.has(Number(id))) continue;
    // Los nombres locales solo sirven para buscar: así "München" encuentra Múnich
    const isLocal = languagesByCountry.get(countryByCity.get(Number(id)))?.has(language);
    if (language !== "es" && language !== "en" && !isLocal) continue;
    if (isShort || isColloquial || isHistoric || name.includes("(")) continue;
    const names = translations.get(Number(id)) ?? { es: [], other: [] };
    if (language !== "es") names.other.push(name);
    else if (isPreferred) names.es.unshift(name);
    else names.es.push(name);
    if (language === "es" && isPreferred) names.esPreferred = true;
    translations.set(Number(id), names);
  }
  return translations;
}

const translations = await readTranslations(
  new Set([...cities.map(({ id }) => id), ...[...regions.values()].map(({ id }) => id)]),
);

function getSpanishName(id, originalName, isSpanishSpeaking = false) {
  if (NAME_FIXES[id]) return NAME_FIXES[id];
  const names = translations.get(id);
  if (!names?.es.length) return originalName;
  if (names.esPreferred) return names.es[0];
  // GeoNames da por buenos en español "Paris" y "París": mejor el que lleva tilde
  const accented = names.es.find(
    (name) => name !== originalName && /[áéíóú]/i.test(name) && normalizeName(name) === normalizeName(originalName),
  );
  if (accented) return accented;
  // "Gasteiz / Vitoria": con dos idiomas sí hace falta la traducción
  const isOriginalValid = names.es.includes(originalName) || (isSpanishSpeaking && !originalName.includes("/"));
  return isOriginalValid ? originalName : names.es[0];
}

function getWords(name) {
  return name.split(" ").filter((word) => word.length >= MIN_WORD_LENGTH && !COMMON_WORDS.has(word));
}

async function resetDir(directory) {
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
}

const citiesByCountry = new Map();
const searchIndex = new Map();
for (const { id, originalName, asciiName, lat, lon, countryCode, regionCode, population } of cities) {
  const name = getSpanishName(id, originalName, SPANISH_SPEAKING.has(countryCode));
  if (!citiesByCountry.has(countryCode)) citiesByCountry.set(countryCode, []);
  citiesByCountry.get(countryCode).push({ id, name, lat, lon, population });

  const region = regions.get(regionCode);
  const { es = [], other = [] } = translations.get(id) ?? {};
  const mainName = normalizeName(name);
  const names = new Set([mainName, ...[originalName, asciiName, ...es, ...other].map(normalizeName)]);
  names.delete("");
  const aliases = [...names].filter((alias) => alias !== mainName);
  const entry = [name, region ? getSpanishName(region.id, region.name).replace(REGION_PREFIX, "") : "", countryCode, lat, lon];
  if (aliases.length > 0) entry.push(aliases);

  const keys = new Set([...names].flatMap((text) => [text, ...getWords(text)]).map(getIndexKey));
  for (const key of keys) {
    if (!searchIndex.has(key)) searchIndex.set(key, []);
    searchIndex.get(key).push(entry);
  }
}

await resetDir(CITIES_DIR);
await resetDir(SEARCH_DIR);
for (const [countryCode, countryCities] of citiesByCountry) {
  await writeFile(new URL(`${countryCode}.json`, CITIES_DIR), JSON.stringify(countryCities));
}
for (const [key, entries] of searchIndex) {
  await writeFile(new URL(`${key}.json`, SEARCH_DIR), JSON.stringify(entries));
}
console.log(`${cities.length} ciudades de ${citiesByCountry.size} países; ${searchIndex.size} archivos de búsqueda`);
