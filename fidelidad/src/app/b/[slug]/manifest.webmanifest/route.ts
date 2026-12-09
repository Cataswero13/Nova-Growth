import { manifestResponse, sellitoManifest } from "@/lib/manifest";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness } from "@/lib/types";

/** Acceso del equipo de un negocio: desde la pantalla de inicio abre su PIN (o el escáner si ya entró). */
export async function GET(_request: Request, ctx: RouteContext<"/b/[slug]/manifest.webmanifest">) {
  const { slug } = await ctx.params;
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  const business = ((data as PublicBusiness[] | null) ?? [])[0];
  if (!business) return new Response("No encontrado", { status: 404 });
  return manifestResponse(
    sellitoManifest({
      id: `/b/${business.slug}`,
      name: `${business.name} · Equipo`,
      shortName: business.name.slice(0, 12),
      startUrl: `/b/${business.slug}`,
    }),
  );
}
