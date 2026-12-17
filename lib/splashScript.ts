// Si el JavaScript de la página fallara, la cortina no puede quedarse puesta
const MAX_VISIBLE_MS = 6000;

// Se ejecuta antes de pintar la página, para que la web no asome antes que la presentación. Solo corre al cargar la web
// entera, no al moverse por ella, así que no hace falta guardar en el navegador que ya se ha visto.
// Se omite al volver atrás desde otra web y cuando se ha pedido reducir el movimiento
export const SPLASH_SCRIPT = `(function(){try{var n=performance.getEntriesByType("navigation")[0];if((n&&n.type==="back_forward")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement.dataset;d.splash="in";setTimeout(function(){delete d.splash},${MAX_VISIBLE_MS})}catch(e){}})()`;
