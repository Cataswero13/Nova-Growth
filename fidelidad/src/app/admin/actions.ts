"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";

/** Da o quita la cortesía (usar WinkCard sin pagar) a un negocio. */
export async function setBillingExempt(businessId: string, exempt: boolean) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.rpc("admin_set_billing_exempt", { p_business_id: businessId, p_exempt: exempt });
  if (error) throw new Error("No se pudo cambiar la cortesía.");
  revalidatePath("/admin");
}
