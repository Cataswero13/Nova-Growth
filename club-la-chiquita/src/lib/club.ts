import "server-only";
import { cache } from "react";
import { CONFIG_LA_CHIQUITA } from "@/config/la-chiquita";
import { PLANTILLAS_AVISO, TEXTOS, rellenar } from "@/config/textos";
import { almacen, esModoDemo } from "./datos";
import { canalBarra, canalMiembro, publicar } from "./envivo";
import {
  diaLocal,
  esSelloDoble,
  estadoTarjeta,
  fechaLocal,
  nivelDe,
  normalizarTelefono,
  primerNombre,
  semanaDeCumple,
  sumaSello,
  visitasUltimoAnio,
} from "./reglas";
import { codigoLegible, codigoNumerico, hmac, idAleatorio, igualSeguro, sha256, uuid, verificarPin } from "./seguridad";
import type { Aviso, ConfigNegocio, EstadoPedido, LineaPedido, Miembro, Negocio, Pedido, Premio, Segmento, Sello, Tamano, TarjetaRegalo } from "./tipos";
import { enviarWhatsApp } from "./whatsapp";
import type { Sesion } from "./sesion";

type SesionPersonal = Extract<Sesion, { t: "personal" }>;
const ahoraISO = () => new Date().toISOString();

// ───────────────────────── Negocio ─────────────────────────

/** Combina la configuración guardada con los valores por defecto (por si se agregan campos nuevos). */
function completarConfig(c: Partial<ConfigNegocio>): ConfigNegocio {
  const base = CONFIG_LA_CHIQUITA;
  return {
    ...base,
    ...c,
    marca: { ...base.marca, ...c.marca, colores: { ...base.marca.colores, ...c.marca?.colores } },
    sellos: { ...base.sellos, ...c.sellos },
    sellosDobles: { ...base.sellosDobles, ...c.sellosDobles },
    cumpleanos: { ...base.cumpleanos, ...c.cumpleanos },
    pedidos: { ...base.pedidos, ...c.pedidos },
    regalos: { ...base.regalos, ...c.regalos },
  };
}

export const obtenerNegocio = cache(async (slug: string): Promise<Negocio | null> => {
  const n = await almacen().negocioPorSlug(slug);
  return n ? { ...n, config: completarConfig(n.config) } : null;
});

export async function guardarConfig(negocio: Negocio, config: ConfigNegocio) {
  await almacen().guardarConfig(negocio.id, completarConfig(config));
}

export function abiertoAhora(config: ConfigNegocio, fecha = new Date()) {
  const p = fechaLocal(fecha, config.zonaHoraria);
  const h = config.horarios.find((x) => x.dia === p.semana);
  if (!h || h.cerrado) return false;
  const hm = `${String(p.hora).padStart(2, "0")}:${String(p.minuto).padStart(2, "0")}`;
  return hm >= h.abre && hm < h.cierra;
}

// ───────────────────────── Vista del cliente ─────────────────────────

export interface VistaMiembro {
  miembro: Miembro;
  tarjeta: ReturnType<typeof estadoTarjeta>;
  /** Fecha de cada sello de la tarjeta actual (para mostrarla al tocar el círculo). */
  sellosTarjeta: { en: string; doble: boolean; origen: Sello["origen"] }[];
  nivel: ReturnType<typeof nivelDe>;
  yaSelloHoy: boolean;
  dobleHoy: boolean;
  premios: Premio[];
  pedidoActivo: Pedido | null;
  avisosSinLeer: number;
  cumpleEstaSemana: boolean;
  totalVisitas: number;
}

export async function vistaMiembro(negocio: Negocio, miembroId: string): Promise<VistaMiembro | null> {
  const a = almacen();
  const miembro = await a.miembro(miembroId);
  if (!miembro || miembro.negocioId !== negocio.id) return null;
  await asegurarCumple(negocio, miembro);
  const [sellos, premios, pedidos, avisos] = await Promise.all([
    a.sellosDe(miembro.id),
    a.premiosDe(miembro.id),
    a.pedidosDe(miembro.id),
    a.avisosDe(miembro.id),
  ]);
  const cfg = negocio.config;
  const ahora = new Date();
  const tarjeta = estadoTarjeta(sellos, cfg.sellos.porTarjeta);
  const nivel = nivelDe(visitasUltimoAnio(sellos, ahora), cfg.niveles);
  const hoy = diaLocal(ahora, cfg.zonaHoraria);

  // Reconstruye qué sellos ocupan la tarjeta actual (los últimos `enTarjeta` sellos).
  const asc = [...sellos].sort((x, y) => x.creadoEn.localeCompare(y.creadoEn));
  const unidades: VistaMiembro["sellosTarjeta"] = [];
  for (const s of asc) for (let i = 0; i < s.cantidad; i++) unidades.push({ en: s.creadoEn, doble: s.cantidad > 1, origen: s.origen });
  const sellosTarjeta = tarjeta.enTarjeta ? unidades.slice(-tarjeta.enTarjeta) : [];

  return {
    miembro,
    tarjeta,
    sellosTarjeta,
    nivel,
    yaSelloHoy: sellos.some((s) => s.tipo === "visita" && s.dia === hoy),
    dobleHoy: esSelloDoble(cfg, nivel.nivel, ahora),
    premios: premios.filter((p) => p.estado === "disponible"),
    pedidoActivo: pedidos.find((p) => ["nuevo", "preparando", "listo"].includes(p.estado)) ?? null,
    avisosSinLeer: avisos.filter((x) => !x.leidoEn).length,
    cumpleEstaSemana: semanaDeCumple(miembro.cumple, ahora, cfg) !== null,
    totalVisitas: sellos.filter((s) => s.tipo === "visita").length,
  };
}

// ───────────────────────── Sellos ─────────────────────────

export type ResultadoSello =
  | { ok: true; cantidad: number; doble: boolean; tarjeta: ReturnType<typeof estadoTarjeta>; premiosNuevos: Premio[] }
  | { ok: false; motivo: "ya-hoy" | "tamano" | "no-existe" };

async function otorgarSello(
  negocio: Negocio,
  miembro: Miembro,
  o: { tipo: Sello["tipo"]; origen: Sello["origen"]; tamano: Tamano | null; personalId: string | null },
): Promise<ResultadoSello> {
  const a = almacen();
  const cfg = negocio.config;
  const ahora = new Date();
  const previos = await a.sellosDe(miembro.id);
  const nivel = nivelDe(visitasUltimoAnio(previos, ahora), cfg.niveles).nivel;
  const doble = o.tipo === "visita" && esSelloDoble(cfg, nivel, ahora);
  const cantidad = doble ? 2 : 1;
  const sello: Sello = {
    id: uuid(),
    negocioId: negocio.id,
    miembroId: miembro.id,
    tipo: o.tipo,
    origen: o.origen,
    cantidad,
    tamano: o.tamano,
    dia: diaLocal(ahora, cfg.zonaHoraria),
    personalId: o.personalId,
    creadoEn: ahora.toISOString(),
  };
  if ((await a.crearSello(sello)) === "duplicado") return { ok: false, motivo: "ya-hoy" };

  const N = cfg.sellos.porTarjeta;
  const antes = previos.reduce((s, x) => s + x.cantidad, 0);
  const despues = antes + cantidad;
  const premiosNuevos: Premio[] = [];
  for (let t = Math.floor(antes / N) + 1; t <= Math.floor(despues / N); t++) {
    for (const pr of cfg.premios.filter((p) => p.activo)) {
      const p: Premio = {
        id: uuid(),
        negocioId: negocio.id,
        miembroId: miembro.id,
        nombre: pr.nombre,
        descripcion: pr.descripcion,
        origen: "tarjeta",
        clave: `tarjeta:${t}:${pr.id}`,
        estado: "disponible",
        creadoEn: ahora.toISOString(),
        canjeadoEn: null,
        personalId: null,
      };
      if ((await a.crearPremio(p)) === "ok") premiosNuevos.push(p);
    }
  }
  if (premiosNuevos.length) {
    await crearAviso(negocio, miembro.id, {
      tipo: "premio",
      titulo: "Completaste tu tarjeta",
      cuerpo: `Ganaste: ${premiosNuevos.map((p) => p.nombre).join(" y ")}. Muestra tu código en caja para canjearlo.`,
    });
  }
  await publicar(canalMiembro(miembro.id), { tipo: "sello", datos: { cantidad, completa: premiosNuevos.length > 0 } });
  return { ok: true, cantidad, doble, tarjeta: estadoTarjeta([...previos, sello], N), premiosNuevos };
}

/** El barista suma el sello de la visita. Valida tamaño y la regla de 1 por día (también en la base). */
export async function sumarSelloEnBarra(negocio: Negocio, personal: SesionPersonal, miembroId: string, tamano: Tamano): Promise<ResultadoSello> {
  const m = await almacen().miembro(miembroId);
  if (!m || m.negocioId !== negocio.id) return { ok: false, motivo: "no-existe" };
  if (!negocio.config.sellos.tamanosQueSuman.includes(tamano)) return { ok: false, motivo: "tamano" };
  const tipo = negocio.config.sellos.unoPorDia ? "visita" : (await yaTieneSelloHoy(negocio, m.id)) ? "bono" : "visita";
  return otorgarSello(negocio, m, { tipo, origen: "barra", tamano, personalId: personal.id });
}

async function yaTieneSelloHoy(negocio: Negocio, miembroId: string) {
  const hoy = diaLocal(new Date(), negocio.config.zonaHoraria);
  return (await almacen().sellosDe(miembroId)).some((s) => s.tipo === "visita" && s.dia === hoy);
}

export async function canjearPremio(negocio: Negocio, personal: SesionPersonal, premioId: string) {
  const a = almacen();
  const p = await a.canjearPremio(premioId, personal.id, ahoraISO());
  if (!p || p.negocioId !== negocio.id) return { ok: false as const };
  await publicar(canalMiembro(p.miembroId), { tipo: "canje", datos: { premio: p.nombre } });
  return { ok: true as const, premio: p };
}

// ───────────────────────── Cumpleaños ─────────────────────────

async function asegurarCumple(negocio: Negocio, m: Miembro) {
  const anio = semanaDeCumple(m.cumple, new Date(), negocio.config);
  if (anio === null) return;
  const bebida = m.bebidaFavorita ?? "Tu bebida favorita";
  const p: Premio = {
    id: uuid(),
    negocioId: negocio.id,
    miembroId: m.id,
    nombre: "Regalo de cumpleaños",
    descripcion: `${bebida}, de regalo. ¡Feliz cumpleaños!`,
    origen: "cumpleanos",
    clave: `cumple:${anio}`,
    estado: "disponible",
    creadoEn: ahoraISO(),
    canjeadoEn: null,
    personalId: null,
  };
  if ((await almacen().crearPremio(p)) === "ok") {
    await crearAviso(negocio, m.id, {
      tipo: "cumpleanos",
      titulo: `Feliz cumpleaños, ${primerNombre(m.nombre)}`,
      cuerpo: `Esta semana tu ${bebida.toLowerCase()} va por nuestra cuenta. Muestra tu código en caja.`,
    });
  }
}

// ───────────────────────── Avisos ─────────────────────────

async function crearAviso(
  negocio: Negocio,
  miembroId: string,
  a: Pick<Aviso, "tipo" | "titulo" | "cuerpo"> & { enlace?: string | null; campanaId?: string | null },
) {
  await almacen().crearAvisos([
    {
      id: uuid(),
      negocioId: negocio.id,
      miembroId,
      tipo: a.tipo,
      titulo: a.titulo,
      cuerpo: a.cuerpo,
      enlace: a.enlace ?? null,
      creadoEn: ahoraISO(),
      leidoEn: null,
      campanaId: a.campanaId ?? null,
    },
  ]);
  await publicar(canalMiembro(miembroId), { tipo: "aviso" });
}

export async function avisosDe(negocio: Negocio, miembroId: string) {
  return almacen().avisosDe(miembroId);
}
export async function marcarAvisosLeidos(miembroId: string) {
  await almacen().marcarAvisosLeidos(miembroId, ahoraISO());
}

// ───────────────────────── Acceso sin contraseña ─────────────────────────

export interface DatosRegistro {
  nombre: string;
  telefono: string;
  cumple: string | null;
  invita: string | null;
  acepta: boolean;
}

/** Envía un código de 6 dígitos y un enlace mágico por WhatsApp. */
export async function solicitarCodigo(negocio: Negocio, telefonoEntrada: string, origen: string) {
  const telefono = normalizarTelefono(telefonoEntrada);
  if (!telefono) return { ok: false as const, error: "Revisa tu WhatsApp: deben ser 10 dígitos." };
  const a = almacen();
  if ((await a.contar(`codigo:${negocio.id}:${telefono}`, 600)) > 4)
    return { ok: false as const, error: "Pediste varios códigos seguidos. Espera unos minutos y vuelve a intentar." };
  const codigo = codigoNumerico(6);
  const token = idAleatorio(24);
  await a.guardarCodigo({
    negocioId: negocio.id,
    telefono,
    codigoHash: sha256(`${negocio.id}:${telefono}:${codigo}`),
    enlaceHash: sha256(token),
    expira: new Date(Date.now() + 10 * 60e3).toISOString(),
    intentos: 0,
  });
  const enlace = `${origen}/${negocio.slug}/entrar/enlace?t=${token}&w=${encodeURIComponent(telefono)}`;
  await enviarWhatsApp({
    para: telefono,
    tipo: "codigo",
    texto: rellenar(TEXTOS.whatsapp.codigo, { codigo, club: negocio.config.nombreClub, enlace }),
    variables: [codigo],
  });
  return { ok: true as const, telefono, codigoDemo: esModoDemo ? codigo : null };
}

export async function verificarCodigo(negocio: Negocio, telefono: string, entrada: { codigo?: string; token?: string }) {
  const a = almacen();
  const c = await a.codigo(negocio.id, telefono);
  if (!c || new Date(c.expira) < new Date()) return { ok: false as const, error: "El código venció. Pide uno nuevo." };
  if (c.intentos >= 5) return { ok: false as const, error: "Demasiados intentos. Pide un código nuevo." };
  const bien = entrada.token
    ? igualSeguro(sha256(entrada.token), c.enlaceHash)
    : !!entrada.codigo && igualSeguro(sha256(`${negocio.id}:${telefono}:${entrada.codigo.trim()}`), c.codigoHash);
  if (!bien) {
    await a.sumarIntentoCodigo(negocio.id, telefono);
    return { ok: false as const, error: "Ese código no coincide. Revisa el mensaje de WhatsApp." };
  }
  await a.borrarCodigo(negocio.id, telefono);
  const miembro = await a.miembroPor(negocio.id, "telefono", telefono);
  return { ok: true as const, telefono, miembro };
}

/** Crea al miembro con su sello de bienvenida (y el de invitación, si trae código). */
export async function crearMiembro(negocio: Negocio, d: DatosRegistro) {
  const a = almacen();
  const cfg = negocio.config;
  const base =
    primerNombre(d.nombre)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z]/g, "")
      .toUpperCase()
      .slice(0, 6) || "CLUB";
  const invitador = d.invita ? await a.miembroPor(negocio.id, "codigoInvitacion", d.invita.trim()) : null;
  let m: Miembro | null = null;
  for (let intento = 0; intento < 5 && !m; intento++) {
    const nuevo: Miembro = {
      id: uuid(),
      negocioId: negocio.id,
      nombre: d.nombre.trim().slice(0, 80),
      telefono: d.telefono,
      cumple: d.cumple,
      codigoInvitacion: `${base}-${codigoLegible(2 + intento)}`,
      invitadoPor: invitador?.id ?? null,
      codigoCorto: codigoLegible(6),
      qrId: idAleatorio(12),
      bebidaFavorita: null,
      aceptaAvisos: d.acepta,
      creadoEn: ahoraISO(),
    };
    const r = await a.crearMiembro(nuevo);
    if (r === "ok") m = nuevo;
    else if (await a.miembroPor(negocio.id, "telefono", d.telefono))
      return { miembro: (await a.miembroPor(negocio.id, "telefono", d.telefono))!, nuevo: false };
  }
  if (!m) throw new Error("No se pudo crear el miembro");

  if (cfg.sellos.selloDeBienvenida) await otorgarSello(negocio, m, { tipo: "bono", origen: "bienvenida", tamano: null, personalId: null });
  await crearAviso(negocio, m.id, {
    tipo: "bienvenida",
    titulo: `Bienvenida al ${cfg.nombreClub}`,
    cuerpo: cfg.sellos.selloDeBienvenida
      ? `Tu primer sello ya está en tu tarjeta. Te faltan ${cfg.sellos.porTarjeta - 1} para tu café gratis.`
      : "Muestra tu código en caja en cada compra.",
  });
  if (invitador && cfg.sellos.selloPorInvitar) {
    await otorgarSello(negocio, m, { tipo: "bono", origen: "invitacion", tamano: null, personalId: null });
    await otorgarSello(negocio, invitador, { tipo: "bono", origen: "invitacion", tamano: null, personalId: null });
    await crearAviso(negocio, invitador.id, {
      tipo: "promo",
      titulo: `${primerNombre(m.nombre)} se unió con tu código`,
      cuerpo: "Ganaste un sello extra. Gracias por invitar.",
    });
  }
  return { miembro: m, nuevo: true };
}

export async function actualizarPerfil(miembroId: string, cambios: { nombre?: string; cumple?: string | null; aceptaAvisos?: boolean }) {
  await almacen().actualizarMiembro(miembroId, cambios);
}

// ───────────────────────── Personal (barra y dueño) ─────────────────────────

export async function entrarConPin(negocio: Negocio, pin: string, ip: string) {
  const a = almacen();
  if ((await a.contar(`pin:${negocio.id}:${ip}`, 600)) > 6) return { ok: false as const, error: "Demasiados intentos. Espera 10 minutos." };
  const personal = (await a.personal(negocio.id)).filter((p) => p.activo);
  const p = personal.find((x) => verificarPin(pin, x.pinHash));
  if (!p) return { ok: false as const, error: "PIN incorrecto." };
  return { ok: true as const, personal: p };
}

// ───────────────────────── Código QR dinámico ─────────────────────────
// El QR cambia cada minuto: una captura de pantalla vieja no sirve para sumar sellos.

const VENTANA_MS = 60_000;
export function codigoQr(m: Miembro, ahora = Date.now()) {
  const v = Math.floor(ahora / VENTANA_MS);
  return `${m.qrId}.${v}.${hmac(`qr:${m.qrId}:${v}`).slice(0, 10)}`;
}
function leerQr(texto: string) {
  const crudo = decodeURIComponent(texto.trim().split("/").pop() ?? "");
  const [qrId, v, firma] = crudo.split(".");
  if (!qrId || !v || !firma) return null;
  const ventana = Number(v);
  const actual = Math.floor(Date.now() / VENTANA_MS);
  if (!Number.isFinite(ventana) || Math.abs(actual - ventana) > 3) return { qrId, vencido: true };
  return igualSeguro(hmac(`qr:${qrId}:${ventana}`).slice(0, 10), firma) ? { qrId, vencido: false } : null;
}

export type ResultadoBusqueda = { tipo: "miembro"; miembro: Miembro } | { tipo: "lista"; miembros: Miembro[] } | { tipo: "vencido" } | { tipo: "nada" };

/** La barra busca por QR escaneado, código corto de 6 letras, WhatsApp o nombre. */
export async function buscarMiembro(negocio: Negocio, texto: string): Promise<ResultadoBusqueda> {
  const a = almacen();
  const t = texto.trim();
  if (!t) return { tipo: "nada" };
  if (t.includes(".") && (t.includes("/m/") || t.split(".").length === 3)) {
    const qr = leerQr(t);
    if (!qr) return { tipo: "nada" };
    if (qr.vencido) return { tipo: "vencido" };
    const m = await a.miembroPor(negocio.id, "qrId", qr.qrId);
    return m ? { tipo: "miembro", miembro: m } : { tipo: "nada" };
  }
  if (/^[A-Za-z0-9]{6}$/.test(t)) {
    const m = await a.miembroPor(negocio.id, "codigoCorto", t);
    if (m) return { tipo: "miembro", miembro: m };
  }
  const tel = normalizarTelefono(t);
  if (tel) {
    const m = await a.miembroPor(negocio.id, "telefono", tel);
    if (m) return { tipo: "miembro", miembro: m };
  }
  const q = t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const digitos = t.replace(/\D/g, "");
  const todos = await a.miembros(negocio.id);
  const encontrados = todos.filter((m) => {
    const nombre = m.nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return nombre.includes(q) || (digitos.length >= 4 && m.telefono.endsWith(digitos));
  });
  if (encontrados.length === 1) return { tipo: "miembro", miembro: encontrados[0] };
  return encontrados.length ? { tipo: "lista", miembros: encontrados.slice(0, 8) } : { tipo: "nada" };
}

// ───────────────────────── Pedidos ─────────────────────────

const SIGUIENTE: Record<EstadoPedido, EstadoPedido[]> = {
  nuevo: ["preparando", "cancelado"],
  preparando: ["listo", "cancelado"],
  listo: ["entregado"],
  entregado: [],
  cancelado: [],
};

export async function crearPedido(
  negocio: Negocio,
  miembro: Miembro,
  carrito: { productoId: string; tamano: Tamano | "unico"; cantidad: number }[],
  minutos: number,
  nota: string,
) {
  const cfg = negocio.config;
  if (!cfg.pedidos.activo) return { ok: false as const, error: "Los pedidos por la app están pausados por ahora." };
  if (!esModoDemo && !abiertoAhora(cfg)) return { ok: false as const, error: "Ahora estamos cerrados. Vuelve en nuestro horario." };
  if (!cfg.pedidos.tiemposMinutos.includes(minutos)) return { ok: false as const, error: "Elige cuándo pasas." };
  if (!carrito.length || carrito.length > 20) return { ok: false as const, error: "Tu pedido está vacío." };
  const lineas: LineaPedido[] = [];
  for (const it of carrito) {
    const p = cfg.menu.find((x) => x.id === it.productoId && x.disponible);
    const precio = p?.precios[it.tamano];
    const cantidad = Math.floor(it.cantidad);
    if (!p || !precio || cantidad < 1 || cantidad > 10) return { ok: false as const, error: "Algo de tu pedido ya no está disponible." };
    lineas.push({ productoId: p.id, nombre: p.nombre, tamano: it.tamano, cantidad, precio, esCafe: p.esCafe });
  }
  const a = almacen();
  const pendiente = (await a.pedidosDe(miembro.id)).find((p) => ["nuevo", "preparando"].includes(p.estado));
  if (pendiente) return { ok: false as const, error: `Ya tienes el pedido ${pendiente.folio} en preparación.` };

  const ahora = new Date();
  const hoy = diaLocal(ahora, cfg.zonaHoraria);
  const deHoy = (await a.pedidosDelNegocio(negocio.id, new Date(ahora.getTime() - 864e5).toISOString())).filter(
    (p) => diaLocal(new Date(p.creadoEn), cfg.zonaHoraria) === hoy,
  );
  const pedido: Pedido = {
    id: uuid(),
    negocioId: negocio.id,
    miembroId: miembro.id,
    folio: `A-${String(deHoy.length + 1).padStart(2, "0")}`,
    lineas,
    total: lineas.reduce((s, l) => s + l.precio * l.cantidad, 0),
    recogerEn: new Date(ahora.getTime() + minutos * 60e3).toISOString(),
    nota: nota.trim().slice(0, 140),
    estado: "nuevo",
    creadoEn: ahora.toISOString(),
    actualizadoEn: ahora.toISOString(),
    entregadoEn: null,
  };
  await a.crearPedido(pedido);
  await publicar(canalBarra(negocio.id), { tipo: "pedido-nuevo", datos: { folio: pedido.folio } });
  await publicar(canalMiembro(miembro.id), { tipo: "pedido", datos: { estado: "nuevo" } });
  return { ok: true as const, pedido };
}

export async function cambiarEstadoPedido(negocio: Negocio, personal: SesionPersonal, pedidoId: string, estado: EstadoPedido) {
  const a = almacen();
  const p = await a.pedido(pedidoId);
  if (!p || p.negocioId !== negocio.id || !SIGUIENTE[p.estado].includes(estado)) return { ok: false as const };
  const en = ahoraISO();
  const act = await a.actualizarPedido(p.id, { estado, actualizadoEn: en, entregadoEn: estado === "entregado" ? en : null });
  if (!act) return { ok: false as const };
  const m = await a.miembro(p.miembroId);
  let sello: ResultadoSello | null = null;
  if (m && estado === "listo") {
    await crearAviso(negocio, m.id, { tipo: "pedido", titulo: `Tu pedido ${p.folio} está listo`, cuerpo: "Pasa a la barra: ya te espera." });
    await enviarWhatsApp({
      para: m.telefono,
      tipo: "aviso",
      texto: rellenar(TEXTOS.whatsapp.pedidoListo, { nombre: primerNombre(m.nombre), folio: p.folio, negocio: negocio.config.nombre }),
      variables: [primerNombre(m.nombre), p.folio],
    });
  }
  if (m && estado === "entregado") {
    // El sello se suma solo al entregar, si incluye un café mediano o jumbo.
    const cafe = p.lineas.find((l) => sumaSello(negocio.config, l.tamano, l.esCafe));
    if (cafe) sello = await otorgarSello(negocio, m, { tipo: "visita", origen: "pedido", tamano: cafe.tamano as Tamano, personalId: personal.id });
    await actualizarFavorita(m);
  }
  if (m && estado === "cancelado") {
    await crearAviso(negocio, m.id, {
      tipo: "pedido",
      titulo: `Cancelamos tu pedido ${p.folio}`,
      cuerpo: "Lo sentimos. Acércate a la barra y con gusto te ayudamos.",
    });
  }
  await publicar(canalMiembro(p.miembroId), { tipo: "pedido", datos: { estado } });
  await publicar(canalBarra(negocio.id), { tipo: "pedido", datos: { folio: p.folio, estado } });
  return { ok: true as const, pedido: act, sello };
}

export async function cancelarPedidoCliente(negocio: Negocio, miembroId: string, pedidoId: string) {
  const a = almacen();
  const p = await a.pedido(pedidoId);
  if (!p || p.miembroId !== miembroId || p.estado !== "nuevo") return { ok: false as const };
  await a.actualizarPedido(p.id, { estado: "cancelado", actualizadoEn: ahoraISO() });
  await publicar(canalBarra(negocio.id), { tipo: "pedido", datos: { folio: p.folio, estado: "cancelado" } });
  return { ok: true as const };
}

async function actualizarFavorita(m: Miembro) {
  const pedidos = await almacen().pedidosDe(m.id);
  const cuenta = new Map<string, number>();
  for (const p of pedidos.filter((x) => x.estado === "entregado"))
    for (const l of p.lineas.filter((x) => x.esCafe)) cuenta.set(l.nombre, (cuenta.get(l.nombre) ?? 0) + l.cantidad);
  const fav = [...cuenta.entries()].sort((x, y) => y[1] - x[1])[0]?.[0];
  if (fav && fav !== m.bebidaFavorita) await almacen().actualizarMiembro(m.id, { bebidaFavorita: fav });
}

export async function pedidoDeMiembro(negocio: Negocio, miembroId: string, pedidoId: string) {
  const p = await almacen().pedido(pedidoId);
  return p && p.miembroId === miembroId && p.negocioId === negocio.id ? p : null;
}

export async function colaDePedidos(negocio: Negocio) {
  const desde = new Date(Date.now() - 18 * 3600e3).toISOString();
  const pedidos = (await almacen().pedidosDelNegocio(negocio.id, desde)).filter((p) => p.estado !== "cancelado");
  const ids = [...new Set(pedidos.map((p) => p.miembroId))];
  const miembros = await Promise.all(ids.map((id) => almacen().miembro(id)));
  const nombres = new Map(miembros.filter(Boolean).map((m) => [m!.id, m!.nombre]));
  return pedidos
    .filter((p) => p.estado !== "entregado" || (p.entregadoEn && Date.now() - new Date(p.entregadoEn).getTime() < 30 * 60e3))
    .map((p) => ({ ...p, cliente: nombres.get(p.miembroId) ?? "Cliente" }))
    .sort((x, y) => x.creadoEn.localeCompare(y.creadoEn));
}

// ───────────────────────── Tarjetas de regalo ─────────────────────────

export async function comprarRegalo(negocio: Negocio, miembro: Miembro, monto: number, paraNombre: string, mensaje: string) {
  if (!negocio.config.regalos.montos.includes(monto)) return { ok: false as const, error: "Elige un monto." };
  const para = paraNombre.trim().slice(0, 40);
  if (!para) return { ok: false as const, error: "¿Para quién es?" };
  // [MARCADOR] Pago simulado en el MVP. Aquí se conectará Stripe / Mercado Pago / Clip.
  const t: TarjetaRegalo = {
    id: uuid(),
    negocioId: negocio.id,
    codigo: `LC-${codigoLegible(4)}-${codigoLegible(4)}`,
    monto,
    saldo: monto,
    deMiembroId: miembro.id,
    deNombre: primerNombre(miembro.nombre),
    paraNombre: para,
    mensaje: mensaje.trim().slice(0, 200),
    movimientos: [{ monto, en: ahoraISO(), personalId: null }],
    creadoEn: ahoraISO(),
  };
  await almacen().crearRegalo(t);
  return { ok: true as const, regalo: t };
}

export async function regaloPorCodigo(negocio: Negocio, codigo: string) {
  return almacen().regaloPorCodigo(negocio.id, codigo.trim().toUpperCase());
}

export async function cobrarConRegalo(negocio: Negocio, personal: SesionPersonal, codigo: string, monto: number) {
  if (!(monto > 0) || monto > 5000) return { ok: false as const, error: "Monto no válido." };
  const t = await regaloPorCodigo(negocio, codigo);
  if (!t) return { ok: false as const, error: "No encontramos esa tarjeta de regalo." };
  if (t.saldo < monto) return { ok: false as const, error: `Saldo insuficiente: quedan $${t.saldo}.` };
  const r = await almacen().cobrarRegalo(t.id, { monto: -Math.round(monto * 100) / 100, en: ahoraISO(), personalId: personal.id });
  return r ? { ok: true as const, regalo: r } : { ok: false as const, error: "No se pudo cobrar. Intenta de nuevo." };
}

// ───────────────────────── Campañas (avisos del dueño) ─────────────────────────

export interface ResumenCliente {
  miembro: Miembro;
  visitas: number;
  visitasAnio: number;
  enTarjeta: number;
  ultimaVisita: string | null;
  nivel: string;
  nivelId: string;
  premiosDisponibles: number;
  gastoApp: number;
}

export async function resumenClientes(negocio: Negocio): Promise<ResumenCliente[]> {
  const a = almacen();
  const [miembros, sellos, premios, pedidos] = await Promise.all([
    a.miembros(negocio.id),
    a.sellosDelNegocio(negocio.id),
    a.premiosDelNegocio(negocio.id),
    a.pedidosDelNegocio(negocio.id),
  ]);
  const cfg = negocio.config;
  const porMiembro = new Map<string, Sello[]>();
  for (const s of sellos) (porMiembro.get(s.miembroId) ?? porMiembro.set(s.miembroId, []).get(s.miembroId)!).push(s);
  const ahora = new Date();
  return miembros.map((m) => {
    const ss = porMiembro.get(m.id) ?? [];
    const visitas = ss.filter((s) => s.tipo === "visita");
    const va = visitasUltimoAnio(ss, ahora);
    const nv = nivelDe(va, cfg.niveles).nivel;
    return {
      miembro: m,
      visitas: visitas.length,
      visitasAnio: va,
      enTarjeta: estadoTarjeta(ss, cfg.sellos.porTarjeta).enTarjeta,
      ultimaVisita: visitas.reduce<string | null>((u, s) => (!u || s.creadoEn > u ? s.creadoEn : u), null),
      nivel: nv.nombre,
      nivelId: nv.id,
      premiosDisponibles: premios.filter((p) => p.miembroId === m.id && p.estado === "disponible").length,
      gastoApp: pedidos.filter((p) => p.miembroId === m.id && p.estado === "entregado").reduce((s, p) => s + p.total, 0),
    };
  });
}

export function filtrarSegmento(clientes: ResumenCliente[], seg: Segmento, cfg: ConfigNegocio) {
  const ahora = new Date();
  return clientes.filter((c) => {
    if (seg.tipo === "todos") return true;
    if (seg.tipo === "inactivos") {
      const ref = c.ultimaVisita ?? c.miembro.creadoEn;
      return ahora.getTime() - new Date(ref).getTime() >= seg.dias * 864e5;
    }
    if (seg.tipo === "nivel") return c.nivelId === seg.nivelId;
    return semanaDeCumple(c.miembro.cumple, ahora, { ...cfg, cumpleanos: { ...cfg.cumpleanos, activo: true, diasAntes: 7, diasDespues: 7 } }) !== null;
  });
}

export async function enviarCampana(negocio: Negocio, plantillaId: string, titulo: string, cuerpo: string, seg: Segmento) {
  if (!PLANTILLAS_AVISO.some((p) => p.id === plantillaId) && plantillaId !== "libre") return { ok: false as const, error: "Plantilla no válida." };
  if (!titulo.trim() || !cuerpo.trim()) return { ok: false as const, error: "Escribe el título y el mensaje." };
  const clientes = filtrarSegmento(await resumenClientes(negocio), seg, negocio.config).filter((c) => c.miembro.aceptaAvisos);
  const a = almacen();
  const en = ahoraISO();
  const campanaId = uuid();
  await a.crearCampana({
    id: campanaId,
    negocioId: negocio.id,
    plantilla: plantillaId,
    titulo: titulo.slice(0, 80),
    cuerpo: cuerpo.slice(0, 300),
    segmento: seg,
    destinatarios: clientes.length,
    creadoEn: en,
  });
  const N = negocio.config.sellos.porTarjeta;
  const vars = (c: ResumenCliente) => ({ nombre: primerNombre(c.miembro.nombre), negocio: negocio.config.nombreCorto, faltan: N - c.enTarjeta });
  await a.crearAvisos(
    clientes.map((c) => ({
      id: uuid(),
      negocioId: negocio.id,
      miembroId: c.miembro.id,
      tipo: plantillaId === "te-extranamos" ? "te-extranamos" : plantillaId === "cumpleanos" ? "cumpleanos" : "promo",
      titulo: rellenar(titulo, vars(c)),
      cuerpo: rellenar(cuerpo, vars(c)),
      enlace: null,
      creadoEn: en,
      leidoEn: null,
      campanaId,
    })),
  );
  // Aviso por WhatsApp. En modo de prueba se imprime en consola.
  for (const c of clientes) {
    await enviarWhatsApp({
      para: c.miembro.telefono,
      tipo: "aviso",
      texto: `${rellenar(titulo, vars(c))}\n${rellenar(cuerpo, vars(c))}`,
      variables: [rellenar(titulo, vars(c)), rellenar(cuerpo, vars(c))],
    });
    await publicar(canalMiembro(c.miembro.id), { tipo: "aviso" });
  }
  return { ok: true as const, destinatarios: clientes.length };
}

export async function historialCliente(negocio: Negocio, miembroId: string) {
  const a = almacen();
  const m = await a.miembro(miembroId);
  if (!m || m.negocioId !== negocio.id) return null;
  const [sellos, premios, pedidos, regalos] = await Promise.all([a.sellosDe(m.id), a.premiosDe(m.id), a.pedidosDe(m.id), a.regalosDe(m.id)]);
  const invitador = m.invitadoPor ? await a.miembro(m.invitadoPor) : null;
  const personal = new Map((await a.personal(negocio.id)).map((p) => [p.id, p.nombre]));
  return { miembro: m, sellos, premios, pedidos, regalos, invitador, personal: Object.fromEntries(personal) };
}

export async function reiniciarDemo() {
  if (!esModoDemo) return { ok: false as const };
  await almacen().reiniciarDemo();
  return { ok: true as const };
}

/** Miembro con sesión activa en este negocio (o null si no hay sesión o ya no existe). */
export async function miembroActual(negocio: Negocio) {
  const { sesionCliente } = await import("./sesion");
  const s = await sesionCliente(negocio.id);
  if (!s) return null;
  const m = await almacen().miembro(s.id);
  return m && m.negocioId === negocio.id ? m : null;
}
