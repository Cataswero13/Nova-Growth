// Modo demo: todo vive en la memoria del servidor. Arranca con los datos de demostración
// y se reinicia al apagar el servidor o con el botón "Reiniciar demo".
import type { Almacen, CampoMiembro } from "./almacen";
import { generarDemo, type DatosDemo } from "./demo";
import type { CodigoAcceso } from "../tipos";

interface Estado extends DatosDemo {
  codigos: CodigoAcceso[];
  contadores: Map<string, number[]>;
}

const g = globalThis as unknown as { __clubDemo?: Estado };

function estado(): Estado {
  if (!g.__clubDemo) g.__clubDemo = { ...generarDemo(), codigos: [], contadores: new Map() };
  return g.__clubDemo;
}

const copia = <T>(x: T): T => structuredClone(x);
const porFecha = <T extends { creadoEn: string }>(a: T, b: T) => b.creadoEn.localeCompare(a.creadoEn);

export const almacenMemoria: Almacen = {
  modo: "demo",

  async negocioPorSlug(slug) {
    const n = estado().negocio;
    return n.slug === slug ? copia(n) : null;
  },
  async negocio(id) {
    const n = estado().negocio;
    return n.id === id ? copia(n) : null;
  },
  async guardarConfig(id, config) {
    if (estado().negocio.id === id) estado().negocio.config = copia(config);
  },

  async miembro(id) {
    const m = estado().miembros.find((x) => x.id === id);
    return m ? copia(m) : null;
  },
  async miembroPor(negocioId, campo: CampoMiembro, valor) {
    const v = valor.toUpperCase();
    const m = estado().miembros.find(
      (x) => x.negocioId === negocioId && (campo === "telefono" || campo === "qrId" ? x[campo] === valor : x[campo].toUpperCase() === v),
    );
    return m ? copia(m) : null;
  },
  async miembros(negocioId) {
    return copia(estado().miembros.filter((m) => m.negocioId === negocioId));
  },
  async crearMiembro(m) {
    const e = estado();
    if (e.miembros.some((x) => x.negocioId === m.negocioId && x.telefono === m.telefono)) return "duplicado";
    e.miembros.push(copia(m));
    return "ok";
  },
  async actualizarMiembro(id, cambios) {
    const m = estado().miembros.find((x) => x.id === id);
    if (m) Object.assign(m, cambios);
  },

  async sellosDe(miembroId) {
    return copia(estado().sellos.filter((s) => s.miembroId === miembroId)).sort(porFecha);
  },
  async sellosDelNegocio(negocioId, desde) {
    return copia(estado().sellos.filter((s) => s.negocioId === negocioId && (!desde || s.creadoEn >= desde)));
  },
  async crearSello(s) {
    const e = estado();
    if (s.tipo === "visita" && e.sellos.some((x) => x.miembroId === s.miembroId && x.tipo === "visita" && x.dia === s.dia)) return "duplicado";
    e.sellos.push(copia(s));
    return "ok";
  },

  async premiosDe(miembroId) {
    return copia(estado().premios.filter((p) => p.miembroId === miembroId)).sort(porFecha);
  },
  async premiosDelNegocio(negocioId) {
    return copia(estado().premios.filter((p) => p.negocioId === negocioId));
  },
  async crearPremio(p) {
    const e = estado();
    if (e.premios.some((x) => x.miembroId === p.miembroId && x.clave === p.clave)) return "duplicado";
    e.premios.push(copia(p));
    return "ok";
  },
  async canjearPremio(id, personalId, en) {
    const p = estado().premios.find((x) => x.id === id);
    if (!p || p.estado !== "disponible") return null;
    Object.assign(p, { estado: "canjeado", canjeadoEn: en, personalId });
    return copia(p);
  },

  async crearPedido(p) {
    estado().pedidos.push(copia(p));
  },
  async pedido(id) {
    const p = estado().pedidos.find((x) => x.id === id);
    return p ? copia(p) : null;
  },
  async pedidosDe(miembroId) {
    return copia(estado().pedidos.filter((p) => p.miembroId === miembroId)).sort(porFecha);
  },
  async pedidosDelNegocio(negocioId, desde) {
    return copia(estado().pedidos.filter((p) => p.negocioId === negocioId && (!desde || p.creadoEn >= desde))).sort(porFecha);
  },
  async actualizarPedido(id, cambios) {
    const p = estado().pedidos.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, cambios);
    return copia(p);
  },

  async crearAvisos(a) {
    estado().avisos.push(...copia(a));
  },
  async avisosDe(miembroId) {
    return copia(estado().avisos.filter((a) => a.miembroId === miembroId)).sort(porFecha);
  },
  async marcarAvisosLeidos(miembroId, en) {
    for (const a of estado().avisos) if (a.miembroId === miembroId && !a.leidoEn) a.leidoEn = en;
  },

  async crearCampana(c) {
    estado().campanas.push(copia(c));
  },
  async campanas(negocioId) {
    return copia(estado().campanas.filter((c) => c.negocioId === negocioId)).sort(porFecha);
  },

  async crearRegalo(t) {
    estado().regalos.push(copia(t));
  },
  async regaloPorCodigo(negocioId, codigo) {
    const t = estado().regalos.find((x) => x.negocioId === negocioId && x.codigo === codigo.toUpperCase());
    return t ? copia(t) : null;
  },
  async regalosDe(miembroId) {
    return copia(estado().regalos.filter((t) => t.deMiembroId === miembroId)).sort(porFecha);
  },
  async cobrarRegalo(id, mov) {
    const t = estado().regalos.find((x) => x.id === id);
    if (!t || t.saldo + mov.monto < 0) return null;
    t.saldo += mov.monto;
    t.movimientos.push(copia(mov));
    return copia(t);
  },

  async personal(negocioId) {
    return copia(estado().personal.filter((p) => p.negocioId === negocioId));
  },

  async guardarCodigo(c) {
    const e = estado();
    e.codigos = e.codigos.filter((x) => !(x.negocioId === c.negocioId && x.telefono === c.telefono));
    e.codigos.push(copia(c));
  },
  async codigo(negocioId, telefono) {
    const c = estado().codigos.find((x) => x.negocioId === negocioId && x.telefono === telefono);
    return c ? copia(c) : null;
  },
  async sumarIntentoCodigo(negocioId, telefono) {
    const c = estado().codigos.find((x) => x.negocioId === negocioId && x.telefono === telefono);
    if (c) c.intentos++;
  },
  async borrarCodigo(negocioId, telefono) {
    const e = estado();
    e.codigos = e.codigos.filter((x) => !(x.negocioId === negocioId && x.telefono === telefono));
  },

  async contar(clave, ventana) {
    const e = estado();
    const ahora = Date.now();
    const lista = (e.contadores.get(clave) ?? []).filter((t) => t > ahora - ventana * 1000);
    lista.push(ahora);
    e.contadores.set(clave, lista);
    return lista.length;
  },

  async reiniciarDemo() {
    g.__clubDemo = { ...generarDemo(), codigos: [], contadores: new Map() };
  },
};
