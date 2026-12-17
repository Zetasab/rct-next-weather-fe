export const SITE_NAME = "Weather";

// Para los títulos que dependen de datos cargados en el navegador; los demás usan la plantilla de app/layout.tsx
export function getPageTitle(title: string): string {
  return `${title} | ${SITE_NAME}`;
}
