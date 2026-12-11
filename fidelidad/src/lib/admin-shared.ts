import type { SubscriptionStatus } from "@/lib/billing";

/** Tipos y reglas del panel de administrador que también usa el navegador. */
export type AdminBusiness = {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  category_label: string | null;
  color: string;
  logo_url: string | null;
  stamps_required: number;
  reward_text: string;
  created_at: string;
  has_review: boolean;
  owner_email: string;
  owner_last_sign_in: string | null;
  customers: number;
  customers_7d: number;
  stamps_total: number;
  stamps_7d: number;
  stamps_30d: number;
  redemptions: number;
  staff: number;
  last_stamp_at: string | null;
  billing_exempt: boolean;
  subscription_status: SubscriptionStatus | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

export type AdminOverview = {
  generated_at: string;
  totals: {
    businesses: number;
    new_7d: number;
    new_30d: number;
    active_7d: number;
    customers: number;
    stamps_7d: number;
    redemptions: number;
    paying: number;
    trialing: number;
  };
  businesses: AdminBusiness[];
  pending_signups: { email: string; created_at: string; confirmed: boolean }[];
};

export type BusinessStatus = "activo" | "poco" | "nuevo" | "sin-uso" | "inactivo";

export const STATUS_LABEL: Record<BusinessStatus, string> = {
  activo: "Activo",
  poco: "Poco uso",
  nuevo: "Nuevo",
  "sin-uso": "Sin usar",
  inactivo: "Inactivo",
};

const DAY = 86_400_000;

/**
 * Activo: dio sellos en los últimos 7 días. Poco uso: último sello hace 8–30 días.
 * Nuevo: se registró hace menos de 7 días y aún no da sellos. Sin usar: nunca dio
 * sellos. Inactivo: su último sello fue hace más de 30 días.
 */
export function businessStatus(b: AdminBusiness, now = Date.now()): BusinessStatus {
  if (b.stamps_7d > 0) return "activo";
  if (!b.last_stamp_at) return now - new Date(b.created_at).getTime() < 7 * DAY ? "nuevo" : "sin-uso";
  return now - new Date(b.last_stamp_at).getTime() <= 30 * DAY ? "poco" : "inactivo";
}

