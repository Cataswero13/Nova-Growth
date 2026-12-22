import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasAccess } from "@/lib/billing";
import { ACTIVE_BUSINESS_COOKIE } from "@/lib/constants";
import { isBillingOn } from "@/lib/stripe";
import { BUSINESS_COLUMNS, type Business } from "@/lib/types";

/**
 * Dueño en sesión, todos sus negocios y el que tiene abierto (deduplicado por petición).
 * El negocio abierto se guarda en una cookie; si no hay o ya no es suyo, se usa el primero que creó.
 */
export const getOwnerContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, business: null, businesses: [] as Business[] };

  const { data } = await supabase
    .from("businesses")
    .select(BUSINESS_COLUMNS)
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true });
  const businesses = (data as Business[] | null) ?? [];
  const activeId = (await cookies()).get(ACTIVE_BUSINESS_COOKIE)?.value;
  const business = businesses.find((b) => b.id === activeId) ?? businesses[0] ?? null;
  return { supabase, user, business, businesses };
});

/** Respuesta cuando una pestaña vieja intenta guardar en un negocio que ya no es el abierto. */
export const SWITCHED_BUSINESS_MESSAGE = "Cambiaste de negocio en otra pestaña. Recarga la página para ver el negocio abierto.";

/** ¿La pestaña que manda la acción muestra el negocio que está abierto? (si no manda id, se asume que sí). */
export function isSameBusiness(business: { id: string }, sentId: unknown) {
  return sentId === null || sentId === undefined || sentId === "" || sentId === business.id;
}

/**
 * Para páginas y acciones del panel: exige sesión, negocio creado y suscripción
 * vigente (o cortesía). Sin suscripción manda a /panel/suscripcion, salvo que se
 * pida `allowUnpaid` (la propia página de suscripción y el marco del panel).
 */
export async function requireBusiness(opts: { allowUnpaid?: boolean } = {}) {
  const ctx = await getOwnerContext();
  if (!ctx.user) redirect("/entrar");
  if (!ctx.business) redirect("/bienvenida");
  if (!opts.allowUnpaid && isBillingOn() && !hasAccess(ctx.business)) redirect("/panel/suscripcion");
  return { supabase: ctx.supabase, user: ctx.user, business: ctx.business, businesses: ctx.businesses };
}
