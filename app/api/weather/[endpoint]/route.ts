import type { NextRequest } from "next/server";
import { CURRENT_LOCATION_QUERY, LOCATION_NOT_FOUND_CODE } from "@/lib/weatherApi";

interface EndpointConfig {
  // Segundos que se guarda cada respuesta
  maxAge: number;
  // Lo que se pide siempre igual, para que todas las páginas compartan la misma respuesta guardada
  fixedParams?: Record<string, string>;
  // Parámetros admitidos además de q. Con cualquier otro, la URL sería distinta y se saltaría la caché
  params?: Record<string, RegExp>;
}

const BASE_URL = "https://api.weatherapi.com/v1";
const TIMEOUT_MS = 8000;
const MAX_QUERY_LENGTH = 100;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const ENDPOINTS = new Map<string, EndpointConfig>([
  // WeatherAPI actualiza el tiempo cada 15 minutos
  ["current", { maxAge: 15 * MINUTE, fixedParams: { aqi: "yes", lang: "es" } }],
  [
    "forecast",
    { maxAge: 15 * MINUTE, fixedParams: { aqi: "yes", alerts: "yes", lang: "es" }, params: { days: /^(3|14)$/ } },
  ],
  ["alerts", { maxAge: 15 * MINUTE }],
  ["timezone", { maxAge: 15 * MINUTE }],
  ["history", { maxAge: DAY, fixedParams: { lang: "es" }, params: { dt: DATE_PATTERN } }],
  ["search", { maxAge: 7 * DAY }],
]);

function createError(status: number, message: string, code?: number): Response {
  return Response.json({ error: { code, message } }, { status, headers: { "Cache-Control": "no-store" } });
}

function isValidRequest({ params = {} }: EndpointConfig, searchParams: URLSearchParams): boolean {
  const query = searchParams.get("q")?.trim();
  if (!query || query.length > MAX_QUERY_LENGTH) return false;

  const names = [...searchParams.keys()];
  const hasOnlyKnownParams = names.length === 1 + Object.keys(params).length;
  return hasOnlyKnownParams && Object.entries(params).every(([name, pattern]) => pattern.test(searchParams.get(name) ?? ""));
}

// Con "auto:ip" WeatherAPI vería la IP del servidor, así que se le pasa la de quien visita la web.
// Vercel escribe esta cabecera y no deja falsificarla; en local no hace falta, porque el servidor es el propio equipo
function getVisitorQuery({ headers }: NextRequest): string {
  const ip = process.env.VERCEL ? headers.get("x-forwarded-for")?.split(",")[0].trim() : undefined;
  return ip || CURRENT_LOCATION_QUERY;
}

function getCacheHeaders(maxAge: number, isPersonal: boolean): Record<string, string> {
  // Lo que depende de la IP solo lo guarda el navegador: en el CDN lo recibiría otra persona
  if (isPersonal) return { "Cache-Control": `private, max-age=${maxAge}` };
  return {
    "Cache-Control": `public, max-age=${maxAge}`,
    // Mientras está guardada, Vercel responde sin ejecutar esta función. Recién caducada la sigue sirviendo
    // un rato más y la renueva por detrás, así nadie espera
    "Vercel-CDN-Cache-Control": `max-age=${maxAge}, stale-while-revalidate=${maxAge}`,
  };
}

export async function GET(request: NextRequest, { params }: RouteContext<"/api/weather/[endpoint]">) {
  const { endpoint } = await params;
  const config = ENDPOINTS.get(endpoint);
  if (!config) return createError(404, "Unknown endpoint");
  // Otras webs no pueden gastar nuestro cupo desde el navegador de sus visitas
  if (request.headers.get("sec-fetch-site") === "cross-site") return createError(403, "Cross-site requests not allowed");

  const { searchParams } = request.nextUrl;
  if (!isValidRequest(config, searchParams)) return createError(400, "Invalid parameters");

  const key = process.env.WEATHER_API_KEY;
  if (!key) {
    console.error("WEATHER_API_KEY is not set");
    return createError(500, "Weather service is not configured");
  }

  const isPersonal = searchParams.get("q") === CURRENT_LOCATION_QUERY;
  const upstreamParams = new URLSearchParams({ ...Object.fromEntries(searchParams), ...config.fixedParams, key });
  if (isPersonal) {
    upstreamParams.set("q", getVisitorQuery(request));
    // El CDN de WeatherAPI guarda cada URL 3 minutos para todo el mundo y podría dar la ubicación de otra persona
    upstreamParams.set("nocache", crypto.randomUUID());
  }

  try {
    const response = await fetch(`${BASE_URL}/${endpoint}.json?${upstreamParams}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = await response.text();
    if (response.ok) {
      return new Response(body, {
        headers: { "Content-Type": "application/json; charset=utf-8", ...getCacheHeaders(config.maxAge, isPersonal) },
      });
    }

    // WeatherAPI responde { error: { code, message } } con status 4xx
    const { code, message } = JSON.parse(body).error;
    if (code === LOCATION_NOT_FOUND_CODE) {
      // Vercel guarda los 404, pero no los 400
      return Response.json({ error: { code, message } }, { status: 404, headers: getCacheHeaders(HOUR, isPersonal) });
    }
    console.error(`WeatherAPI ${endpoint} failed: ${response.status} ${code} ${message}`);
    return createError(response.status === 400 ? 400 : 502, "Weather service error", code);
  } catch (error) {
    // Sin la URL, que lleva la clave
    console.error(`WeatherAPI ${endpoint} unreachable: ${error instanceof Error ? error.name : "unknown error"}`);
    return createError(502, "Weather service unreachable");
  }
}
