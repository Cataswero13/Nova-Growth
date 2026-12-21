// Reglas del programa de lealtad. Funciones puras: se usan igual en el servidor,
// en el modo demo y en la base de datos real.
import type { ConfigNegocio, Nivel, Sello, Tamano } from "./tipos";

// ---------- Fechas en la zona horaria del negocio ----------
const fmtCache = new Map<string, Intl.DateTimeFormat>();
function partes(fecha: Date, tz: string) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    });
    fmtCache.set(tz, f);
  }
  const p = Object.fromEntries(f.formatToParts(fecha).map((x) => [x.type, x.value]));
  const dias: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return {
    anio: Number(p.year),
    mes: Number(p.month),
    dia: Number(p.day),
    hora: Number(p.hour),
    minuto: Number(p.minute),
    semana: dias[p.weekday as string],
    clave: `${p.year}-${p.month}-${p.day}`,
  };
}

/** Día local "YYYY-MM-DD": es la llave de la regla "1 sello por día". */
export const diaLocal = (fecha: Date, tz: string) => partes(fecha, tz).clave;
export const horaLocal = (fecha: Date, tz: string) => partes(fecha, tz).hora;
export const diaSemanaLocal = (fecha: Date, tz: string) => partes(fecha, tz).semana;
export const fechaLocal = partes;

export const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

// ---------- Tarjeta ----------
export interface EstadoTarjeta {
  totalSellos: number;
  enTarjeta: number; // 0..porTarjeta-1 (o porTarjeta justo al completar)
  tarjetasCompletas: number;
  faltan: number;
  porTarjeta: number;
}

export function estadoTarjeta(sellos: Pick<Sello, "cantidad">[], porTarjeta: number): EstadoTarjeta {
  const total = sellos.reduce((s, x) => s + x.cantidad, 0);
  const completas = Math.floor(total / porTarjeta);
  const enTarjeta = total % porTarjeta;
  return { totalSellos: total, enTarjeta, tarjetasCompletas: completas, faltan: porTarjeta - enTarjeta, porTarjeta };
}

export const sumaSello = (config: ConfigNegocio, tamano: Tamano | "unico" | null, esCafe: boolean) =>
  esCafe && tamano !== null && tamano !== "unico" && config.sellos.tamanosQueSuman.includes(tamano);

// ---------- Niveles ----------
export function visitasUltimoAnio(sellos: Pick<Sello, "tipo" | "creadoEn">[], ahora = new Date()) {
  const desde = ahora.getTime() - 365 * 864e5;
  return sellos.filter((s) => s.tipo === "visita" && new Date(s.creadoEn).getTime() >= desde).length;
}

export interface EstadoNivel {
  nivel: Nivel;
  siguiente: Nivel | null;
  visitas: number;
  faltan: number;
  progreso: number; // 0..1 hacia el siguiente
}

export function nivelDe(visitas: number, niveles: Nivel[]): EstadoNivel {
  const orden = [...niveles].sort((a, b) => a.visitasMinimas - b.visitasMinimas);
  let i = 0;
  for (let k = 0; k < orden.length; k++) if (visitas >= orden[k].visitasMinimas) i = k;
  const nivel = orden[i];
  const siguiente = orden[i + 1] ?? null;
  return {
    nivel,
    siguiente,
    visitas,
    faltan: siguiente ? siguiente.visitasMinimas - visitas : 0,
    progreso: siguiente ? Math.min(1, visitas / siguiente.visitasMinimas) : 1,
  };
}

/** ¿Este sello cuenta doble? Solo en días configurados y para niveles con el beneficio. */
export function esSelloDoble(config: ConfigNegocio, nivel: Nivel, fecha: Date) {
  return config.sellosDobles.activo && nivel.sellosDobles && config.sellosDobles.dias.includes(diaSemanaLocal(fecha, config.zonaHoraria));
}

// ---------- Cumpleaños ----------
/** Devuelve el año del cumpleaños si hoy cae dentro de la "semana de cumpleaños". */
export function semanaDeCumple(cumple: string | null, ahora: Date, config: ConfigNegocio): number | null {
  if (!cumple || !config.cumpleanos.activo) return null;
  const hoy = partes(ahora, config.zonaHoraria);
  const [m, d] = cumple.split("-").map(Number);
  for (const anio of [hoy.anio - 1, hoy.anio, hoy.anio + 1]) {
    const fechaCumple = Date.UTC(anio, m - 1, d);
    const fechaHoy = Date.UTC(hoy.anio, hoy.mes - 1, hoy.dia);
    const diff = (fechaHoy - fechaCumple) / 864e5;
    if (diff >= -config.cumpleanos.diasAntes && diff <= config.cumpleanos.diasDespues) return anio;
  }
  return null;
}

// ---------- Formatos ----------
export const pesos = (n: number) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

export function haceCuanto(iso: string | null, ahora = new Date()) {
  if (!iso) return "nunca";
  const min = Math.round((ahora.getTime() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d === 1) return "ayer";
  if (d < 30) return `hace ${d} días`;
  const m = Math.round(d / 30);
  return m === 1 ? "hace 1 mes" : `hace ${m} meses`;
}

export function fechaCorta(iso: string, tz: string) {
  return new Intl.DateTimeFormat("es-MX", { timeZone: tz, day: "numeric", month: "short" }).format(new Date(iso));
}
export function fechaHora(iso: string, tz: string) {
  return new Intl.DateTimeFormat("es-MX", { timeZone: tz, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}
export function hora(iso: string, tz: string) {
  return new Intl.DateTimeFormat("es-MX", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

/** Normaliza un WhatsApp de México a E.164 (+52 y 10 dígitos). Devuelve null si no es válido. */
export function normalizarTelefono(entrada: string): string | null {
  const d = entrada.replace(/\D/g, "");
  if (d.length === 10) return `+52${d}`;
  if (d.length === 12 && d.startsWith("52")) return `+${d}`;
  if (d.length === 13 && d.startsWith("521")) return `+52${d.slice(3)}`;
  if (entrada.trim().startsWith("+") && d.length >= 11 && d.length <= 15) return `+${d}`;
  return null;
}
export const telefonoVisible = (e164: string) => {
  const d = e164.replace(/\D/g, "").slice(-10);
  return `${d.slice(0, 2)} ${d.slice(2, 6)} ${d.slice(6)}`;
};
export const primerNombre = (nombre: string) => nombre.trim().split(/\s+/)[0] ?? nombre;
