import { brandIcon } from "@/lib/brand-image";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicCard } from "@/lib/types";

const SIZES = [180, 192, 512];

/** Ícono de la tarjeta para la pantalla de inicio: logo y color del negocio. */
export async function GET(request: Request, ctx: RouteContext<"/t/[id]/icono">) {
  const { id } = await ctx.params;
  const s = Number(new URL(request.url).searchParams.get("s"));
  const size = SIZES.includes(s) ? s : 512;
  const { data } = await createAnonClient().rpc("get_card", { p_public_id: id });
  const card = data as PublicCard | null;
  if (!card) return new Response("No encontrada", { status: 404 });
  return brandIcon(card.business, size);
}
