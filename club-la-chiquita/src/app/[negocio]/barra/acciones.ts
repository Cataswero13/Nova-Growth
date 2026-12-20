"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  buscarMiembro,
  canjearPremio,
  cambiarEstadoPedido,
  cobrarConRegalo,
  colaDePedidos,
  entrarConPin,
  obtenerNegocio,
  regaloPorCodigo,
  sumarSelloEnBarra,
  vistaMiembro,
} from "@/lib/club";
import { haceCuanto } from "@/lib/reglas";
import { cerrarSesion, iniciarSesionPersonal, sesionPersonal } from "@/lib/sesion";
import type { EstadoPedido, Negocio, Tamano } from "@/lib/tipos";

async function personalDe(slug: string) {
  const n = await obtenerNegocio(slug);
  if (!n) throw new Error("Negocio no encontrado");
  const s = await sesionPersonal(n.id);
  if (!s) throw new Error("Tu sesión de barra terminó. Vuelve a entrar con tu PIN.");
  return { n, s };
}

export async function entrarBarra(slug: string, pin: string) {
  const n = await obtenerNegocio(slug);
  if (!n) return { ok: false as const, error: "Negocio no encontrado" };
  if (!/^\d{4,8}$/.test(pin)) return { ok: false as const, error: "El PIN son solo números." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const r = await entrarConPin(n, pin, ip);
  if (!r.ok) return r;
  await iniciarSesionPersonal({ id: r.personal.id, negocioId: n.id, rol: r.personal.rol, nombre: r.personal.nombre });
  return { ok: true as const, rol: r.personal.rol };
}

export async function salirBarra(slug: string) {
  await cerrarSesion("personal");
  redirect(`/${slug}/barra`);
}

export interface FichaCliente {
  id: string;
  nombre: string;
  nivel: string;
  enTarjeta: number;
  porTarjeta: number;
  tarjetasCompletas: number;
  sellos: { en: string; doble: boolean; origen: string }[];
  yaSelloHoy: boolean;
  dobleHoy: boolean;
  premios: { id: string; nombre: string; descripcion: string }[];
  cumpleEstaSemana: boolean;
  visitas: number;
  bebidaFavorita: string | null;
  desde: string;
}

async function ficha(n: Negocio, id: string): Promise<FichaCliente | null> {
  const v = await vistaMiembro(n, id);
  if (!v) return null;
  return {
    id: v.miembro.id,
    nombre: v.miembro.nombre,
    nivel: v.nivel.nivel.nombre,
    enTarjeta: v.tarjeta.enTarjeta,
    porTarjeta: v.tarjeta.porTarjeta,
    tarjetasCompletas: v.tarjeta.tarjetasCompletas,
    sellos: v.sellosTarjeta,
    yaSelloHoy: v.yaSelloHoy,
    dobleHoy: v.dobleHoy,
    premios: v.premios.map((p) => ({ id: p.id, nombre: p.nombre, descripcion: p.descripcion })),
    cumpleEstaSemana: v.cumpleEstaSemana,
    visitas: v.totalVisitas,
    bebidaFavorita: v.miembro.bebidaFavorita,
    desde: haceCuanto(v.miembro.creadoEn),
  };
}

export type RespuestaBusqueda =
  | { tipo: "ficha"; ficha: FichaCliente }
  | { tipo: "lista"; miembros: { id: string; nombre: string; telefono: string }[] }
  | { tipo: "vencido" }
  | { tipo: "nada" }
  | { tipo: "error"; error: string };

export async function buscar(slug: string, texto: string): Promise<RespuestaBusqueda> {
  try {
    const { n } = await personalDe(slug);
    const r = await buscarMiembro(n, texto.slice(0, 300));
    if (r.tipo === "miembro") {
      const f = await ficha(n, r.miembro.id);
      return f ? { tipo: "ficha", ficha: f } : { tipo: "nada" };
    }
    if (r.tipo === "lista")
      return { tipo: "lista", miembros: r.miembros.map((m) => ({ id: m.id, nombre: m.nombre, telefono: `•••• ${m.telefono.slice(-4)}` })) };
    return r;
  } catch (e) {
    return { tipo: "error", error: e instanceof Error ? e.message : "Error" };
  }
}

export async function abrirFicha(slug: string, id: string) {
  const { n } = await personalDe(slug);
  return ficha(n, id);
}

export async function sumarSello(slug: string, miembroId: string, tamano: Tamano) {
  const { n, s } = await personalDe(slug);
  const r = await sumarSelloEnBarra(n, s, miembroId, tamano);
  const f = await ficha(n, miembroId);
  if (!r.ok) return { ok: false as const, motivo: r.motivo, ficha: f };
  return { ok: true as const, cantidad: r.cantidad, doble: r.doble, premiosNuevos: r.premiosNuevos.map((p) => p.nombre), ficha: f };
}

export async function canjear(slug: string, premioId: string, miembroId: string) {
  const { n, s } = await personalDe(slug);
  const r = await canjearPremio(n, s, premioId);
  return { ok: r.ok, premio: r.ok ? r.premio.nombre : null, ficha: await ficha(n, miembroId) };
}

export async function avanzarPedido(slug: string, pedidoId: string, estado: EstadoPedido) {
  const { n, s } = await personalDe(slug);
  const r = await cambiarEstadoPedido(n, s, pedidoId, estado);
  return { ok: r.ok, sello: r.ok && r.sello?.ok ? r.sello.cantidad : 0 };
}

export async function cola(slug: string) {
  const { n } = await personalDe(slug);
  return colaDePedidos(n);
}

export async function consultarRegalo(slug: string, codigo: string) {
  const { n } = await personalDe(slug);
  const t = await regaloPorCodigo(n, codigo);
  return t
    ? { ok: true as const, codigo: t.codigo, saldo: t.saldo, monto: t.monto, para: t.paraNombre, de: t.deNombre }
    : { ok: false as const, error: "No encontramos esa tarjeta. Revisa el código." };
}

export async function cobrarRegalo(slug: string, codigo: string, monto: number) {
  const { n, s } = await personalDe(slug);
  const r = await cobrarConRegalo(n, s, codigo, monto);
  return r.ok ? { ok: true as const, saldo: r.regalo.saldo } : r;
}
