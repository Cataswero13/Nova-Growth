import { NextResponse, type NextRequest } from "next/server";
import { getBaristaSessions, saveBaristaTokens } from "@/lib/barista";

/** Pone en pantalla otro negocio en el que este dispositivo ya tiene la sesión del equipo abierta. */
export async function GET(request: NextRequest, ctx: RouteContext<"/barista/abrir/[slug]">) {
  const { slug } = await ctx.params;
  const sessions = await getBaristaSessions();
  const target = sessions.find((s) => s.business.slug === slug);
  if (!target) return NextResponse.redirect(new URL(`/b/${encodeURIComponent(slug)}`, request.url));
  await saveBaristaTokens(
    target.token,
    sessions.map((s) => s.token),
  );
  return NextResponse.redirect(new URL("/barista", request.url));
}
