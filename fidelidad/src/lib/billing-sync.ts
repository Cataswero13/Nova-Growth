import "server-only";
import type Stripe from "stripe";
import { createAnonClient } from "@/lib/supabase/server";

const iso = (s: number | null | undefined) => (s ? new Date(s * 1000).toISOString() : null);

/**
 * Copia el estado de una suscripción de Stripe al negocio (RPC billing_sync,
 * protegida con BILLING_SYNC_TOKEN). Lanza error si no se pudo guardar, para que
 * Stripe reintente el webhook.
 */
export async function syncSubscription(sub: Stripe.Subscription) {
  const businessId = sub.metadata?.business_id;
  if (!businessId) return { skipped: "sin business_id" };
  const token = process.env.BILLING_SYNC_TOKEN;
  if (!token) throw new Error("Falta BILLING_SYNC_TOKEN");

  const periodEnd = Math.max(0, ...sub.items.data.map((i) => i.current_period_end ?? 0)) || null;
  const customer = typeof sub.customer === "string" ? sub.customer : sub.customer.id;

  const { data, error } = await createAnonClient().rpc("billing_sync", {
    p_token: token,
    p_business_id: businessId,
    p_customer_id: customer,
    p_subscription_id: sub.id,
    p_status: sub.status,
    p_trial_ends_at: iso(sub.trial_end),
    p_current_period_end: iso(periodEnd),
    p_cancel_at_period_end: Boolean(sub.cancel_at_period_end || sub.cancel_at),
  });
  if (error) throw new Error(`billing_sync: ${error.message}`);
  return { ok: true, data };
}
