import type { Metadata } from "next";
import { signOut } from "@/app/(auth)/actions";
import { BusinessForm } from "@/components/BusinessForm";
import { requireBusiness } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Ajustes" };

export default async function SettingsPage() {
  const { business, user } = await requireBusiness();
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Ajustes del negocio</h1>
      <section className="panel">
        <BusinessForm mode="edit" initial={business} siteUrl={await getSiteUrl()} />
      </section>
      <section className="panel flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">Sesión iniciada como</p>
          <p className="truncate font-medium">{user.email}</p>
        </div>
        <form action={signOut}>
          <button type="submit" className="btn btn-secondary btn-sm">Cerrar sesión</button>
        </form>
      </section>
    </div>
  );
}
