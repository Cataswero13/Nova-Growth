import { createAnonClient } from "@/lib/supabase/server";
import type { PublicCard } from "@/lib/types";

/** Manifest de la tarjeta: al agregarla a la pantalla de inicio abre directo esta tarjeta. */
export async function GET(_request: Request, ctx: RouteContext<"/t/[id]/manifest.webmanifest">) {
  const { id } = await ctx.params;
  const { data } = await createAnonClient().rpc("get_card", { p_public_id: id });
  const card = data as PublicCard | null;
  if (!card) return new Response("No encontrada", { status: 404 });
  const { business } = card;
  const manifest = {
    id: `/t/${id}`,
    name: `${business.name} · Mi tarjeta`,
    short_name: business.name.length > 12 ? business.name.slice(0, 12).trim() : business.name,
    description: `Tu tarjeta de sellos de ${business.name}`,
    start_url: `/t/${id}`,
    scope: "/",
    display: "standalone",
    background_color: "#faf6f1",
    theme_color: business.color,
    lang: "es",
    icons: [
      { src: `/t/${id}/icono?s=192`, sizes: "192x192", type: "image/png" },
      { src: `/t/${id}/icono?s=512`, sizes: "512x512", type: "image/png" },
    ],
  };
  return Response.json(manifest, {
    headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" },
  });
}
