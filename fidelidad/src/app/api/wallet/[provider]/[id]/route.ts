import { getWalletProvider } from "@/lib/integrations/wallet";
import { getSiteUrl } from "@/lib/site";
import { createAnonClient } from "@/lib/supabase/server";
import type { PublicCard } from "@/lib/types";

/** Punto de entrada para Apple/Google Wallet (aún sin proveedores activos → 501). */
export async function GET(_req: Request, ctx: RouteContext<"/api/wallet/[provider]/[id]">) {
  const { provider: providerId, id } = await ctx.params;
  const provider = getWalletProvider(providerId);
  if (!provider) return new Response("Proveedor desconocido", { status: 404 });
  if (!provider.isEnabled()) return new Response(`${provider.label}: próximamente.`, { status: 501 });

  const { data } = await createAnonClient().rpc("get_card", { p_public_id: id });
  if (!data) return new Response("Tarjeta no encontrada", { status: 404 });
  return provider.createPass(data as PublicCard, await getSiteUrl());
}
