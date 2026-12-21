// Producción: Postgres en Supabase. Solo se usa desde el servidor con la clave secreta;
// la clave pública no puede leer ninguna tabla (RLS sin políticas).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Almacen } from "./almacen";
import { generarDemo, DEMO } from "./demo";
import type { Aviso, Campana, CodigoAcceso, Miembro, Negocio, Pedido, Personal, Premio, Sello, TarjetaRegalo } from "../tipos";

type Fila = Record<string, unknown>;

let cliente: SupabaseClient | null = null;
export function supabaseServidor() {
  if (!cliente) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY.");
    cliente = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return cliente;
}
const db = () => supabaseServidor();

function falla(error: { message: string; code?: string } | null): asserts error is null {
  if (error) throw new Error(`Base de datos: ${error.message}`);
}

/** Supabase devuelve como máximo 1000 filas por consulta: pagina hasta traer todo. */
async function todas(consulta: (desde: number, hasta: number) => PromiseLike<{ data: Fila[] | null; error: { message: string } | null }>) {
  const filas: Fila[] = [];
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await consulta(desde, desde + 999);
    falla(error);
    filas.push(...(data ?? []));
    if (!data || data.length < 1000) return filas;
  }
}

// ---------- Mapeo snake_case ↔ camelCase ----------
const aNegocio = (f: Fila): Negocio => ({ id: f.id as string, slug: f.slug as string, config: f.config as Negocio["config"], creadoEn: f.creado_en as string });
const aMiembro = (f: Fila): Miembro => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  nombre: f.nombre as string,
  telefono: f.telefono as string,
  cumple: (f.cumple as string) ?? null,
  codigoInvitacion: f.codigo_invitacion as string,
  invitadoPor: (f.invitado_por as string) ?? null,
  codigoCorto: f.codigo_corto as string,
  qrId: f.qr_id as string,
  bebidaFavorita: (f.bebida_favorita as string) ?? null,
  aceptaAvisos: f.acepta_avisos as boolean,
  creadoEn: f.creado_en as string,
});
const deMiembro = (m: Miembro) => ({
  id: m.id,
  negocio_id: m.negocioId,
  nombre: m.nombre,
  telefono: m.telefono,
  cumple: m.cumple,
  codigo_invitacion: m.codigoInvitacion,
  invitado_por: m.invitadoPor,
  codigo_corto: m.codigoCorto,
  qr_id: m.qrId,
  bebida_favorita: m.bebidaFavorita,
  acepta_avisos: m.aceptaAvisos,
  creado_en: m.creadoEn,
});
const aSello = (f: Fila): Sello => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  miembroId: f.miembro_id as string,
  tipo: f.tipo as Sello["tipo"],
  origen: f.origen as Sello["origen"],
  cantidad: f.cantidad as number,
  tamano: (f.tamano as Sello["tamano"]) ?? null,
  dia: f.dia as string,
  personalId: (f.personal_id as string) ?? null,
  creadoEn: f.creado_en as string,
});
const deSello = (s: Sello) => ({
  id: s.id,
  negocio_id: s.negocioId,
  miembro_id: s.miembroId,
  tipo: s.tipo,
  origen: s.origen,
  cantidad: s.cantidad,
  tamano: s.tamano,
  dia: s.dia,
  personal_id: s.personalId,
  creado_en: s.creadoEn,
});
const aPremio = (f: Fila): Premio => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  miembroId: f.miembro_id as string,
  nombre: f.nombre as string,
  descripcion: f.descripcion as string,
  origen: f.origen as Premio["origen"],
  clave: f.clave as string,
  estado: f.estado as Premio["estado"],
  creadoEn: f.creado_en as string,
  canjeadoEn: (f.canjeado_en as string) ?? null,
  personalId: (f.personal_id as string) ?? null,
});
const dePremio = (p: Premio) => ({
  id: p.id,
  negocio_id: p.negocioId,
  miembro_id: p.miembroId,
  nombre: p.nombre,
  descripcion: p.descripcion,
  origen: p.origen,
  clave: p.clave,
  estado: p.estado,
  creado_en: p.creadoEn,
  canjeado_en: p.canjeadoEn,
  personal_id: p.personalId,
});
const aPedido = (f: Fila): Pedido => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  miembroId: f.miembro_id as string,
  folio: f.folio as string,
  lineas: f.lineas as Pedido["lineas"],
  total: Number(f.total),
  recogerEn: f.recoger_en as string,
  nota: f.nota as string,
  estado: f.estado as Pedido["estado"],
  creadoEn: f.creado_en as string,
  actualizadoEn: f.actualizado_en as string,
  entregadoEn: (f.entregado_en as string) ?? null,
});
const dePedido = (p: Pedido) => ({
  id: p.id,
  negocio_id: p.negocioId,
  miembro_id: p.miembroId,
  folio: p.folio,
  lineas: p.lineas,
  total: p.total,
  recoger_en: p.recogerEn,
  nota: p.nota,
  estado: p.estado,
  creado_en: p.creadoEn,
  actualizado_en: p.actualizadoEn,
  entregado_en: p.entregadoEn,
});
const aAviso = (f: Fila): Aviso => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  miembroId: f.miembro_id as string,
  tipo: f.tipo as Aviso["tipo"],
  titulo: f.titulo as string,
  cuerpo: f.cuerpo as string,
  enlace: (f.enlace as string) ?? null,
  creadoEn: f.creado_en as string,
  leidoEn: (f.leido_en as string) ?? null,
  campanaId: (f.campana_id as string) ?? null,
});
const deAviso = (a: Aviso) => ({
  id: a.id,
  negocio_id: a.negocioId,
  miembro_id: a.miembroId,
  tipo: a.tipo,
  titulo: a.titulo,
  cuerpo: a.cuerpo,
  enlace: a.enlace,
  creado_en: a.creadoEn,
  leido_en: a.leidoEn,
  campana_id: a.campanaId,
});
const aCampana = (f: Fila): Campana => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  plantilla: f.plantilla as string,
  titulo: f.titulo as string,
  cuerpo: f.cuerpo as string,
  segmento: f.segmento as Campana["segmento"],
  destinatarios: f.destinatarios as number,
  creadoEn: f.creado_en as string,
});
const deCampana = (c: Campana) => ({
  id: c.id,
  negocio_id: c.negocioId,
  plantilla: c.plantilla,
  titulo: c.titulo,
  cuerpo: c.cuerpo,
  segmento: c.segmento,
  destinatarios: c.destinatarios,
  creado_en: c.creadoEn,
});
const aRegalo = (f: Fila): TarjetaRegalo => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  codigo: f.codigo as string,
  monto: Number(f.monto),
  saldo: Number(f.saldo),
  deMiembroId: (f.de_miembro_id as string) ?? null,
  deNombre: f.de_nombre as string,
  paraNombre: f.para_nombre as string,
  mensaje: f.mensaje as string,
  creadoEn: f.creado_en as string,
  movimientos: ((f.regalo_movimientos as Fila[]) ?? [])
    .map((m) => ({ monto: Number(m.monto), en: m.en as string, personalId: (m.personal_id as string) ?? null }))
    .sort((a, b) => a.en.localeCompare(b.en)),
});
const aPersonal = (f: Fila): Personal => ({
  id: f.id as string,
  negocioId: f.negocio_id as string,
  nombre: f.nombre as string,
  rol: f.rol as Personal["rol"],
  pinHash: f.pin_hash as string,
  activo: f.activo as boolean,
});
const aCodigo = (f: Fila): CodigoAcceso => ({
  negocioId: f.negocio_id as string,
  telefono: f.telefono as string,
  codigoHash: f.codigo_hash as string,
  enlaceHash: f.enlace_hash as string,
  expira: f.expira as string,
  intentos: f.intentos as number,
});

const CAMPOS = { telefono: "telefono", codigoInvitacion: "codigo_invitacion", codigoCorto: "codigo_corto", qrId: "qr_id" } as const;

export const almacenSupabase: Almacen = {
  modo: "supabase",

  async negocioPorSlug(slug) {
    const { data, error } = await db().from("negocios").select().eq("slug", slug).maybeSingle();
    falla(error);
    return data ? aNegocio(data) : null;
  },
  async negocio(id) {
    const { data, error } = await db().from("negocios").select().eq("id", id).maybeSingle();
    falla(error);
    return data ? aNegocio(data) : null;
  },
  async guardarConfig(id, config) {
    const { error } = await db().from("negocios").update({ config }).eq("id", id);
    falla(error);
  },

  async miembro(id) {
    const { data, error } = await db().from("miembros").select().eq("id", id).maybeSingle();
    falla(error);
    return data ? aMiembro(data) : null;
  },
  async miembroPor(negocioId, campo, valor) {
    const col = CAMPOS[campo];
    const v = campo === "codigoCorto" || campo === "codigoInvitacion" ? valor.toUpperCase() : valor;
    const { data, error } = await db().from("miembros").select().eq("negocio_id", negocioId).eq(col, v).maybeSingle();
    falla(error);
    return data ? aMiembro(data) : null;
  },
  async miembros(negocioId) {
    return (await todas((a, b) => db().from("miembros").select().eq("negocio_id", negocioId).order("creado_en").range(a, b))).map(aMiembro);
  },
  async crearMiembro(m) {
    const { error } = await db().from("miembros").insert(deMiembro(m));
    if (error?.code === "23505") return "duplicado";
    falla(error);
    return "ok";
  },
  async actualizarMiembro(id, c) {
    const cambios: Fila = {};
    if (c.nombre !== undefined) cambios.nombre = c.nombre;
    if (c.cumple !== undefined) cambios.cumple = c.cumple;
    if (c.bebidaFavorita !== undefined) cambios.bebida_favorita = c.bebidaFavorita;
    if (c.aceptaAvisos !== undefined) cambios.acepta_avisos = c.aceptaAvisos;
    const { error } = await db().from("miembros").update(cambios).eq("id", id);
    falla(error);
  },

  async sellosDe(miembroId) {
    return (await todas((a, b) => db().from("sellos").select().eq("miembro_id", miembroId).order("creado_en", { ascending: false }).range(a, b))).map(aSello);
  },
  async sellosDelNegocio(negocioId, desde) {
    return (
      await todas((a, b) => {
        let q = db().from("sellos").select().eq("negocio_id", negocioId);
        if (desde) q = q.gte("creado_en", desde);
        return q.order("creado_en", { ascending: false }).range(a, b);
      })
    ).map(aSello);
  },
  async crearSello(s) {
    const { error } = await db().from("sellos").insert(deSello(s));
    if (error?.code === "23505") return "duplicado";
    falla(error);
    return "ok";
  },

  async premiosDe(miembroId) {
    const { data, error } = await db().from("premios").select().eq("miembro_id", miembroId).order("creado_en", { ascending: false });
    falla(error);
    return (data ?? []).map(aPremio);
  },
  async premiosDelNegocio(negocioId) {
    return (await todas((a, b) => db().from("premios").select().eq("negocio_id", negocioId).range(a, b))).map(aPremio);
  },
  async crearPremio(p) {
    const { error } = await db().from("premios").insert(dePremio(p));
    if (error?.code === "23505") return "duplicado";
    falla(error);
    return "ok";
  },
  async canjearPremio(id, personalId, en) {
    const { data, error } = await db()
      .from("premios")
      .update({ estado: "canjeado", canjeado_en: en, personal_id: personalId })
      .eq("id", id)
      .eq("estado", "disponible")
      .select()
      .maybeSingle();
    falla(error);
    return data ? aPremio(data) : null;
  },

  async crearPedido(p) {
    const { error } = await db().from("pedidos").insert(dePedido(p));
    falla(error);
  },
  async pedido(id) {
    const { data, error } = await db().from("pedidos").select().eq("id", id).maybeSingle();
    falla(error);
    return data ? aPedido(data) : null;
  },
  async pedidosDe(miembroId) {
    const { data, error } = await db().from("pedidos").select().eq("miembro_id", miembroId).order("creado_en", { ascending: false }).limit(200);
    falla(error);
    return (data ?? []).map(aPedido);
  },
  async pedidosDelNegocio(negocioId, desde) {
    return (
      await todas((a, b) => {
        let q = db().from("pedidos").select().eq("negocio_id", negocioId);
        if (desde) q = q.gte("creado_en", desde);
        return q.order("creado_en", { ascending: false }).range(a, b);
      })
    ).map(aPedido);
  },
  async actualizarPedido(id, c) {
    const cambios: Fila = {};
    if (c.estado) cambios.estado = c.estado;
    if (c.actualizadoEn) cambios.actualizado_en = c.actualizadoEn;
    if (c.entregadoEn !== undefined) cambios.entregado_en = c.entregadoEn;
    const { data, error } = await db().from("pedidos").update(cambios).eq("id", id).select().maybeSingle();
    falla(error);
    return data ? aPedido(data) : null;
  },

  async crearAvisos(a) {
    for (let i = 0; i < a.length; i += 500) {
      const { error } = await db()
        .from("avisos")
        .insert(a.slice(i, i + 500).map(deAviso));
      falla(error);
    }
  },
  async avisosDe(miembroId) {
    const { data, error } = await db().from("avisos").select().eq("miembro_id", miembroId).order("creado_en", { ascending: false }).limit(60);
    falla(error);
    return (data ?? []).map(aAviso);
  },
  async marcarAvisosLeidos(miembroId, en) {
    const { error } = await db().from("avisos").update({ leido_en: en }).eq("miembro_id", miembroId).is("leido_en", null);
    falla(error);
  },

  async crearCampana(c) {
    const { error } = await db().from("campanas").insert(deCampana(c));
    falla(error);
  },
  async campanas(negocioId) {
    const { data, error } = await db().from("campanas").select().eq("negocio_id", negocioId).order("creado_en", { ascending: false }).limit(50);
    falla(error);
    return (data ?? []).map(aCampana);
  },

  async crearRegalo(t) {
    const { error } = await db().from("regalos").insert({
      id: t.id,
      negocio_id: t.negocioId,
      codigo: t.codigo,
      monto: t.monto,
      saldo: t.saldo,
      de_miembro_id: t.deMiembroId,
      de_nombre: t.deNombre,
      para_nombre: t.paraNombre,
      mensaje: t.mensaje,
      creado_en: t.creadoEn,
    });
    falla(error);
    if (t.movimientos.length) {
      const { error: e2 } = await db()
        .from("regalo_movimientos")
        .insert(t.movimientos.map((m) => ({ regalo_id: t.id, monto: m.monto, en: m.en, personal_id: m.personalId })));
      falla(e2);
    }
  },
  async regaloPorCodigo(negocioId, codigo) {
    const { data, error } = await db()
      .from("regalos")
      .select("*, regalo_movimientos(*)")
      .eq("negocio_id", negocioId)
      .eq("codigo", codigo.toUpperCase())
      .maybeSingle();
    falla(error);
    return data ? aRegalo(data) : null;
  },
  async regalosDe(miembroId) {
    const { data, error } = await db()
      .from("regalos")
      .select("*, regalo_movimientos(*)")
      .eq("de_miembro_id", miembroId)
      .order("creado_en", { ascending: false });
    falla(error);
    return (data ?? []).map(aRegalo);
  },
  async cobrarRegalo(id, mov) {
    const { data, error } = await db().rpc("cobrar_regalo", { p_id: id, p_monto: mov.monto, p_en: mov.en, p_personal: mov.personalId });
    falla(error);
    if (!data || (Array.isArray(data) && data.length === 0)) return null;
    const { data: t, error: e2 } = await db().from("regalos").select("*, regalo_movimientos(*)").eq("id", id).single();
    falla(e2);
    return aRegalo(t);
  },

  async personal(negocioId) {
    const { data, error } = await db().from("personal").select().eq("negocio_id", negocioId);
    falla(error);
    return (data ?? []).map(aPersonal);
  },

  async guardarCodigo(c) {
    const { error } = await db().from("codigos_acceso").upsert({
      negocio_id: c.negocioId,
      telefono: c.telefono,
      codigo_hash: c.codigoHash,
      enlace_hash: c.enlaceHash,
      expira: c.expira,
      intentos: c.intentos,
    });
    falla(error);
  },
  async codigo(negocioId, telefono) {
    const { data, error } = await db().from("codigos_acceso").select().eq("negocio_id", negocioId).eq("telefono", telefono).maybeSingle();
    falla(error);
    return data ? aCodigo(data) : null;
  },
  async sumarIntentoCodigo(negocioId, telefono) {
    const actual = await this.codigo(negocioId, telefono);
    if (!actual) return;
    const { error } = await db()
      .from("codigos_acceso")
      .update({ intentos: actual.intentos + 1 })
      .eq("negocio_id", negocioId)
      .eq("telefono", telefono);
    falla(error);
  },
  async borrarCodigo(negocioId, telefono) {
    const { error } = await db().from("codigos_acceso").delete().eq("negocio_id", negocioId).eq("telefono", telefono);
    falla(error);
  },

  async contar(clave, ventana) {
    const { data, error } = await db().rpc("contar", { p_clave: clave, p_ventana: ventana });
    falla(error);
    return data as number;
  },

  async reiniciarDemo() {
    await cargarDemoEnSupabase();
  },
};

/** Borra el negocio de demostración y lo vuelve a cargar. Lo usan `npm run seed` y "Reiniciar demo". */
export async function cargarDemoEnSupabase() {
  const d = generarDemo();
  const s = db();
  const { error: e0 } = await s.from("negocios").delete().eq("id", DEMO.negocioId);
  falla(e0);
  const ins = async (tabla: string, filas: Fila[]) => {
    for (let i = 0; i < filas.length; i += 500) {
      const { error } = await s.from(tabla).insert(filas.slice(i, i + 500));
      falla(error);
    }
  };
  await ins("negocios", [{ id: d.negocio.id, slug: d.negocio.slug, config: d.negocio.config, creado_en: d.negocio.creadoEn }]);
  await ins(
    "personal",
    d.personal.map((p) => ({ id: p.id, negocio_id: p.negocioId, nombre: p.nombre, rol: p.rol, pin_hash: p.pinHash, activo: p.activo })),
  );
  // primero sin "invitado_por" (auto-referencia), luego se completa
  await ins(
    "miembros",
    d.miembros.map((m) => ({ ...deMiembro(m), invitado_por: null })),
  );
  for (const m of d.miembros.filter((x) => x.invitadoPor)) {
    const { error } = await s.from("miembros").update({ invitado_por: m.invitadoPor }).eq("id", m.id);
    falla(error);
  }
  await ins("sellos", d.sellos.map(deSello));
  await ins("premios", d.premios.map(dePremio));
  await ins("pedidos", d.pedidos.map(dePedido));
  await ins("campanas", d.campanas.map(deCampana));
  await ins("avisos", d.avisos.map(deAviso));
  for (const t of d.regalos) await almacenSupabase.crearRegalo(t);
  return d;
}
