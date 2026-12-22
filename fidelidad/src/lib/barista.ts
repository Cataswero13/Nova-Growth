import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { BARISTA_COOKIE, BARISTA_COOKIE_MAX_AGE, BARISTA_SESSIONS_COOKIE, MAX_BARISTA_SESSIONS } from "@/lib/constants";
import { createAnonClient } from "@/lib/supabase/server";
import type { StaffSession } from "@/lib/types";

/**
 * Un mismo dispositivo puede tener abierta la sesión del equipo en varios negocios (por ejemplo, alguien
 * que atiende la cafetería y la barbería del mismo dueño). `barista_sesion` guarda la del negocio que
 * está en pantalla y `barista_sesiones` la lista de todas. Cada token se valida contra la base de datos.
 */
export type OpenStaffSession = StaffSession & { token: string };

async function readTokens() {
  const jar = await cookies();
  const active = jar.get(BARISTA_COOKIE)?.value ?? null;
  let list: string[] = [];
  try {
    const parsed = JSON.parse(jar.get(BARISTA_SESSIONS_COOKIE)?.value ?? "[]");
    if (Array.isArray(parsed)) list = parsed.filter((t): t is string => typeof t === "string" && /^[0-9a-f]{64}$/.test(t));
  } catch {
    // Cookie dañada: se ignora.
  }
  const tokens = [...new Set([...(active ? [active] : []), ...list])].slice(0, MAX_BARISTA_SESSIONS);
  return { active, tokens };
}

/** Todas las sesiones vigentes de este dispositivo; la del negocio en pantalla va primero. */
export const getBaristaSessions = cache(async (): Promise<OpenStaffSession[]> => {
  const { tokens } = await readTokens();
  const client = createAnonClient();
  const found = await Promise.all(
    tokens.map(async (token) => {
      const { data } = await client.rpc("staff_session_info", { p_token: token });
      return data ? ({ ...(data as StaffSession), token } as OpenStaffSession) : null;
    }),
  );
  return found.filter((s): s is OpenStaffSession => s !== null);
});

/** Sesión del negocio en pantalla (o, si esa venció, la siguiente vigente). */
export const getBaristaSession = cache(async (): Promise<OpenStaffSession | null> => {
  return (await getBaristaSessions())[0] ?? null;
});

export async function getBaristaToken() {
  return (await getBaristaSession())?.token ?? null;
}

/** Guarda en cookies qué sesión está en pantalla y cuáles siguen abiertas. Solo en acciones o rutas. */
export async function saveBaristaTokens(active: string | null, tokens: string[]) {
  const jar = await cookies();
  const opts = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: BARISTA_COOKIE_MAX_AGE,
    path: "/",
  };
  const list = [...new Set(tokens)].slice(0, MAX_BARISTA_SESSIONS);
  if (active) jar.set(BARISTA_COOKIE, active, opts);
  else jar.delete(BARISTA_COOKIE);
  if (list.length) jar.set(BARISTA_SESSIONS_COOKIE, JSON.stringify(list), opts);
  else jar.delete(BARISTA_SESSIONS_COOKIE);
}
