import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { BusinessLogo } from "@/components/BusinessLogo";
import { StampGrid } from "@/components/StampGrid";
import { readableTextOn } from "@/lib/color";
import { cardCookieName } from "@/lib/constants";
import { getNiche } from "@/lib/niches";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness, PublicCard } from "@/lib/types";
import { registerCustomer } from "./actions";
import { SignupForm } from "./SignupForm";

const getBusiness = cache(async (slug: string) => {
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  return ((data as PublicBusiness[] | null) ?? [])[0] ?? null;
});

export async function generateMetadata({ params }: PageProps<"/n/[slug]">): Promise<Metadata> {
  const business = await getBusiness((await params).slug);
  return business
    ? {
        title: `Tarjeta de ${business.name}`,
        description: `Junta sellos en ${business.name}: ${business.reward_text}.`,
        // Manifest propio: si lo agregan a inicio desde aquí, abre este negocio (y su tarjeta), no el panel.
        manifest: `/n/${business.slug}/manifest.webmanifest`,
        icons: { apple: `/n/${business.slug}/icono` },
        appleWebApp: { capable: true, title: business.name },
      }
    : { title: "Negocio no encontrado" };
}

export default async function JoinPage({ params, searchParams }: PageProps<"/n/[slug]">) {
  const { slug } = await params;
  const { nuevo } = await searchParams;
  const business = await getBusiness(slug);
  if (!business) notFound();

  // Si este teléfono ya tiene tarjeta de este negocio, la abrimos directo.
  const saved = (await cookies()).get(cardCookieName(business.slug))?.value;
  if (saved && !nuevo) {
    const { data } = await createAnonClient().rpc("get_card", { p_public_id: saved });
    const card = data as PublicCard | null;
    if (card && card.business.slug === business.slug) redirect(`/t/${card.public_id}`);
  }

  const onColor = readableTextOn(business.color);

  return (
    <main className="mx-auto min-h-dvh max-w-md">
      <header className="px-6 pb-16 pt-10 text-center" style={{ background: business.color, color: onColor }}>
        <BusinessLogo name={business.name} logoUrl={business.logo_url} color={business.color} size={84} className="mx-auto" />
        <h1 className="mt-4 text-2xl font-bold leading-tight">{business.name}</h1>
        <p className="mt-2 text-base opacity-90">
          Junta <strong>{business.stamps_required} sellos</strong> y llévate <strong>{business.reward_text}</strong>.
        </p>
      </header>

      <section className="-mt-10 px-4 pb-10">
        <div className="panel">
          <div className="mx-auto mb-6 max-w-[240px] opacity-90">
            <StampGrid
              filled={0}
              total={business.stamps_required}
              color={business.color}
              size="sm"
              icon={getNiche(business.category, business.category_label).icon}
            />
          </div>
          <h2 className="mb-4 text-lg font-semibold">Crea tu tarjeta en 20 segundos</h2>
          <SignupForm
            action={registerCustomer.bind(null, business.slug)}
            color={business.color}
            defaultCountry={business.country_code}
            businessName={business.name}
          />
        </div>
      </section>
    </main>
  );
}
