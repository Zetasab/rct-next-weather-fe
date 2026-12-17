import { useEffect, useRef, useState, type RefObject } from "react";

const PAGE_FRACTION = 0.7;

interface HorizontalScroll<T extends HTMLElement> {
  containerRef: RefObject<T | null>;
  canScroll: { left: boolean; right: boolean };
  scroll: (direction: 1 | -1) => void;
}

// Para los botones de flecha de las zonas que se desplazan en horizontal
export function useHorizontalScroll<T extends HTMLElement>(): HorizontalScroll<T> {
  const containerRef = useRef<T>(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    function update() {
      if (!container) return;
      const { scrollLeft, scrollWidth, clientWidth } = container;
      // El margen de 1 px cubre los decimales de las pantallas con zoom
      setCanScroll({ left: scrollLeft > 1, right: scrollLeft + clientWidth < scrollWidth - 1 });
    }

    const observer = new ResizeObserver(update);
    observer.observe(container);
    container.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      container.removeEventListener("scroll", update);
    };
  }, []);

  function scroll(direction: 1 | -1) {
    const container = containerRef.current;
    if (!container) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.scrollBy({
      left: direction * container.clientWidth * PAGE_FRACTION,
      behavior: isReduced ? "instant" : "smooth",
    });
  }

  return { containerRef, canScroll, scroll };
}
