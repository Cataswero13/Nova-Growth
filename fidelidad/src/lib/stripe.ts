import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Cliente de Stripe, o null si falta STRIPE_SECRET_KEY (el cobro queda apagado). */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.startsWith("sk_")) return null;
  client ??= new Stripe(key, { appInfo: { name: "WinkCard" }, httpClient: Stripe.createFetchHttpClient() });
  return client;
}

export const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID ?? "";
export const STRIPE_PORTAL_CONFIG = process.env.STRIPE_PORTAL_CONFIG || undefined;

/** El cobro está prendido cuando hay llave de Stripe y precio configurados. */
export function isBillingOn() {
  return getStripe() !== null && STRIPE_PRICE_ID.startsWith("price_");
}
