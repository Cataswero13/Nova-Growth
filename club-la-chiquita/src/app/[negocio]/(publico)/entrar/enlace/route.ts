import { NextResponse } from "next/server";
import { confirmarAcceso } from "../../../acciones";

// Enlace mágico que llega por WhatsApp: entra con un toque.
export async function GET(req: Request, ctx: { params: Promise<{ negocio: string }> }) {
  const { negocio } = await ctx.params;
  const url = new URL(req.url);
  const token = url.searchParams.get("t") ?? "";
  const tel = url.searchParams.get("w") ?? "";
  const r = await confirmarAcceso(negocio, tel, { token });
  if (!r.ok) return NextResponse.redirect(new URL(`/${negocio}/entrar?error=enlace`, url));
  return NextResponse.redirect(new URL(r.destino, url));
}
