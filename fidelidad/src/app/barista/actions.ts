"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getBaristaToken } from "@/lib/barista";
import { BARISTA_COOKIE, BARISTA_COOKIE_MAX_AGE } from "@/lib/constants";
import { errorMessage } from "@/lib/errors";
import { updateGoogleWalletCard } from "@/lib/integrations/wallet/google";
import { createAnonClient } from "@/lib/supabase/server";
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

  const { data, error } = await createAnonClient().rpc("staff_login", { p_slug: slug, p_pin: pin });
  if (error || !data?.ok) {
    const msg =
      data?.error === "bloqueado"
        ? `Demasiados intentos fallidos. Espera ${data.minutes} min.`
        : errorMessage(data?.error);
    return { ok: false, message: msg };
  }

  (await cookies()).set(BARISTA_COOKIE, data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: BARISTA_COOKIE_MAX_AGE,
    path: "/",
  });
  redirect("/barista");
}

export async function baristaLogout(slug: string) {
  const token = await getBaristaToken();
  if (token) await createAnonClient().rpc("staff_logout", { p_token: token });
  (await cookies()).delete(BARISTA_COOKIE);
  redirect(slug ? `/b/${slug}` : "/barista");
}

async function callCardFunction(fn: string, args: Record<string, unknown>): Promise<CardActionResult> {
  const token = await getBaristaToken();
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
export async function lookupCard(ref: string) {
  const clean = String(ref ?? "").trim().slice(0, 200);
  if (!clean) return { ok: false, error: "tarjeta_no_existe", message: errorMessage("tarjeta_no_existe") };
  return callCardFunction("staff_lookup_card", { p_ref: clean });
}

/** Tras un sello o canje, actualiza el pase de Google Wallet sin hacer esperar al equipo. */
function syncWallet(result: CardActionResult) {
  const card = result.card;
  if (result.ok && card) after(() => updateGoogleWalletCard(card));
  return result;
}

export async function addStamp(cardId: string) {
  return syncWallet(await callCardFunction("staff_add_stamp", { p_card_id: cardId }));
}

export async function redeemReward(cardId: string) {
  return syncWallet(await callCardFunction("staff_redeem", { p_card_id: cardId }));
}
