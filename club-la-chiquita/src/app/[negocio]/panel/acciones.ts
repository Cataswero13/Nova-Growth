"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PLANTILLAS_AVISO } from "@/config/textos";
import { enviarCampana, filtrarSegmento, guardarConfig, obtenerNegocio, resumenClientes } from "@/lib/club";
import { cerrarSesion, sesionPersonal } from "@/lib/sesion";
import type { ConfigNegocio, Segmento } from "@/lib/tipos";

async function duenoDe(slug: string) {
  const n = await obtenerNegocio(slug);
  if (!n) throw new Error("Negocio no encontrado");
  const s = await sesionPersonal(n.id, ["dueno"]);
  if (!s) throw new Error("Tu sesión terminó. Vuelve a entrar con tu PIN.");
  return { n, s };
}

function segmentoValido(seg: Segmento, niveles: string[]): Segmento {
  if (seg.tipo === "inactivos") return { tipo: "inactivos", dias: Math.min(365, Math.max(7, Math.round(seg.dias) || 14)) };
  if (seg.tipo === "nivel" && niveles.includes(seg.nivelId)) return seg;
  if (seg.tipo === "cumpleaneros") return seg;
  return { tipo: "todos" };
}

export async function contarSegmento(slug: string, seg: Segmento) {
  const { n } = await duenoDe(slug);
  const s = segmentoValido(
    seg,
    n.config.niveles.map((x) => x.id),
  );
  const lista = filtrarSegmento(await resumenClientes(n), s, n.config);
  return { total: lista.length, conAvisos: lista.filter((c) => c.miembro.aceptaAvisos).length, ejemplo: lista[0]?.miembro.nombre ?? null };
}

export async function mandarCampana(slug: string, d: { plantilla: string; titulo: string; cuerpo: string; segmento: Segmento }) {
  try {
    const { n } = await duenoDe(slug);
    if (d.plantilla !== "libre" && !PLANTILLAS_AVISO.some((p) => p.id === d.plantilla)) return { ok: false as const, error: "Plantilla no válida." };
    const r = await enviarCampana(
      n,
      d.plantilla,
      d.titulo,
      d.cuerpo,
      segmentoValido(
        d.segmento,
        n.config.niveles.map((x) => x.id),
      ),
    );
    revalidatePath(`/${slug}/panel/avisos`);
    return r;
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "No se pudo enviar." };
  }
}

/** Valida y guarda la configuración. Lo que no se toca queda igual. */
export async function guardarConfiguracion(slug: string, cfg: ConfigNegocio) {
  try {
    const { n } = await duenoDe(slug);
    const c = structuredClone(cfg);
    const errores: string[] = [];
    if (!c.nombre.trim()) errores.push("El nombre del negocio no puede quedar vacío.");
    c.sellos.porTarjeta = Math.round(c.sellos.porTarjeta);
    if (c.sellos.porTarjeta < 4 || c.sellos.porTarjeta > 20 || c.sellos.porTarjeta % 2)
      errores.push("Los sellos por tarjeta deben ser un número par entre 4 y 20.");
    if (!c.sellos.tamanosQueSuman.length) errores.push("Elige al menos un tamaño que sume sello.");
    if (!c.premios.some((p) => p.activo)) errores.push("Deja al menos un premio activo.");
    if (c.premios.some((p) => !p.nombre.trim())) errores.push("Cada premio necesita nombre.");
    c.niveles.sort((a, b) => a.visitasMinimas - b.visitasMinimas);
    if (c.niveles[0]?.visitasMinimas !== 0) errores.push("El primer nivel debe empezar en 0 visitas.");
    if (c.menu.some((p) => !p.nombre.trim())) errores.push("Cada producto del menú necesita nombre.");
    for (const p of c.menu)
      for (const v of Object.values(p.precios)) if (!(typeof v === "number" && v >= 0 && v < 10000)) errores.push(`Revisa el precio de ${p.nombre}.`);
    for (const h of c.horarios)
      if (!h.cerrado && !(h.abre < h.cierra)) errores.push("Revisa los horarios: la hora de cierre debe ser después de la de apertura.");
    for (const color of Object.values(c.marca.colores)) if (!/^#[0-9a-fA-F]{6}$/.test(color)) errores.push("Los colores deben tener formato #RRGGBB.");
    if (c.marca.logoUrl && !/^(https:\/\/|\/|data:image\/(png|jpeg|webp|svg\+xml);base64,)/.test(c.marca.logoUrl)) errores.push("El logo debe ser una imagen.");
    if (c.marca.logoUrl && c.marca.logoUrl.length > 400_000) errores.push("El logo pesa demasiado. Usa una imagen de menos de 300 KB.");
    if (errores.length) return { ok: false as const, error: [...new Set(errores)].join(" ") };
    await guardarConfig(n, c);
    revalidatePath(`/${slug}`, "layout");
    return { ok: true as const };
  } catch (e) {
    return { ok: false as const, error: e instanceof Error ? e.message : "No se pudo guardar." };
  }
}

export async function salirPanel(slug: string) {
  await cerrarSesion("personal");
  redirect(`/${slug}/panel`);
}
