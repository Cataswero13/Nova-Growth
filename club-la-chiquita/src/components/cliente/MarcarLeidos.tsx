"use client";
import { useEffect } from "react";
import { leerAvisos } from "@/app/[negocio]/acciones";

/** Marca los avisos como leídos al abrir la bandeja (se siguen viendo resaltados en esta visita). */
export function MarcarLeidos({ slug, hay }: { slug: string; hay: boolean }) {
  useEffect(() => {
    if (!hay) return;
    const t = setTimeout(() => void leerAvisos(slug), 1500);
    return () => clearTimeout(t);
  }, [slug, hay]);
  return null;
}
