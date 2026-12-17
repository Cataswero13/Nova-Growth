import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasAccess } from "@/lib/billing";
import { isBillingOn } from "@/lib/stripe";
import { BUSINESS_COLUMNS, type Business } from "@/lib/types";

/** Dueño en sesión y su negocio (deduplicado por petición). */
export const getOwnerContext = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, business: null };

  const { data } = await supabase.from("businesses").select(BUSINESS_COLUMNS).eq("owner_id", user.id).maybeSingle();
  return { supabase, user, business: (data as Business | null) ?? null };
});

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
  return { supabase: ctx.supabase, user: ctx.user, business: ctx.business };
}
