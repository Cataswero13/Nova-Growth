import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BusinessForm } from "@/components/BusinessForm";
import { isAppAdmin } from "@/lib/admin";
import { getOwnerContext } from "@/lib/auth";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Configura tu negocio" };

export default async function WelcomePage() {
  const { user, business } = await getOwnerContext();
  if (!user) redirect("/entrar");
  if (business) redirect("/panel");
  // Un administrador sin negocio propio va directo a su panel.
  if (await isAppAdmin()) redirect("/admin");

  return (
    <main className="mx-auto max-w-md px-4 py-8">
      <h1 className="text-2xl font-bold">Configura tu negocio</h1>
      <p className="mb-6 mt-1 text-muted">Así se verá la tarjeta que reciben tus clientes. Puedes cambiarlo después.</p>
      <BusinessForm mode="create" siteUrl={await getSiteUrl()} />
    </main>
  );
}
