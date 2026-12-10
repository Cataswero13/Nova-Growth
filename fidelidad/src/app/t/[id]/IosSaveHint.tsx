"use client";

import { useEffect, useState } from "react";

/** Ícono de "Compartir" de Safari (cuadro con flecha hacia arriba). */
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" className="inline h-4 w-4 align-[-2px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-label="Compartir">
    <path d="M12 3v12M8 7l4-4 4 4" />
    <path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2" />
  </svg>
);
const PlusSquare = () => (
  <svg viewBox="0 0 24 24" className="inline h-4 w-4 align-[-2px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);

/**
 * En iPhone (mientras no haya Apple Wallet) explica cómo guardar la tarjeta en la
 * pantalla de inicio. No aparece si ya la abrieron desde el ícono, ni en Android.
 */
export function IosSaveHint({ color, textColor }: { color: string; textColor: string }) {
  const [show, setShow] = useState(false);
  const key = "sellito-ios-inicio";

  useEffect(() => {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    const standalone =
      (navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia("(display-mode: standalone)").matches;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(key) === "1";
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende del navegador, solo existe en el cliente
    setShow(ios && !standalone && !dismissed);
  }, []);

  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(key, "1");
    } catch {}
    setShow(false);
  };

  return (
    <div className="mb-4 rounded-2xl p-4 shadow-sm" style={{ background: color, color: textColor }}>
      <div className="flex items-start justify-between gap-3">
        <p className="font-semibold">📲 Guárdala en tu iPhone para no perderla</p>
        <button type="button" onClick={close} className="-mr-1 -mt-1 px-1 text-lg leading-none opacity-80" aria-label="Cerrar">
          ✕
        </button>
      </div>
      <ol className="mt-2 space-y-1 text-sm">
        <li>
          1. Toca <strong>Compartir</strong> <ShareIcon /> abajo en Safari
        </li>
        <li>
          2. Elige <strong>Agregar a inicio</strong> <PlusSquare />
        </li>
        <li>
          3. Listo: tu tarjeta queda como app, con tus sellos siempre al día
        </li>
      </ol>
    </div>
  );
}
