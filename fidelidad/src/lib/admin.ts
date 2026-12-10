import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import type { AdminOverview } from "@/lib/admin-shared";

export { businessStatus, STATUS_LABEL } from "@/lib/admin-shared";
export type { AdminBusiness, AdminOverview, BusinessStatus } from "@/lib/admin-shared";

/** ¿El usuario en sesión es administrador de la plataforma? */
export const isAppAdmin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_app_admin");
  return data === true;
});

/** Para páginas de /admin: exige sesión de administrador (a los demás les responde 404). */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/entrar");
  if (!(await isAppAdmin())) notFound();
  return { supabase, user };
}

export async function getAdminOverview() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.rpc("admin_overview");
  if (error || !data) throw new Error(error?.message ?? "No se pudo cargar el panel de administrador.");
  return data as AdminOverview;
}
