import { manifestResponse, appManifest } from "@/lib/manifest";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness } from "@/lib/types";

/**
 * Registro de clientes de un negocio. Si lo agregan a inicio desde aquí, abre este negocio (que los
 * manda directo a su tarjeta si ya tienen una), nunca el panel de dueños que trae el manifest general.
 */
export async function GET(_request: Request, ctx: RouteContext<"/n/[slug]/manifest.webmanifest">) {
  const { slug } = await ctx.params;
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  const business = ((data as PublicBusiness[] | null) ?? [])[0];
  if (!business) return new Response("No encontrado", { status: 404 });
  return manifestResponse({
    ...appManifest({
      id: `/n/${business.slug}`,
      name: `${business.name} · Mi tarjeta`,
      shortName: business.name.slice(0, 12).trim(),
      startUrl: `/n/${business.slug}`,
    }),
    icons: [{ src: `/n/${business.slug}/icono`, sizes: "660x660", type: "image/png" }],
  });
}
