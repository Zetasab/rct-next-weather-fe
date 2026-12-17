import { useEffect, type RefObject } from "react";

// Deja en --scroll los píxeles recorridos, y el CSS decide cuánto se mueve cada capa.
// No usa estado de React: volvería a renderizar la cabecera en cada paso del scroll
export function useParallax(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!element) return;
      const scroll = reducedMotion.matches ? 0 : Math.min(Math.max(window.scrollY, 0), element.offsetHeight);
      element.style.setProperty("--scroll", `${scroll}px`);
    }
    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    reducedMotion.addEventListener("change", requestUpdate);
    return () => {
      window.removeEventListener("scroll", requestUpdate);
      reducedMotion.removeEventListener("change", requestUpdate);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
