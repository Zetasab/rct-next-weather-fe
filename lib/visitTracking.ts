const GATEWAY_URL =
  process.env.NODE_ENV === "development" ? "http://localhost:5300" : "https://cesarsobapigateway.up.railway.app";
const KEEP_ALIVE_INTERVAL_MS = 60_000;
const BOT_USER_AGENT =
  /bot|crawl|spider|slurp|bingpreview|headless|wget|curl|python-requests|aiohttp|httpclient|scanner|nikto|sqlmap|nmap/i;
// Sin "scroll": también salta cuando es la propia página la que se desplaza, por ejemplo al recargar
const HUMAN_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

let isStarted = false;

function isLikelyBot(): boolean {
  return navigator.webdriver || BOT_USER_AGENT.test(navigator.userAgent);
}

async function post(path: string, body?: object): Promise<void> {
  try {
    await fetch(`${GATEWAY_URL}/api/${path}`, {
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    });
  } catch (error) {
    console.warn("Visit tracking failed:", error);
  }
}

function sendKeepAlive(visitId: string) {
  // Con la pestaña en segundo plano nadie está viendo la web
  if (document.hidden) return;
  void post(`addkeepaliveweazer?idSeg=${encodeURIComponent(visitId)}`);
}

function handleHumanEvent(event: Event) {
  // Los eventos lanzados por código no vienen de una persona
  if (!event.isTrusted) return;
  for (const name of HUMAN_EVENTS) window.removeEventListener(name, handleHumanEvent, true);

  // El gateway lo usa para sumar cada keepalive a su visita. No se guarda en el navegador porque, al ser para
  // estadísticas, habría que pedir consentimiento (LSSI, art. 22.2) y cambiar lo que dice la política de cookies
  const visitId = crypto.randomUUID();
  void post("addweazer", { idSeg: visitId });
  setInterval(() => sendKeepAlive(visitId), KEEP_ALIVE_INTERVAL_MS);
}

// La visita no se registra al cargar, sino con la primera acción de una persona
export function startVisitTracking() {
  if (isStarted || isLikelyBot()) return;
  isStarted = true;
  for (const name of HUMAN_EVENTS) window.addEventListener(name, handleHumanEvent, { capture: true, passive: true });
}
