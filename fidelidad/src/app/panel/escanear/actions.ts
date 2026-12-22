"use server";

import { after } from "next/server";
import type { CardActionResult } from "@/app/barista/actions";
import { errorMessage } from "@/lib/errors";
import { updateGoogleWalletCard } from "@/lib/integrations/wallet/google";
import { createClient } from "@/lib/supabase/server";

/**
 * Acciones del dueño sobre una tarjeta. La base de datos comprueba que el negocio
 * sea del usuario en sesión, así que una pestaña de otro negocio suyo sigue usando el suyo.
 */
async function callOwnerFunction(fn: string, args: Record<string, unknown>): Promise<CardActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "sesion_invalida", message: "Tu sesión terminó. Vuelve a entrar." };
  const { data, error } = await supabase.rpc(fn, args);
  if (error || !data) return { ok: false, error: "desconocido", message: errorMessage(null) };
  const result: CardActionResult = {
    ok: Boolean(data.ok),
    error: data.error,
    message: data.ok ? undefined : errorMessage(data.error),
    card: data.card,
  };
  const card = result.card;
  if (result.ok && card && fn !== "owner_lookup_card") after(() => updateGoogleWalletCard(card));
  return result;
}

export async function ownerLookupCard(businessId: string, ref: string) {
  const clean = String(ref ?? "").trim().slice(0, 200);
  if (!clean) return { ok: false, error: "tarjeta_no_existe", message: errorMessage("tarjeta_no_existe") };
  return callOwnerFunction("owner_lookup_card", { p_business_id: businessId, p_ref: clean });
}

export async function ownerAddStamps(businessId: string, cardId: string, count: number) {
  const n = Math.trunc(Number(count));
  if (!Number.isFinite(n) || n < 1 || n > 50)
    return { ok: false, error: "cantidad_invalida", message: errorMessage("cantidad_invalida") };
  return callOwnerFunction("owner_add_stamps", { p_business_id: businessId, p_card_id: cardId, p_count: n });
}

/** Sin `at` canjea el regalo final; con `at`, el regalo intermedio de ese sello. */
export async function ownerRedeem(businessId: string, cardId: string, at?: number) {
  return callOwnerFunction("owner_redeem", {
    p_business_id: businessId,
    p_card_id: cardId,
    ...(at ? { p_at: at } : {}),
  });
}
