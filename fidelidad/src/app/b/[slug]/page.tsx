import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { BusinessLogo } from "@/components/BusinessLogo";
import { getBaristaSessions } from "@/lib/barista";
import { getNiche, staffSingular } from "@/lib/niches";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness } from "@/lib/types";
import { baristaLogin } from "../../barista/actions";
import { PinPad } from "./PinPad";

export async function generateMetadata({ params }: PageProps<"/b/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: "Acceso del equipo",
    robots: { index: false },
    manifest: `/b/${slug}/manifest.webmanifest`,
    appleWebApp: { capable: true, title: "Equipo" },
  };
}

export default async function BaristaLoginPage({ params }: PageProps<"/b/[slug]">) {
  const { slug } = await params;
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  const business = ((data as PublicBusiness[] | null) ?? [])[0];
  if (!business) notFound();

  // Si este dispositivo ya tiene la sesión de este negocio, la pone en pantalla sin pedir el PIN.
  const sessions = await getBaristaSessions();
  if (sessions[0]?.business.slug === business.slug) redirect("/barista");
  if (sessions.some((s) => s.business.slug === business.slug)) redirect(`/barista/abrir/${business.slug}`);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={72} className="mx-auto" />
        <h1 className="mt-3 text-xl font-bold">{business.name}</h1>
        <p className="text-muted">Escribe tu PIN de {staffSingular(getNiche(business.category, business.category_label))}</p>
      </div>
      <PinPad action={baristaLogin.bind(null, business.slug)} color={business.color} />
    </main>
  );
}
