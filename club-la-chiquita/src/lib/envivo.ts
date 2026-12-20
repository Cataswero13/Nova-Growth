import "server-only";
import { EventEmitter } from "node:events";
import { usaSupabase } from "./datos";
import { supabaseServidor } from "./datos/supabase";
import { hmac } from "./seguridad";

// Tiempo real. Cada miembro y cada barra tienen un canal con nombre impredecible
// (firmado con el secreto del servidor). El mensaje solo dice "algo cambió";
// el navegador vuelve a pedir sus datos al servidor, que valida la sesión.
//   - Con Supabase: Realtime Broadcast.
//   - En modo demo: un bus en memoria que se sirve por /api/envivo (Server-Sent Events).

export type Transporte = "supabase" | "sse";
export const transporte = (): Transporte => (usaSupabase ? "supabase" : "sse");

export const canalMiembro = (id: string) => `m-${hmac(`miembro:${id}`).slice(0, 24)}`;
export const canalBarra = (negocioId: string) => `b-${hmac(`barra:${negocioId}`).slice(0, 24)}`;

export interface EventoEnVivo {
  tipo: "sello" | "premio" | "canje" | "pedido" | "aviso" | "pedido-nuevo";
  datos?: Record<string, string | number | boolean | null>;
}

const g = globalThis as unknown as { __clubBus?: EventEmitter };
export function bus() {
  if (!g.__clubBus) {
    g.__clubBus = new EventEmitter();
    g.__clubBus.setMaxListeners(500);
  }
  return g.__clubBus;
}

export async function publicar(canal: string, evento: EventoEnVivo) {
  if (transporte() === "sse") {
    bus().emit(canal, evento);
    return;
  }
  try {
    const ch = supabaseServidor().channel(canal);
    await ch.httpSend("club", evento);
    void supabaseServidor().removeChannel(ch);
  } catch (e) {
    console.error("[envivo] no se pudo publicar", e);
  }
}
