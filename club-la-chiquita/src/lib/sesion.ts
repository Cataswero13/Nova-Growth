import "server-only";
import { cookies } from "next/headers";
import { hmac, igualSeguro } from "./seguridad";
import type { Rol } from "./tipos";

// Sesiones firmadas (HMAC-SHA256) en cookies httpOnly. Sin contraseñas guardadas en el navegador.
export type Sesion = { t: "cliente"; id: string; n: string; exp: number } | { t: "personal"; id: string; n: string; rol: Rol; nombre: string; exp: number };

const COOKIE = { cliente: "club_cliente", personal: "club_barra" } as const;
const DURACION = { cliente: 180 * 864e5, personal: 14 * 3600e3 }; // cliente 6 meses · barra un turno largo

export function firmar(datos: object) {
  const cuerpo = Buffer.from(JSON.stringify(datos)).toString("base64url");
  return `${cuerpo}.${hmac(cuerpo)}`;
}
export function leerFirmado<T>(token: string | undefined): T | null {
  if (!token) return null;
  const [cuerpo, firma] = token.split(".");
  if (!cuerpo || !firma || !igualSeguro(hmac(cuerpo), firma)) return null;
  try {
    const datos = JSON.parse(Buffer.from(cuerpo, "base64url").toString()) as T & { exp?: number };
    if (datos.exp && datos.exp < Date.now()) return null;
    return datos;
  } catch {
    return null;
  }
}

const opciones = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: Math.floor(maxAge / 1000),
});

export async function iniciarSesionCliente(miembroId: string, negocioId: string) {
  const exp = Date.now() + DURACION.cliente;
  (await cookies()).set(COOKIE.cliente, firmar({ t: "cliente", id: miembroId, n: negocioId, exp }), opciones(DURACION.cliente));
}
export async function iniciarSesionPersonal(p: { id: string; negocioId: string; rol: Rol; nombre: string }) {
  const exp = Date.now() + DURACION.personal;
  (await cookies()).set(COOKIE.personal, firmar({ t: "personal", id: p.id, n: p.negocioId, rol: p.rol, nombre: p.nombre, exp }), opciones(DURACION.personal));
}

export async function sesionCliente(negocioId: string) {
  const s = leerFirmado<Sesion>((await cookies()).get(COOKIE.cliente)?.value);
  return s?.t === "cliente" && s.n === negocioId ? s : null;
}
export async function sesionPersonal(negocioId: string, roles: Rol[] = ["barista", "dueno"]) {
  const s = leerFirmado<Sesion>((await cookies()).get(COOKIE.personal)?.value);
  return s?.t === "personal" && s.n === negocioId && roles.includes(s.rol) ? s : null;
}
export async function cerrarSesion(tipo: keyof typeof COOKIE) {
  (await cookies()).delete(COOKIE[tipo]);
}
