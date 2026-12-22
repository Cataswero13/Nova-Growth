import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BusinessLogo } from "@/components/BusinessLogo";
import { CheckIcon, ChevronDownIcon, PlusIcon } from "@/components/icons";
import { SubmitButton } from "@/components/SubmitButton";
import { getBaristaSessions } from "@/lib/barista";
import { MAX_BARISTA_SESSIONS } from "@/lib/constants";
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

function EnterBusinessForm() {
  return (
    <form action={goToBusiness} className="mt-6 space-y-3">
      <label htmlFor="slug" className="label">Dirección del negocio</label>
      <input id="slug" name="slug" required className="input" placeholder="ej. barberia-el-bigote" autoCapitalize="none" />
      <SubmitButton pendingText="Abriendo…">Continuar</SubmitButton>
    </form>
  );
}

export default async function BaristaPage({ searchParams }: PageProps<"/barista">) {
  const sessions = await getBaristaSessions();
  const session = sessions[0];
  const adding = (await searchParams).agregar === "1";

  if (!session || adding) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
        {session && (
          <Link href="/barista" className="mb-4 text-sm text-muted underline">
            ← Volver a {session.business.name}
          </Link>
        )}
        <h1 className="text-2xl font-bold">{session ? "Entrar a otro negocio" : "Acceso del equipo"}</h1>
        <p className="mt-1 text-muted">
          Abre el enlace que te dio el dueño del negocio o escribe la dirección del negocio (lo que va después de /n/).
          {session && " Los negocios donde ya entraste siguen abiertos."}
        </p>
        <EnterBusinessForm />
      </main>
    );
  }

  const { business } = session;
  const others = sessions.slice(1);
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-10 pt-4">
      <header className="mb-4 flex items-center gap-3">
        <details className="group relative min-w-0 flex-1">
          <summary className="-mx-2 flex cursor-pointer list-none items-center gap-3 rounded-xl px-2 py-1 hover:bg-crema-2 [&::-webkit-details-marker]:hidden">
            <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={44} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1">
                <span className="truncate font-bold leading-tight">{business.name}</span>
                <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted transition group-open:rotate-180" />
              </span>
              <span className="block text-sm text-muted">Atiende: {session.staff_name}</span>
            </span>
          </summary>
          <div className="absolute left-0 z-50 mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-lg">
            <p className="px-4 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-muted">Negocios abiertos</p>
            <div className="flex items-center gap-3 bg-crema px-4 py-2.5" aria-current="true">
              <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={32} />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{business.name}</span>
              <CheckIcon className="h-5 w-5 shrink-0 text-cafe" />
            </div>
            {others.map((s) => (
              <a
                key={s.token}
                href={`/barista/abrir/${s.business.slug}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-crema-2"
              >
                <BusinessLogo name={s.business.name} logoUrl={s.business.logo_url} color={s.business.color} size={32} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{s.business.name}</span>
                  <span className="block truncate text-xs text-muted">Atiende: {s.staff_name}</span>
                </span>
              </a>
            ))}
            {sessions.length < MAX_BARISTA_SESSIONS && (
              <Link
                href="/barista?agregar=1"
                className="flex items-center gap-3 border-t border-line px-4 py-3 font-medium text-cafe hover:bg-crema-2"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full border border-dashed border-cafe/50">
                  <PlusIcon className="h-4 w-4" />
                </span>
                Entrar a otro negocio
              </Link>
            )}
          </div>
        </details>
        <form action={baristaLogout.bind(null, business.slug)}>
          <button type="submit" className="btn btn-ghost btn-sm">Salir</button>
        </form>
      </header>
      <Scanner
        key={business.slug}
        slug={business.slug}
        color={business.color}
        icon={getNiche(business.category, business.category_label).icon}
        baristaLoginUrl={`/b/${business.slug}`}
      />
    </main>
  );
}
