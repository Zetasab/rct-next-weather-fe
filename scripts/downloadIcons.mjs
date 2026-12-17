// Descarga en public/weather-icons/{day,night} todos los iconos del tiempo de WeatherAPI.
// Uso: node scripts/downloadIcons.mjs
import { mkdir, writeFile } from "node:fs/promises";

const CONDITIONS_URL = "https://www.weatherapi.com/docs/weather_conditions.json";
const ICONS_URL = "https://cdn.weatherapi.com/weather/128x128";
const OUTPUT_DIR = new URL("../public/weather-icons/", import.meta.url);
const PERIODS = ["day", "night"];
const PNG_SIGNATURE = "89504e470d0a1a0a";

async function fetchOk(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} en ${url}`);
  return response;
}

async function downloadIcon(period, code) {
  const response = await fetchOk(`${ICONS_URL}/${period}/${code}.png`);
  const image = Buffer.from(await response.arrayBuffer());
  // Evita guardar como .png una página de error que llegue con status 200
  if (image.subarray(0, 8).toString("hex") !== PNG_SIGNATURE) {
    throw new Error(`No es un PNG: ${period}/${code}`);
  }
  await writeFile(new URL(`${period}/${code}.png`, OUTPUT_DIR), image);
}

const conditions = JSON.parse((await (await fetchOk(CONDITIONS_URL)).text()).replace(/^﻿/, ""));
const codes = [...new Set(conditions.map(({ icon }) => icon))];
const failures = [];

for (const period of PERIODS) {
  await mkdir(new URL(`${period}/`, OUTPUT_DIR), { recursive: true });
  for (const code of codes) {
    await downloadIcon(period, code).catch((error) => failures.push(error.message));
  }
}

console.log(`${codes.length * PERIODS.length - failures.length} iconos descargados`);
if (failures.length > 0) {
  console.error(`Fallos:\n${failures.join("\n")}`);
  process.exitCode = 1;
}
