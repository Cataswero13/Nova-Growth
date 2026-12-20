"use client";
import { useSyncExternalStore } from "react";

const oyentes = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let ahora = 0;

function suscribir(cb: () => void) {
  oyentes.add(cb);
  if (!timer) {
    ahora = Date.now();
    timer = setInterval(() => {
      ahora = Date.now();
      oyentes.forEach((f) => f());
    }, 1000);
  }
  return () => {
    oyentes.delete(cb);
    if (!oyentes.size && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

/** Hora actual que avanza cada segundo (null en el servidor para no desincronizar la hidratación). */
export function useReloj(): number | null {
  return useSyncExternalStore(
    suscribir,
    () => ahora || null,
    () => null,
  );
}
