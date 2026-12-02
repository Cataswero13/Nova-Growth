import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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

/** Para páginas del panel: exige sesión y negocio creado. */
export async function requireBusiness() {
  const ctx = await getOwnerContext();
  if (!ctx.user) redirect("/entrar");
  if (!ctx.business) redirect("/bienvenida");
  return { supabase: ctx.supabase, user: ctx.user, business: ctx.business };
}
