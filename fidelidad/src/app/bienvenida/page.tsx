import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BusinessForm } from "@/components/BusinessForm";
import { isAppAdmin } from "@/lib/admin";
import { getOwnerContext } from "@/lib/auth";
import { MAX_BUSINESSES_PER_OWNER } from "@/lib/constants";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "Configura tu negocio" };

/** Alta del primer negocio, o de uno más con `?nuevo=1` (una cuenta puede tener varios). */
export default async function WelcomePage({ searchParams }: PageProps<"/bienvenida">) {
  const { user, business, businesses } = await getOwnerContext();
  if (!user) redirect("/entrar");
  const another = (await searchParams).nuevo === "1";
  if (business && !another) redirect("/panel");
  // Un administrador sin negocio propio va directo a su panel.
  if (!business && !another && (await isAppAdmin())) redirect("/admin");

  if (businesses.length >= MAX_BUSINESSES_PER_OWNER) {
    return (
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="text-2xl font-bold">Llegaste al máximo de negocios</h1>
        <p className="mb-6 mt-1 text-muted">
          Una cuenta puede tener hasta {MAX_BUSINESSES_PER_OWNER} negocios. Escríbenos si necesitas más.
        </p>
        <Link href="/panel" className="btn btn-secondary">
          Volver al panel
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-8">
      {business && (
        <Link href="/panel" className="mb-4 inline-block text-sm text-muted underline">
          ← Volver a {business.name}
        </Link>
      )}
      <h1 className="text-2xl font-bold">{business ? "Agrega otro negocio" : "Configura tu negocio"}</h1>
      <p className="mb-6 mt-1 text-muted">
        {business
          ? "Tendrá su propia tarjeta, QR, clientes y equipo. Cambias de negocio tocando el nombre arriba del panel."
          : "Así se verá la tarjeta que reciben tus clientes. Puedes cambiarlo después."}
      </p>
      <BusinessForm mode="create" siteUrl={await getSiteUrl()} />
    </main>
  );
}
