import "server-only";
import { headers } from "next/headers";

/**
 * IP del visitante. En Vercel, x-forwarded-for la pone la propia plataforma (el
 * primer valor es el cliente) y x-real-ip también; no las puede falsear el navegador.
 */
export async function clientIp(): Promise<string | null> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0];
  return ip?.trim() || null;
}
