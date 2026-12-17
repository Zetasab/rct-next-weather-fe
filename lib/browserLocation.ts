const TIMEOUT_MS = 10_000;
const MAX_AGE_MS = 5 * 60 * 1000;
// Dos decimales son más o menos 1 km: basta para el tiempo y no enviamos la posición exacta
const COORDINATE_DECIMALS = 2;

function describeError({ code }: GeolocationPositionError): string {
  switch (code) {
    case GeolocationPositionError.PERMISSION_DENIED:
      return "No hay permiso para ver tu ubicación. Actívalo en los ajustes del sitio, junto a la dirección web.";
    case GeolocationPositionError.TIMEOUT:
      return "Tu ubicación está tardando demasiado. Vuelve a intentarlo.";
    default:
      return "No se ha podido obtener tu ubicación. Comprueba que esté activada en tu dispositivo.";
  }
}

// Devuelve "latitud,longitud", el formato que acepta WeatherAPI. El navegador pide el permiso si hace falta.
export function getBrowserLocation(): Promise<string> {
  return new Promise((resolve, reject) => {
    // Los navegadores solo lo permiten con https o en localhost
    if (!navigator.geolocation) {
      reject(new Error("Este navegador no permite obtener la ubicación."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve(`${coords.latitude.toFixed(COORDINATE_DECIMALS)},${coords.longitude.toFixed(COORDINATE_DECIMALS)}`),
      (error) => reject(new Error(describeError(error))),
      { timeout: TIMEOUT_MS, maximumAge: MAX_AGE_MS },
    );
  });
}
