import "server-only";
import { almacen } from "./datos";
import { filtrarSegmento, resumenClientes, type ResumenCliente } from "./club";
import { DIAS, diaSemanaLocal, horaLocal, nivelDe } from "./reglas";
import type { Negocio } from "./tipos";

export interface Consejo {
  id: string;
  titulo: string;
  detalle: string;
  accion: { texto: string; href: string };
  prioridad: number;
}

export interface ResumenPanel {
  miembros: number;
  nuevos: number;
  visitas: number;
  visitasAntes: number;
  regresan: number; // 0..1
  sellos: number;
  premiosCanjeados: number;
  ventasApp: number;
  pedidosApp: number;
  porHora: { etiqueta: string; valor: number }[];
  porDia: { etiqueta: string; valor: number }[];
  porSemana: { etiqueta: string; valor: number }[];
  masPedido: { etiqueta: string; valor: number }[];
  consejos: Consejo[];
  clientes: ResumenCliente[];
}

const DIA_MS = 864e5;

export async function resumenPanel(negocio: Negocio): Promise<ResumenPanel> {
  const a = almacen();
  const cfg = negocio.config;
  const tz = cfg.zonaHoraria;
  const ahora = Date.now();
  const hace30 = new Date(ahora - 30 * DIA_MS).toISOString();
  const hace60 = new Date(ahora - 60 * DIA_MS).toISOString();
  const hace56 = new Date(ahora - 56 * DIA_MS).toISOString();
  const [clientes, sellos60, premios, pedidos60] = await Promise.all([
    resumenClientes(negocio),
    a.sellosDelNegocio(negocio.id, hace60),
    a.premiosDelNegocio(negocio.id),
    a.pedidosDelNegocio(negocio.id, hace60),
  ]);

  const visitas60 = sellos60.filter((s) => s.tipo === "visita");
  const visitas30 = visitas60.filter((s) => s.creadoEn >= hace30);
  const porMiembro = new Map<string, number>();
  for (const v of visitas30) porMiembro.set(v.miembroId, (porMiembro.get(v.miembroId) ?? 0) + 1);
  const activos = porMiembro.size;
  const recurrentes = [...porMiembro.values()].filter((n) => n >= 2).length;

  // Gráficas
  const horas = Array.from({ length: 15 }, (_, i) => i + 7); // 7:00 a 21:00
  const cuentaHora = new Map<number, number>();
  const cuentaDia = new Map<number, number>();
  for (const v of visitas30) {
    const d = new Date(v.creadoEn);
    cuentaHora.set(horaLocal(d, tz), (cuentaHora.get(horaLocal(d, tz)) ?? 0) + 1);
    cuentaDia.set(diaSemanaLocal(d, tz), (cuentaDia.get(diaSemanaLocal(d, tz)) ?? 0) + 1);
  }
  const porHora = horas.map((h) => ({ etiqueta: `${h > 12 ? h - 12 : h}${h >= 12 ? "p" : "a"}`, valor: cuentaHora.get(h) ?? 0 }));
  const ordenDias = [1, 2, 3, 4, 5, 6, 0];
  const porDia = ordenDias.map((d) => ({ etiqueta: DIAS[d].slice(0, 3).replace(/^\w/, (c) => c.toUpperCase()), valor: cuentaDia.get(d) ?? 0 }));
  const porSemana = Array.from({ length: 8 }, (_, i) => {
    const fin = ahora - (7 - i) * 7 * DIA_MS;
    const ini = fin - 7 * DIA_MS;
    const valor = visitas60
      .concat([])
      .filter((v) => v.creadoEn >= hace56 && new Date(v.creadoEn).getTime() > ini && new Date(v.creadoEn).getTime() <= fin).length;
    return { etiqueta: i === 7 ? "Esta" : `-${7 - i}`, valor };
  });

  const entregados60 = pedidos60.filter((p) => p.estado === "entregado");
  const entregados30 = entregados60.filter((p) => p.creadoEn >= hace30);
  const productos = new Map<string, number>();
  for (const p of entregados60) for (const l of p.lineas) productos.set(l.nombre, (productos.get(l.nombre) ?? 0) + l.cantidad);
  const masPedido = [...productos.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, 6)
    .map(([etiqueta, valor]) => ({ etiqueta, valor }));

  // ---------- Consejos automáticos, en lenguaje simple ----------
  const consejos: Consejo[] = [];
  const dias = ordenDias.map((d) => ({ d, n: cuentaDia.get(d) ?? 0 })).filter((x) => !cfg.horarios.find((h) => h.dia === x.d)?.cerrado);
  const flojo = [...dias].sort((x, y) => x.n - y.n)[0];
  const fuerte = [...dias].sort((x, y) => y.n - x.n)[0];
  if (flojo && fuerte && flojo.n < fuerte.n * 0.75) {
    const yaDoble = cfg.sellosDobles.activo && cfg.sellosDobles.dias.includes(flojo.d);
    consejos.push(
      yaDoble
        ? {
            id: "dia-flojo-aviso",
            titulo: `El ${DIAS[flojo.d]} sigue flojo: recuérdales el sello doble`,
            detalle: `Tienes ${flojo.n} visitas los ${DIAS[flojo.d]} contra ${fuerte.n} los ${DIAS[fuerte.d]}. Un aviso la mañana del ${DIAS[flojo.d]} ayuda a llenar la barra.`,
            accion: { texto: "Mandar aviso de horas flojas", href: "avisos?plantilla=horas-flojas" },
            prioridad: 2,
          }
        : {
            id: "dia-flojo",
            titulo: `Tu día más flojo es el ${DIAS[flojo.d]}: activa sellos dobles`,
            detalle: `En el último mes hubo ${flojo.n} visitas los ${DIAS[flojo.d]} y ${fuerte.n} los ${DIAS[fuerte.d]}. Los sellos dobles dan una razón para venir ese día.`,
            accion: { texto: "Activar sellos dobles", href: "configuracion#sellos-dobles" },
            prioridad: 1,
          },
    );
  }
  const inactivos = filtrarSegmento(clientes, { tipo: "inactivos", dias: 14 }, cfg);
  if (inactivos.length >= 3)
    consejos.push({
      id: "inactivos",
      titulo: `${inactivos.length} clientes no vienen hace 14 días o más: mándales un aviso`,
      detalle: "Un “te extrañamos” con lo que les falta para su café gratis suele traer de vuelta a 1 de cada 5.",
      accion: { texto: "Escribir “Te extrañamos”", href: "avisos?plantilla=te-extranamos&segmento=inactivos" },
      prioridad: 1,
    });
  const cumple = filtrarSegmento(clientes, { tipo: "cumpleaneros" }, cfg);
  if (cumple.length)
    consejos.push({
      id: "cumple",
      titulo: cumple.length === 1 ? `${cumple[0].miembro.nombre.split(" ")[0]} cumple años esta semana` : `${cumple.length} clientes cumplen años esta semana`,
      detalle: "Su regalo de cumpleaños ya está en su tarjeta. Una felicitación personal hace la diferencia.",
      accion: { texto: "Felicitar", href: "avisos?plantilla=cumpleanos&segmento=cumpleaneros" },
      prioridad: 3,
    });
  const pico = [...cuentaHora.entries()].sort((x, y) => y[1] - x[1])[0];
  if (pico && pico[1] > 4)
    consejos.push({
      id: "hora-pico",
      titulo: `Tu hora más llena es de ${pico[0] > 12 ? pico[0] - 12 : pico[0]} a ${pico[0] + 1 > 12 ? pico[0] - 11 : pico[0] + 1}: invita a pedir sin fila`,
      detalle: "Si piden desde la app antes de llegar, la fila avanza más rápido y nadie se va.",
      accion: { texto: "Mandar “Pide sin fila”", href: "avisos?plantilla=pide-sin-fila" },
      prioridad: 4,
    });
  const sinCanjear = premios.filter((p) => p.estado === "disponible").length;
  if (sinCanjear >= 3)
    consejos.push({
      id: "premios",
      titulo: `${sinCanjear} premios ganados siguen sin canjear`,
      detalle: "Un premio que se canjea es un cliente que vuelve. Recuérdaselo a quien lo tiene pendiente.",
      accion: { texto: "Ver clientes", href: "clientes?filtro=premio" },
      prioridad: 5,
    });
  const orden = [...cfg.niveles].sort((x, y) => x.visitasMinimas - y.visitasMinimas);
  const cerca = clientes.filter((c) => {
    const e = nivelDe(c.visitasAnio, orden);
    return e.siguiente && e.faltan <= 2;
  });
  if (cerca.length)
    consejos.push({
      id: "nivel",
      titulo: `${cerca.length} clientes están a 2 visitas o menos de subir de nivel`,
      detalle: "Avísales: la meta cerca motiva a volver esta misma semana.",
      accion: { texto: "Ver clientes", href: "clientes?filtro=cerca" },
      prioridad: 6,
    });

  return {
    miembros: clientes.length,
    nuevos: clientes.filter((c) => c.miembro.creadoEn >= hace30).length,
    visitas: visitas30.length,
    visitasAntes: visitas60.length - visitas30.length,
    regresan: activos ? recurrentes / activos : 0,
    sellos: sellos60.filter((s) => s.creadoEn >= hace30).reduce((s, x) => s + x.cantidad, 0),
    premiosCanjeados: premios.filter((p) => p.canjeadoEn && p.canjeadoEn >= hace30).length,
    ventasApp: entregados30.reduce((s, p) => s + p.total, 0),
    pedidosApp: entregados30.length,
    porHora,
    porDia,
    porSemana,
    masPedido,
    consejos: consejos.sort((x, y) => x.prioridad - y.prioridad),
    clientes,
  };
}
