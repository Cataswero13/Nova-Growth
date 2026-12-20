"use client";
import { useEffect, useEffectEvent } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Transporte = "supabase" | "sse";
export interface EventoEnVivo {
  tipo: string;
  datos?: Record<string, unknown>;
}

let sb: SupabaseClient | null = null;
function supabaseNavegador() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  sb ??= createClient(url, key, { auth: { persistSession: false } });
  return sb;
}

/** Escucha un canal en vivo. Además, al volver a la app (pestaña visible) pide datos frescos. */
export function useEnVivo(canal: string | null, transporte: Transporte, alRecibir: (e: EventoEnVivo) => void) {
  const recibir = useEffectEvent(alRecibir);

  useEffect(() => {
    if (!canal) return;
    const alVolver = () => document.visibilityState === "visible" && recibir({ tipo: "refrescar" });
    document.addEventListener("visibilitychange", alVolver);

    if (transporte === "sse") {
      const es = new EventSource(`/api/envivo?c=${encodeURIComponent(canal)}`);
      es.onmessage = (m) => {
        try {
          recibir(JSON.parse(m.data));
        } catch {}
      };
      return () => {
        es.close();
        document.removeEventListener("visibilitychange", alVolver);
      };
    }

    const cliente = supabaseNavegador();
    if (!cliente) return () => document.removeEventListener("visibilitychange", alVolver);
    const ch = cliente
      .channel(canal)
      .on("broadcast", { event: "club" }, ({ payload }) => recibir(payload as EventoEnVivo))
      .subscribe();
    return () => {
      void cliente.removeChannel(ch);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [canal, transporte]);
}
