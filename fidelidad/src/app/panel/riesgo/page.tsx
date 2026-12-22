import type { Metadata } from "next";
import { requireBusiness } from "@/lib/auth";
import type { Dashboard } from "@/lib/types";
import { RiskList } from "./RiskList";

export const metadata: Metadata = { title: "Clientes en riesgo" };

export default async function RiskPage() {
  const { supabase, business } = await requireBusiness();
  const { data, error } = await supabase.rpc("owner_dashboard", { p_business_id: business.id });
  if (error || !data) throw new Error(error?.message ?? "No se pudo cargar la lista.");
  const d = data as Dashboard;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Clientes en riesgo</h1>
        <p className="text-sm text-muted">
          Clientes que no han venido en un tiempo. Escríbeles por WhatsApp desde tu teléfono con un mensaje
          personalizado.
        </p>
      </div>
      <RiskList
        groups={{ "15": d.at_risk_15, "30": d.at_risk_30 }}
        template={business.winback_message}
        business={{
          id: business.id,
          name: business.name,
          stamps_required: business.stamps_required,
          reward_text: business.reward_text,
          timezone: business.timezone,
        }}
      />
    </div>
  );
}
