/** Plan de WinkCard y reglas de acceso (se usa en servidor y navegador). */
export const PLAN = {
  name: "WinkCard",
  priceMxn: 500,
  trialDays: 30,
} as const;

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "past_due"
  | "unpaid"
  | "canceled"
  | "incomplete"
  | "incomplete_expired"
  | "paused";

export type BillingFields = {
  billing_exempt: boolean;
  subscription_status: SubscriptionStatus | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
};

type AccessFields = Pick<BillingFields, "billing_exempt" | "subscription_status" | "trial_ends_at" | "stripe_subscription_id">;

/**
 * Prueba gratis de la app: empieza sola al crear el negocio (sin tarjeta) y dura
 * PLAN.trialDays. Se distingue de una suscripción de Stripe porque no tiene id.
 */
export function isAppTrial(b: AccessFields) {
  return b.subscription_status === "trialing" && !b.stripe_subscription_id;
}

export function trialActive(b: AccessFields, now = Date.now()) {
  return isAppTrial(b) && !!b.trial_ends_at && new Date(b.trial_ends_at).getTime() > now;
}

/** ¿Puede usar WinkCard? Igual que private.business_has_access en la base de datos. */
export function hasAccess(b: AccessFields, now = Date.now()) {
  if (b.billing_exempt) return true;
  if (isAppTrial(b)) return trialActive(b, now);
  return b.subscription_status === "trialing" || b.subscription_status === "active" || b.subscription_status === "past_due";
}

export const STATUS_TEXT: Record<SubscriptionStatus, string> = {
  trialing: "Prueba gratis",
  active: "Activa",
  past_due: "Pago pendiente",
  unpaid: "Sin pagar",
  canceled: "Cancelada",
  incomplete: "Incompleta",
  incomplete_expired: "Vencida",
  paused: "En pausa",
};

export const formatMxn = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

/** Días completos que faltan (0 si ya pasó). */
export function daysLeft(iso: string | null, now = Date.now()) {
  if (!iso) return 0;
  return Math.max(0, Math.ceil((new Date(iso).getTime() - now) / 86_400_000));
}
