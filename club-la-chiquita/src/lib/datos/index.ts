import "server-only";
import type { Almacen } from "./almacen";
import { almacenMemoria } from "./memoria";
import { almacenSupabase } from "./supabase";

/** Con las variables de Supabase la app usa la base real; sin ellas, el modo demo en memoria. */
export const usaSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

/** Modo demo: muestra atajos de presentación y el botón "Reiniciar demo". */
export const esModoDemo = !usaSupabase || process.env.NEXT_PUBLIC_MODO_DEMO === "1";

export const almacen = (): Almacen => (usaSupabase ? almacenSupabase : almacenMemoria);
