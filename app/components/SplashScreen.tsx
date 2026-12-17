"use client";

import { useEffect, useState } from "react";
import { SITE_NAME } from "@/lib/site";
import styles from "./SplashScreen.module.css";

// Desde que empieza la carga: lo justo para que termine de amanecer en el icono
const MIN_VISIBLE_MS = 1700;
// Una imagen lenta no debe retener la web
const MAX_WAIT_MS = 3500;
// Lo que tarda en salir la última cortina, con su retraso incluido
const EXIT_MS = 1100;
const FIRST_LETTER_DELAY_MS = 450;
const LETTER_DELAY_MS = 50;

// x e y en porcentaje de la pantalla, r en píxeles
const STARS = [
  { x: 7, y: 18, r: 1.4 }, { x: 15, y: 62, r: 1 }, { x: 21, y: 34, r: 1.8 }, { x: 29, y: 10, r: 1.1 },
  { x: 35, y: 78, r: 1.3 }, { x: 43, y: 20, r: 1 }, { x: 55, y: 12, r: 1.6 }, { x: 62, y: 82, r: 1 },
  { x: 69, y: 26, r: 1.2 }, { x: 76, y: 66, r: 1.7 }, { x: 83, y: 14, r: 1 }, { x: 88, y: 44, r: 1.4 },
  { x: 94, y: 72, r: 1.1 }, { x: 10, y: 86, r: 1.5 },
];

// El borde de abajo de cada cortina tiene la forma de las colinas de la portada
function HillEdge() {
  return (
    <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={styles.edge}>
      <path d="M0 0h1440v40c-220 60-460 10-720 46S240 124 0 64z" fill="currentColor" />
    </svg>
  );
}

// El mismo dibujo que app/icon.svg, por piezas para poder moverlas
function DawnIcon() {
  return (
    <svg viewBox="0 0 64 64" className={styles.icon}>
      <rect width="64" height="64" fill="#1d3a66" />
      <rect width="64" height="64" fill="#7cc0f8" className={styles.day} />
      <circle cx="26" cy="27" r="16" fill="#ff9424" className={styles.sun} />
      <circle cx="58" cy="63" r="38" fill="#12263a" className={styles.night} />
      <path d="M47 38a9.5 9.5 0 1 0 9.5 12.5A8.5 8.5 0 0 1 47 38z" fill="#fff" className={styles.moon} />
    </svg>
  );
}

export default function SplashScreen() {
  const [isGone, setIsGone] = useState(false);

  useEffect(() => {
    const { dataset } = document.documentElement;
    if (!dataset.splash) return;

    let timer: number;
    function leave() {
      dataset.splash = "out";
      timer = window.setTimeout(() => {
        delete dataset.splash;
        setIsGone(true);
      }, EXIT_MS);
    }
    function schedule(time: number) {
      window.clearTimeout(timer);
      timer = window.setTimeout(leave, Math.max(0, time - performance.now()));
    }
    const handleLoad = () => schedule(MIN_VISIBLE_MS);

    if (document.readyState === "complete") {
      handleLoad();
    } else {
      schedule(MAX_WAIT_MS);
      window.addEventListener("load", handleLoad, { once: true });
    }
    return () => {
      window.removeEventListener("load", handleLoad);
      window.clearTimeout(timer);
    };
  }, []);

  if (isGone) return null;

  return (
    <div aria-hidden="true" className={styles.splash}>
      <div className={`${styles.curtain} ${styles.dawnCurtain}`}>
        <HillEdge />
      </div>
      <div className={`${styles.curtain} ${styles.nightCurtain}`}>
        <HillEdge />
        <svg className={styles.stars}>
          {STARS.map(({ x, y, r }, index) => (
            <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r={r} style={{ animationDelay: `${index * -0.6}s` }} />
          ))}
        </svg>
        <span className={styles.shootingStar} />
        <div className={styles.content}>
          <div className={styles.iconFrame}>
            <DawnIcon />
          </div>
          <p className={styles.name}>
            {[...SITE_NAME].map((letter, index) => (
              <span key={index} style={{ animationDelay: `${FIRST_LETTER_DELAY_MS + index * LETTER_DELAY_MS}ms` }}>
                {letter}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}
