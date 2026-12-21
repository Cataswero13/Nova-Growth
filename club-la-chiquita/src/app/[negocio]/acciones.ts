"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { TEXTOS, rellenar } from "@/config/textos";
import {
  actualizarPerfil,
  cancelarPedidoCliente,
  codigoQr,
  comprarRegalo,
  crearMiembro,
  crearPedido,
  marcarAvisosLeidos,
  obtenerNegocio,
  solicitarCodigo,
  verificarCodigo,
} from "@/lib/club";
import { almacen } from "@/lib/datos";
import { normalizarTelefono } from "@/lib/reglas";
import { cerrarSesion, firmar, iniciarSesionCliente, leerFirmado, sesionCliente } from "@/lib/sesion";
import type { Tamano } from "@/lib/tipos";
import { enlaceCompartir } from "@/lib/whatsapp";

const COOKIE_REGISTRO = "club_registro";
const COOKIE_VERIFICADO = "club_verificado";

export async function origenPeticion() {
  const h = await headers();
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function negocioOFalla(slug: string) {
  const n = await obtenerNegocio(slug);
  if (!n) throw new Error("Negocio no encontrado");
  return n;
}

async function miembroDeSesion(slug: string) {
  const n = await negocioOFalla(slug);
  const s = await sesionCliente(n.id);
  if (!s) return null;
  const m = await almacen().miembro(s.id);
  return m && m.negocioId === n.id ? { negocio: n, miembro: m } : null;
}

const validarCumple = (c: string | null | undefined) => (c && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(c) ? c : null);

// ───────────── Registro y acceso sin contraseña ─────────────

export interface DatosPedirCodigo {
  telefono: string;
  nombre?: string;
  cumple?: string | null;
  invita?: string | null;
  acepta?: boolean;
}

export async function pedirCodigo(slug: string, d: DatosPedirCodigo) {
  const n = await negocioOFalla(slug);
  if (d.nombre !== undefined) {
    if (d.nombre.trim().length < 2) return { ok: false as const, error: "Escribe tu nombre." };
    if (!d.acepta) return { ok: false as const, error: "Necesitamos tu permiso para guardar tus datos (aviso de privacidad)." };
  }
  const r = await solicitarCodigo(n, d.telefono, await origenPeticion());
  if (!r.ok) return r;
  if (d.nombre !== undefined) {
    // Guarda los datos del registro hasta que confirme su WhatsApp (cookie firmada, 15 minutos).
    (await cookies()).set(
      COOKIE_REGISTRO,
      firmar({
        nombre: d.nombre.trim().slice(0, 80),
        telefono: r.telefono,
        cumple: validarCumple(d.cumple),
        invita: d.invita?.trim().slice(0, 20) || null,
        acepta: true,
        exp: Date.now() + 15 * 60e3,
      }),
      { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 900 },
    );
  }
  return { ok: true as const, telefono: r.telefono, codigoDemo: r.codigoDemo };
}

interface Pendiente {
  nombre: string;
  telefono: string;
  cumple: string | null;
  invita: string | null;
  acepta: boolean;
}

/** Tras validar el WhatsApp: entra si ya es miembro; si no, crea su tarjeta o pide completar datos. */
export async function confirmarAcceso(slug: string, telefono: string, entrada: { codigo?: string; token?: string }) {
  const n = await negocioOFalla(slug);
  const r = await verificarCodigo(n, telefono, entrada);
  if (!r.ok) return r;
  const jar = await cookies();
  if (r.miembro) {
    jar.delete(COOKIE_REGISTRO);
    await iniciarSesionCliente(r.miembro.id, n.id);
    return { ok: true as const, nuevo: false, destino: `/${slug}` };
  }
  const pendiente = leerFirmado<Pendiente>(jar.get(COOKIE_REGISTRO)?.value);
  if (pendiente && pendiente.telefono === r.telefono) {
    const { miembro, nuevo } = await crearMiembro(n, pendiente);
    jar.delete(COOKIE_REGISTRO);
    await iniciarSesionCliente(miembro.id, n.id);
    return { ok: true as const, nuevo, destino: `/${slug}?bienvenida=1` };
  }
  jar.set(COOKIE_VERIFICADO, firmar({ telefono: r.telefono, exp: Date.now() + 20 * 60e3 }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 1200,
  });
  return { ok: true as const, nuevo: true, destino: `/${slug}/unirme?verificado=1` };
}

/** Completa el registro de alguien que ya confirmó su WhatsApp pero no tenía tarjeta. */
export async function completarRegistro(slug: string, d: { nombre: string; cumple: string | null; invita: string | null; acepta: boolean }) {
  const n = await negocioOFalla(slug);
  const jar = await cookies();
  const v = leerFirmado<{ telefono: string }>(jar.get(COOKIE_VERIFICADO)?.value);
  if (!v) return { ok: false as const, error: "Tu verificación venció. Vuelve a pedir tu código." };
  if (d.nombre.trim().length < 2) return { ok: false as const, error: "Escribe tu nombre." };
  if (!d.acepta) return { ok: false as const, error: "Necesitamos tu permiso para guardar tus datos (aviso de privacidad)." };
  const { miembro } = await crearMiembro(n, { nombre: d.nombre, telefono: v.telefono, cumple: validarCumple(d.cumple), invita: d.invita, acepta: true });
  jar.delete(COOKIE_VERIFICADO);
  await iniciarSesionCliente(miembro.id, n.id);
  return { ok: true as const, destino: `/${slug}?bienvenida=1` };
}

export async function salir(slug: string) {
  await cerrarSesion("cliente");
  redirect(`/${slug}/bienvenida`);
}

// ───────────── App del cliente ─────────────

export async function refrescarQr(slug: string) {
  const s = await miembroDeSesion(slug);
  if (!s) return null;
  return { qr: `${await origenPeticion()}/${slug}/m/${codigoQr(s.miembro)}`, en: Date.now() };
}

export async function pedir(slug: string, carrito: { productoId: string; tamano: Tamano | "unico"; cantidad: number }[], minutos: number, nota: string) {
  const s = await miembroDeSesion(slug);
  if (!s) return { ok: false as const, error: "Tu sesión terminó. Vuelve a entrar." };
  const r = await crearPedido(s.negocio, s.miembro, carrito, minutos, nota);
  return r.ok ? { ok: true as const, id: r.pedido.id } : r;
}

export async function cancelarPedido(slug: string, id: string) {
  const s = await miembroDeSesion(slug);
  if (!s) return { ok: false as const };
  return cancelarPedidoCliente(s.negocio, s.miembro.id, id);
}

export async function regalar(slug: string, monto: number, para: string, mensaje: string) {
  const s = await miembroDeSesion(slug);
  if (!s) return { ok: false as const, error: "Tu sesión terminó. Vuelve a entrar." };
  const r = await comprarRegalo(s.negocio, s.miembro, monto, para, mensaje);
  if (!r.ok) return r;
  const enlace = `${await origenPeticion()}/${slug}/regalo/${r.regalo.codigo}`;
  const texto = rellenar(TEXTOS.whatsapp.regalo, {
    de: r.regalo.deNombre,
    monto,
    negocio: s.negocio.config.nombre,
    mensaje: r.regalo.mensaje || "Disfrútalo.",
    codigo: r.regalo.codigo,
    enlace,
  });
  return { ok: true as const, codigo: r.regalo.codigo, enlace, whatsapp: enlaceCompartir(texto) };
}

export async function leerAvisos(slug: string) {
  const s = await miembroDeSesion(slug);
  if (s) await marcarAvisosLeidos(s.miembro.id);
}

export async function guardarPerfil(slug: string, d: { nombre: string; cumple: string | null; aceptaAvisos: boolean }) {
  const s = await miembroDeSesion(slug);
  if (!s) return { ok: false as const, error: "Tu sesión terminó." };
  if (d.nombre.trim().length < 2) return { ok: false as const, error: "Escribe tu nombre." };
  await actualizarPerfil(s.miembro.id, { nombre: d.nombre.trim().slice(0, 80), cumple: validarCumple(d.cumple), aceptaAvisos: d.aceptaAvisos });
  return { ok: true as const };
}

export async function telefonoValido(t: string) {
  return normalizarTelefono(t) !== null;
}
