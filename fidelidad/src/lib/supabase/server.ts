import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_SECRET_KEY, SUPABASE_URL, assertSupabaseEnv } from "@/lib/env";

/** Cliente con la sesión del dueño (cookies). Respeta RLS como "authenticated". */
export async function createClient() {
  assertSupabaseEnv();
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Llamado desde un Server Component: el proxy ya refresca la sesión.
        }
      },
    },
  });
}

/**
 * Cliente anónimo sin sesión: para las funciones públicas (registro del cliente,
 * ver tarjeta) y las de barista, que se autentican con su propio token.
 */
export function createAnonClient() {
  assertSupabaseEnv();
  return createPlainClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

/**
 * Cliente del servidor para las funciones que ya no son públicas (registro de
 * clientes y PIN del equipo). Usa la llave secreta; si todavía no está
 * configurada, usa la pública para no romper nada mientras tanto.
 */
export function createServerOnlyClient() {
  assertSupabaseEnv();
  return createPlainClient(SUPABASE_URL, SUPABASE_SECRET_KEY || SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
