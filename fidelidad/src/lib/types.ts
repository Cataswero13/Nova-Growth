import type { BillingFields } from "@/lib/billing";

/** Regalo a mitad de la tarjeta: al llegar al sello `at` (antes del regalo final). */
export type MidReward = { at: number; text: string };

/** Máximo de regalos intermedios por tarjeta (igual que en la base de datos). */
export const MAX_MID_REWARDS = 3;

export type Business = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  color: string;
  stamps_required: number;
  reward_text: string;
  mid_rewards: MidReward[];
  timezone: string;
  country_code: string;
  winback_message: string;
  /** Clave del giro (lib/niches) y, si es "otro", el nombre escrito a mano. */
  category: string;
  category_label: string | null;
  /** Enlace para dejar reseña en Google (null = no se pide). */
  review_url: string | null;
  created_at: string;
} & BillingFields;

export const BUSINESS_COLUMNS =
  "id, owner_id, name, slug, logo_url, color, stamps_required, reward_text, mid_rewards, timezone, country_code, winback_message, category, category_label, review_url, created_at, billing_exempt, subscription_status, trial_ends_at, current_period_end, cancel_at_period_end, stripe_customer_id, stripe_subscription_id";

/** Lo que cualquiera puede ver de un negocio (página /n/[slug]). */
export type PublicBusiness = Pick<
  Business,
  "id" | "name" | "slug" | "logo_url" | "color" | "stamps_required" | "reward_text" | "country_code" | "category" | "category_label"
>;

export type CardBranding = Pick<
  Business,
  "name" | "slug" | "logo_url" | "color" | "stamps_required" | "reward_text" | "category" | "category_label"
>;

/** Tarjeta pública /t/[id]. */
export type PublicCard = {
  public_id: string;
  code: string;
  first_name: string;
  stamps_count: number;
  total_redemptions: number;
  last_stamp_at: string | null;
  /** Sellos cuyo regalo intermedio ya se canjeó en esta vuelta. */
  mid_redeemed: number[];
  business: CardBranding & { review_url?: string | null; mid_rewards: MidReward[] };
};

/** Tarjeta tal como la ve el barista tras escanearla. */
export type StaffCardState = {
  card_id: string;
  code: string;
  customer_name: string;
  stamps_count: number;
  stamps_required: number;
  reward_text: string;
  total_stamps: number;
  total_redemptions: number;
  last_stamp_at: string | null;
  can_redeem: boolean;
  mid_rewards: MidReward[];
  mid_redeemed: number[];
  /** Regalos intermedios alcanzados y sin canjear. */
  pending_mid: MidReward[];
  minutes_to_next_stamp: number;
  is_birthday_month: boolean;
};

export type StaffSession = {
  staff_name: string;
  business: CardBranding;
};

export type RiskCustomer = {
  id: string;
  name: string;
  whatsapp: string;
  stamps_count: number;
  visits: number;
  last_visit_at: string;
  days_since: number;
};

export type Dashboard = {
  period_days: number;
  total_customers: number;
  new_this_week: number;
  visits_this_week: number;
  redemptions_this_month: number;
  visits_by_weekday: { day: number; visits: number }[];
  visits_by_hour: { hour: number; visits: number }[];
  top_customers: {
    id: string;
    name: string;
    whatsapp: string;
    visits: number;
    redemptions: number;
    stamps_count: number;
    last_visit_at: string;
  }[];
  at_risk_15: RiskCustomer[];
  at_risk_30: RiskCustomer[];
  recent_activity: { kind: "sello" | "canje"; created_at: string; staff_name: string; customer_name: string }[];
};

/** Resultado de un formulario. `fields` devuelve lo escrito para no borrarlo si hay error. */
export type ActionState = {
  ok: boolean;
  message?: string;
  fields?: Record<string, string>;
  /** A dónde ir con una carga completa de la página (no navegación interna). */
  redirectTo?: string;
} | null;

/** Error de formulario conservando lo que la persona escribió (nunca contraseñas ni PIN). */
export function formError(message: string, formData?: FormData): ActionState {
  const fields: Record<string, string> = {};
  formData?.forEach((value, key) => {
    if (typeof value === "string" && !/password|pin/i.test(key)) fields[key] = value;
  });
  return { ok: false, message, fields };
}
