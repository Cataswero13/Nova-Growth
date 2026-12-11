import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BusinessLogo } from "@/components/BusinessLogo";
import { SubmitButton } from "@/components/SubmitButton";
import { getBaristaSession } from "@/lib/barista";
import { getNiche } from "@/lib/niches";
import { slugify } from "@/lib/slug";
import { baristaLogout } from "./actions";
import { Scanner } from "./Scanner";

export const metadata: Metadata = {
  title: "Equipo",
  robots: { index: false },
  manifest: "/barista/manifest.webmanifest",
  appleWebApp: { capable: true, title: "WinkCard Equipo" },
};

async function goToBusiness(formData: FormData) {
  "use server";
  const slug = slugify(String(formData.get("slug") ?? ""));
  if (slug) redirect(`/b/${slug}`);
}

export default async function BaristaPage() {
  const session = await getBaristaSession();

  if (!session) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
        <h1 className="text-2xl font-bold">Acceso del equipo</h1>
        <p className="mt-1 text-muted">
          Abre el enlace que te dio el dueño del negocio o escribe la dirección del negocio (lo que va después de /n/).
        </p>
        <form action={goToBusiness} className="mt-6 space-y-3">
          <label htmlFor="slug" className="label">Dirección del negocio</label>
          <input id="slug" name="slug" required className="input" placeholder="ej. barberia-el-bigote" autoCapitalize="none" />
          <SubmitButton pendingText="Abriendo…">Continuar</SubmitButton>
        </form>
      </main>
    );
  }

  const { business } = session;
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-10 pt-4">
      <header className="mb-4 flex items-center gap-3">
        <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold leading-tight">{business.name}</p>
          <p className="text-sm text-muted">Atiende: {session.staff_name}</p>
        </div>
        <form action={baristaLogout.bind(null, business.slug)}>
          <button type="submit" className="btn btn-ghost btn-sm">Salir</button>
        </form>
      </header>
      <Scanner
        color={business.color}
        icon={getNiche(business.category, business.category_label).icon}
        baristaLoginUrl={`/b/${business.slug}`}
      />
    </main>
  );
}
