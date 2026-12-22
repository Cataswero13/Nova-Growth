import type { Metadata } from "next";
import { CopyButton } from "@/components/CopyButton";
import { requireBusiness } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";
import { NewStaffForm, StaffList } from "./StaffManager";

export const metadata: Metadata = { title: "Equipo" };

export default async function TeamPage() {
  const { supabase, business } = await requireBusiness();
  const { data: staff } = await supabase
    .from("staff")
    .select("id, name, active, created_at")
    .eq("business_id", business.id)
    .order("created_at");
  const baristaUrl = `${await getSiteUrl()}/b/${business.slug}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Equipo</h1>
        <p className="text-sm text-muted">Tu equipo solo puede dar sellos y canjear. No ve tus clientes ni el panel.</p>
      </div>

      <section className="panel space-y-3">
        <h2 className="font-bold">Acceso para tu equipo</h2>
        <p className="text-sm text-muted">
          Abre este enlace en el celular o tablet de tu negocio y entra con el PIN. La sesión dura un turno (14 h).
        </p>
        <div className="flex items-center gap-2 rounded-xl bg-crema-2 p-2 pl-3">
          <code className="min-w-0 flex-1 truncate text-sm">{baristaUrl}</code>
          <CopyButton text={baristaUrl} />
        </div>
      </section>

      <section className="panel">
        <h2 className="mb-2 font-bold">Quién da sellos</h2>
        <StaffList staff={staff ?? []} />
      </section>

      <section className="panel">
        <h2 className="mb-3 font-bold">Agregar a alguien</h2>
        <NewStaffForm businessId={business.id} />
      </section>
    </div>
  );
}
