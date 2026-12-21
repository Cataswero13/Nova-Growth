"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useEnVivo, type EventoEnVivo, type Transporte } from "./useEnVivo";

/**
 * Mantiene la pantalla al día: cuando el servidor avisa que algo cambió,
 * vuelve a pedir los datos (router.refresh) y emite el evento para animaciones y sonidos.
 */
export function EnVivo({ canal, transporte }: { canal: string; transporte: Transporte }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  useEnVivo(canal, transporte, (e: EventoEnVivo) => {
    startTransition(() => router.refresh());
    if (e.tipo !== "refrescar") window.dispatchEvent(new CustomEvent("club:evento", { detail: e }));
  });
  return null;
}
