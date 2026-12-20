import { miembroActual, obtenerNegocio } from "@/lib/club";
import { walletApple, walletGoogle } from "@/lib/wallet";

// Punto de entrada de Wallet. Responde 501 hasta que se configuren las credenciales.
export async function GET(req: Request, ctx: { params: Promise<{ proveedor: string }> }) {
  const { proveedor } = await ctx.params;
  const slug = new URL(req.url).searchParams.get("negocio") ?? "";
  const n = await obtenerNegocio(slug);
  if (!n || !(await miembroActual(n))) return Response.json({ error: "Sin sesión" }, { status: 401 });
  const activo = proveedor === "apple" ? walletApple() : proveedor === "google" ? walletGoogle() : false;
  if (!activo) return Response.json({ error: "Wallet aún no configurado" }, { status: 501 });
  // [MARCADOR] Aquí se genera el .pkpass (Apple) o el enlace firmado (Google) con paseApple()/objetoGoogle().
  return Response.json({ error: "Pendiente de implementar con credenciales reales" }, { status: 501 });
}
