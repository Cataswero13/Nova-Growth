"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { getBaristaSessions, saveBaristaTokens } from "@/lib/barista";
import { errorMessage } from "@/lib/errors";
import { updateGoogleWalletCard } from "@/lib/integrations/wallet/google";
import { clientIp } from "@/lib/client-ip";
import { createAnonClient, createServerOnlyClient } from "@/lib/supabase/server";
import type { ActionState, StaffCardState } from "@/lib/types";

export type CardActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
  card?: StaffCardState;
};

export async function baristaLogin(slug: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const pin = String(formData.get("pin") ?? "").replace(/\D/g, "");
  if (pin.length < 4) return { ok: false, message: "Escribe tu PIN de 4 a 6 números." };

  const { data, error } = await createServerOnlyClient().rpc("staff_login", {
    p_slug: slug,
    p_pin: pin,
    p_ip: await clientIp(),
  });
  if (error || !data?.ok) {
    const msg =
      data?.error === "bloqueado"
        ? `Demasiados intentos fallidos. Espera ${data.minutes} ${data.minutes === 1 ? "minuto" : "min"}.`
        : errorMessage(data?.error);
    return { ok: false, message: msg };
  }

  // Se suma a las sesiones abiertas de otros negocios; si ya había una de este negocio, la reemplaza.
  const others = (await getBaristaSessions()).filter((s) => s.business.slug !== data.business_slug).map((s) => s.token);
  await saveBaristaTokens(data.token, [data.token, ...others]);
  redirect("/barista");
}

/** Cierra la sesión del negocio en pantalla. Si hay otros negocios abiertos, pasa al siguiente. */
export async function baristaLogout(slug: string) {
  const sessions = await getBaristaSessions();
  const current = sessions.find((s) => s.business.slug === slug) ?? sessions[0];
  if (current) await createAnonClient().rpc("staff_logout", { p_token: current.token });
  const rest = sessions.filter((s) => s !== current).map((s) => s.token);
  await saveBaristaTokens(rest[0] ?? null, rest);
  redirect(rest.length ? "/barista" : slug ? `/b/${slug}` : "/barista");
}

/**
 * Usa la sesión del negocio que muestra la pantalla (`slug`), no la que esté activa: así una pestaña
 * vieja de otro negocio nunca sella con la sesión equivocada.
 */
async function callCardFunction(slug: string, fn: string, args: Record<string, unknown>): Promise<CardActionResult> {
  const token = (await getBaristaSessions()).find((s) => s.business.slug === slug)?.token;
  if (!token) return { ok: false, error: "sesion_invalida", message: errorMessage("sesion_invalida") };
  const { data, error } = await createAnonClient().rpc(fn, { p_token: token, ...args });
  if (error || !data) return { ok: false, error: "desconocido", message: errorMessage(null) };
  return {
    ok: Boolean(data.ok),
    error: data.error,
    message: data.ok ? undefined : errorMessage(data.error),
    card: data.card,
  };
}

/** Busca la tarjeta por lo que leyó el escáner (URL /t/...) o por el código corto. */
export async function lookupCard(slug: string, ref: string) {
  const clean = String(ref ?? "").trim().slice(0, 200);
  if (!clean) return { ok: false, error: "tarjeta_no_existe", message: errorMessage("tarjeta_no_existe") };
  return callCardFunction(slug, "staff_lookup_card", { p_ref: clean });
}

/** Tras un sello o canje, actualiza el pase de Google Wallet sin hacer esperar al equipo. */
function syncWallet(result: CardActionResult) {
  const card = result.card;
  if (result.ok && card) after(() => updateGoogleWalletCard(card));
  return result;
}

export async function addStamp(slug: string, cardId: string) {
  return syncWallet(await callCardFunction(slug, "staff_add_stamp", { p_card_id: cardId }));
}

/** Sin `at` canjea el regalo final; con `at`, el regalo intermedio de ese sello. */
export async function redeemReward(slug: string, cardId: string, at?: number) {
  return syncWallet(
    await callCardFunction(slug, "staff_redeem", { p_card_id: cardId, ...(at ? { p_at: at } : {}) }),
  );
}
