import { brandIcon } from "@/lib/brand-image";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicBusiness } from "@/lib/types";

/** Logo cuadrado del negocio (color + logo o iniciales). Lo usa el pase de Google Wallet. */
export async function GET(_request: Request, ctx: RouteContext<"/n/[slug]/icono">) {
  const { slug } = await ctx.params;
  const { data } = await createAnonClient().rpc("get_public_business", { p_slug: slug });
  const business = ((data as PublicBusiness[] | null) ?? [])[0];
  if (!business) return new Response("No encontrado", { status: 404 });
  return brandIcon(business, 660);
}
