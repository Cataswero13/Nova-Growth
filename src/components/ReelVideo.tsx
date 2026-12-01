"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Reel en bucle y sin sonido.
 * - Solo descarga el video cuando el visitante se acerca (no frena la carga inicial).
 * - Se pausa fuera de pantalla para ahorrar batería y datos.
 * - Botón para activar o quitar el sonido.
 * - Con "movimiento reducido" no se reproduce solo: muestra controles.
 */
export default function ReelVideo({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [muted, setMuted] = useState(true);
  const [reduced, setReduced] = useState(false);
  const inView = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(isReduced);
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    const visible = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
        if (isReduced || !v.currentSrc) return;
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    near.observe(v);
    visible.observe(v);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, []);

  // Cuando ya tiene archivo y está a la vista, arranca
  useEffect(() => {
    const v = ref.current;
    if (!load || !v || reduced) return;
    v.load();
    if (inView.current) v.play().catch(() => {});
  }, [load, reduced]);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        className="h-full w-full object-cover"
        src={load ? src : undefined}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        controls={reduced}
        aria-label={label}
      />
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-night/75 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-night/90"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          {muted ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
        </svg>
        {muted ? "Activar sonido" : "Silenciar"}
      </button>
    </>
  );
}
