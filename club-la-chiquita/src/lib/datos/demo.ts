// Datos de demostración: ~40 clientes con historial realista, pedidos, premios,
// tarjetas de regalo, avisos y a "Sofía" a medio llenar su tarjeta.
// Se usa en el modo demo (memoria) y en `npm run seed` (Supabase).
import { CONFIG_LA_CHIQUITA, SLUG_LA_CHIQUITA } from "../../config/la-chiquita";
import { diaLocal, diaSemanaLocal, horaLocal } from "../reglas";
import { hashPin } from "../seguridad";
import type { Aviso, Campana, LineaPedido, Miembro, Negocio, Pedido, Personal, Premio, Sello, Tamano, TarjetaRegalo } from "../tipos";

export const DEMO = {
  negocioId: "6c1a0000-0000-4000-8000-000000000001",
  sofiaTelefono: "+525512345678",
  pinBarista: "1234",
  pinDueno: "4321",
  codigoRegalo: "LC-DEMO-2026",
};

export interface DatosDemo {
  negocio: Negocio;
  personal: Personal[];
  miembros: Miembro[];
  sellos: Sello[];
  premios: Premio[];
  pedidos: Pedido[];
  avisos: Aviso[];
  campanas: Campana[];
  regalos: TarjetaRegalo[];
}

function prng(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = [
  "Sofía Ramírez",
  "Diego Hernández",
  "Valentina López",
  "Mateo García",
  "Regina Martínez",
  "Santiago Torres",
  "Camila Flores",
  "Emiliano Rivera",
  "Ximena Gómez",
  "Leonardo Díaz",
  "Renata Cruz",
  "Sebastián Morales",
  "Fernanda Reyes",
  "Alejandro Ortiz",
  "Mariana Vázquez",
  "Daniel Castillo",
  "Andrea Jiménez",
  "Iker Ruiz",
  "Paula Mendoza",
  "Emilio Aguilar",
  "Natalia Romero",
  "Gael Navarro",
  "Lucía Domínguez",
  "Rodrigo Salazar",
  "Victoria Herrera",
  "Adrián Medina",
  "Isabella Castro",
  "Tomás Guerrero",
  "Daniela Vargas",
  "Joaquín Ramos",
  "Carmen Ríos",
  "Patricio Luna",
  "Elena Cortés",
  "Hugo Peña",
  "Abril Sandoval",
  "Julián Campos",
  "Rosa Elena Fuentes",
  "Arturo Mejía",
  "Lorena Ibarra",
  "Bruno Estrada",
];

export function generarDemo(ahora = new Date()): DatosDemo {
  const rnd = prng(20261220);
  const pick = <T>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
  const cfg = structuredClone(CONFIG_LA_CHIQUITA);
  const tz = cfg.zonaHoraria;
  let n = 0;
  const id = (pref: number) => {
    n++;
    const hex = (n * 2654435761 + pref * 97).toString(16).padStart(12, "0").slice(-12);
    return `6c1a${pref.toString(16).padStart(4, "0")}-0000-4000-8000-${hex}`;
  };
  const alfabeto = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const cod = (k: number) => Array.from({ length: k }, () => alfabeto[Math.floor(rnd() * alfabeto.length)]).join("");

  const negocio: Negocio = { id: DEMO.negocioId, slug: SLUG_LA_CHIQUITA, config: cfg, creadoEn: new Date(ahora.getTime() - 120 * 864e5).toISOString() };
  const personal: Personal[] = [
    { id: id(1), negocioId: negocio.id, nombre: "Ana", rol: "barista", pinHash: hashPin(DEMO.pinBarista, "demo-ana"), activo: true },
    { id: id(1), negocioId: negocio.id, nombre: "Luis", rol: "barista", pinHash: hashPin("5678", "demo-luis"), activo: true },
    { id: id(1), negocioId: negocio.id, nombre: "Dueña", rol: "dueno", pinHash: hashPin(DEMO.pinDueno, "demo-duena"), activo: true },
  ];
  const baristas = personal.filter((p) => p.rol === "barista");

  const miembros: Miembro[] = [];
  const sellos: Sello[] = [];
  const premios: Premio[] = [];
  const pedidos: Pedido[] = [];
  const avisos: Aviso[] = [];
  const regalos: TarjetaRegalo[] = [];
  const campanas: Campana[] = [];

  const cafes = cfg.menu.filter((p) => p.esCafe);
  const pan = cfg.menu.filter((p) => p.categoria === "panaderia");
  const folios = new Map<string, number>();

  // Hora local → instante. Aproximación con el desfase actual de la zona (México no tiene horario de verano desde 2022).
  const offsetMin = (() => {
    const h = horaLocal(ahora, tz);
    const diff = (h - ahora.getUTCHours() + 24) % 24;
    return diff > 12 ? diff - 24 : diff;
  })();
  const enDia = (diasAtras: number, horaL: number, minuto: number) => {
    const base = new Date(ahora.getTime() - diasAtras * 864e5);
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), horaL - offsetMin, minuto));
    // si cruzó de día por la zona, ajusta a la fecha local de `base`
    const fix = diaLocal(d, tz) === diaLocal(base, tz) ? 0 : diaLocal(d, tz) > diaLocal(base, tz) ? -864e5 : 864e5;
    return new Date(d.getTime() + fix);
  };
  const horaPico = () => {
    const r = rnd();
    if (r < 0.42) return 8 + Math.floor(rnd() * 3); // 8–10
    if (r < 0.62) return 11 + Math.floor(rnd() * 3); // 11–13
    if (r < 0.72) return 14 + Math.floor(rnd() * 3); // 14–16 (flojo)
    return 17 + Math.floor(rnd() * 3); // 17–19
  };

  const crearPremios = (m: Miembro, tarjeta: number, en: Date, canjear: boolean) => {
    cfg.premios
      .filter((p) => p.activo)
      .forEach((pr, i) => {
        const dias = m.telefono === DEMO.sofiaTelefono ? 1 + i : 1 + i * 2 + Math.floor(rnd() * 5);
        const canje = canjear ? new Date(Math.min(en.getTime() + dias * 864e5, ahora.getTime() - 2 * 3600e3)) : null;
        const valido = canje && canje.getTime() < ahora.getTime() - 3600e3;
        premios.push({
          id: id(5),
          negocioId: negocio.id,
          miembroId: m.id,
          nombre: pr.nombre,
          descripcion: pr.descripcion,
          origen: "tarjeta",
          clave: `tarjeta:${tarjeta}:${pr.id}`,
          estado: valido ? "canjeado" : "disponible",
          creadoEn: en.toISOString(),
          canjeadoEn: valido ? canje!.toISOString() : null,
          personalId: valido ? pick(baristas).id : null,
        });
      });
  };

  NOMBRES.forEach((nombre, idx) => {
    const esSofia = idx === 0;
    const perfil = esSofia ? "sofia" : idx % 4 === 3 ? "inactivo" : idx % 4 === 1 ? "frecuente" : idx % 5 === 2 ? "nuevo" : "ocasional";
    const diasAlta = perfil === "nuevo" ? 3 + Math.floor(rnd() * 18) : esSofia ? 95 : 40 + Math.floor(rnd() * 70);
    const alta = enDia(diasAlta, 9, Math.floor(rnd() * 59));
    const [nom] = nombre.split(" ");
    const mesCumple = idx === 1 ? null : 1 + Math.floor(rnd() * 12);
    // Diego cumple años esta semana (para mostrar el regalo y el segmento de cumpleañeros).
    const cumpleDiego = (() => {
      const d = new Date(ahora.getTime() + 2 * 864e5);
      const [y, mo, da] = diaLocal(d, tz).split("-");
      void y;
      return `${mo}-${da}`;
    })();
    const m: Miembro = {
      id: id(2),
      negocioId: negocio.id,
      nombre,
      telefono: esSofia ? DEMO.sofiaTelefono : `+5255${(20000000 + idx * 137911).toString().slice(0, 8)}`,
      cumple: idx === 1 ? cumpleDiego : esSofia ? "08-14" : `${String(mesCumple).padStart(2, "0")}-${String(1 + Math.floor(rnd() * 28)).padStart(2, "0")}`,
      codigoInvitacion: `${nom
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toUpperCase()
        .slice(0, 6)}-${cod(2)}`,
      invitadoPor: null,
      codigoCorto: esSofia ? "SOFIA5" : cod(6),
      qrId: `demo${cod(16)}`,
      bebidaFavorita: null,
      aceptaAvisos: true,
      creadoEn: alta.toISOString(),
    };
    if (idx > 0 && idx % 11 === 0) m.invitadoPor = miembros[idx - 5].id;
    miembros.push(m);

    // Sello de bienvenida
    sellos.push({
      id: id(3),
      negocioId: negocio.id,
      miembroId: m.id,
      tipo: "bono",
      origen: "bienvenida",
      cantidad: 1,
      tamano: null,
      dia: diaLocal(alta, tz),
      personalId: null,
      creadoEn: alta.toISOString(),
    });
    avisos.push({
      id: id(6),
      negocioId: negocio.id,
      miembroId: m.id,
      tipo: "bienvenida",
      titulo: `Bienvenida al ${cfg.nombreClub}`,
      cuerpo: "Tu primer sello ya está en tu tarjeta. Te faltan 9 para tu café gratis.",
      enlace: null,
      creadoEn: alta.toISOString(),
      leidoEn: alta.toISOString(),
      campanaId: null,
    });
    if (m.invitadoPor) {
      for (const mid of [m.id, m.invitadoPor]) {
        sellos.push({
          id: id(3),
          negocioId: negocio.id,
          miembroId: mid,
          tipo: "bono",
          origen: "invitacion",
          cantidad: 1,
          tamano: null,
          dia: diaLocal(alta, tz),
          personalId: null,
          creadoEn: new Date(alta.getTime() + 1000).toISOString(),
        });
      }
    }

    // Visitas
    const prob = { sofia: 0.19, frecuente: 0.5, ocasional: 0.17, nuevo: 0.35, inactivo: 0.2 }[perfil]!;
    const ultimoDia = perfil === "inactivo" ? 15 + Math.floor(rnd() * 40) : esSofia ? 1 : 1 + Math.floor(rnd() * 4);
    const latte = cafes.find((c) => c.id === "latte") ?? cafes[0];
    const favoritas = esSofia ? [latte, latte] : [pick(cafes), pick(cafes)];
    let visitas = 0;
    const dias: number[] = [];
    for (let d = diasAlta - 1; d >= ultimoDia; d--) {
      const semana = diaSemanaLocal(enDia(d, 12, 0), tz);
      const peso = semana === 2 ? 0.45 : semana === 6 || semana === 5 ? 1.25 : semana === 0 ? 0.8 : 1;
      if (rnd() < prob * peso || d === ultimoDia) dias.push(d);
    }
    // Sofía: exactamente 15 visitas (1 tarjeta completa + 5 sellos en la actual, contando la bienvenida).
    const diasFinal = esSofia ? dias.slice(-14) : dias;
    for (const d of diasFinal) {
      const en = enDia(d, horaPico(), Math.floor(rnd() * 59));
      const tamano: Tamano = rnd() < 0.62 ? "mediano" : "jumbo";
      const producto = rnd() < 0.7 ? favoritas[0] : favoritas[1];
      const doble = cfg.sellosDobles.dias.includes(diaSemanaLocal(en, tz)) && visitas >= 12 && !esSofia;
      // ~35 % de las visitas fueron pedidos desde la app (el sello se suma al entregar)
      const fuePedido = rnd() < (esSofia ? 0.5 : 0.35);
      sellos.push({
        id: id(3),
        negocioId: negocio.id,
        miembroId: m.id,
        tipo: "visita",
        origen: fuePedido ? "pedido" : "barra",
        cantidad: doble ? 2 : 1,
        tamano,
        dia: diaLocal(en, tz),
        personalId: pick(baristas).id,
        creadoEn: en.toISOString(),
      });
      visitas++;
      if (fuePedido) {
        const lineas: LineaPedido[] = [
          {
            productoId: producto.id,
            nombre: producto.nombre,
            tamano: producto.precios[tamano] ? tamano : "chico",
            cantidad: 1,
            precio: producto.precios[tamano] ?? producto.precios.chico ?? 50,
            esCafe: true,
          },
        ];
        if (rnd() < 0.35) {
          const p = pick(pan);
          lineas.push({ productoId: p.id, nombre: p.nombre, tamano: "unico", cantidad: 1, precio: p.precios.unico!, esCafe: false });
        }
        const creado = new Date(en.getTime() - 14 * 60e3);
        const dia = diaLocal(en, tz);
        const f = (folios.get(dia) ?? 0) + 1;
        folios.set(dia, f);
        pedidos.push({
          id: id(4),
          negocioId: negocio.id,
          miembroId: m.id,
          folio: `A-${String(f).padStart(2, "0")}`,
          lineas,
          total: lineas.reduce((s, l) => s + l.precio * l.cantidad, 0),
          recogerEn: en.toISOString(),
          nota: "",
          estado: "entregado",
          creadoEn: creado.toISOString(),
          actualizadoEn: en.toISOString(),
          entregadoEn: en.toISOString(),
        });
      }
    }
    m.bebidaFavorita = favoritas[0].nombre;
    if (esSofia) m.bebidaFavorita = "Latte";

    // Premios por cada tarjeta completa
    const mios = sellos.filter((s) => s.miembroId === m.id).sort((a, b) => a.creadoEn.localeCompare(b.creadoEn));
    // Las tarjetas viejas ya se canjearon; solo la más reciente puede seguir pendiente.
    const totalTarjetas = Math.floor(mios.reduce((t, s) => t + s.cantidad, 0) / cfg.sellos.porTarjeta);
    let acumulado = 0;
    let tarjeta = 0;
    for (const s of mios) {
      acumulado += s.cantidad;
      while (acumulado >= (tarjeta + 1) * cfg.sellos.porTarjeta) {
        tarjeta++;
        const reciente = tarjeta === totalTarjetas && ahora.getTime() - new Date(s.creadoEn).getTime() < 21 * 864e5;
        crearPremios(m, tarjeta, new Date(s.creadoEn), esSofia || !reciente || rnd() < 0.4);
      }
    }
  });

  // Sofía: la vemos en la demo. Su tarjeta queda en 5 de 10.
  const sofia = miembros[0];
  const sellosSofia = sellos.filter((s) => s.miembroId === sofia.id);
  const totalSofia = sellosSofia.reduce((s, x) => s + x.cantidad, 0);
  if (totalSofia % 10 !== 5) {
    // ajusta con su sello de bienvenida para quedar exactamente a la mitad
    const falta = (5 - (totalSofia % 10) + 10) % 10;
    for (let i = 0; i < falta; i++) {
      const en = enDia(2 + i, 18, 10);
      if (!sellosSofia.some((s) => s.tipo === "visita" && s.dia === diaLocal(en, tz)))
        sellos.push({
          id: id(3),
          negocioId: negocio.id,
          miembroId: sofia.id,
          tipo: "visita",
          origen: "barra",
          cantidad: 1,
          tamano: "mediano",
          dia: diaLocal(en, tz),
          personalId: baristas[0].id,
          creadoEn: en.toISOString(),
        });
      else
        sellos.push({
          id: id(3),
          negocioId: negocio.id,
          miembroId: sofia.id,
          tipo: "bono",
          origen: "ajuste",
          cantidad: 1,
          tamano: null,
          dia: diaLocal(en, tz),
          personalId: null,
          creadoEn: en.toISOString(),
        });
    }
  }

  // Campañas pasadas
  const campanaFechas = [
    { dias: 18, plantilla: "temporada", titulo: "Llegó el Frappé de cajeta", cuerpo: "Café, hielo y cajeta de Celaya. Solo esta temporada." },
    { dias: 6, plantilla: "pide-sin-fila", titulo: "Tu café, listo al llegar", cuerpo: "Pide desde la app, elige a qué hora pasas y recógelo sin fila." },
  ];
  for (const c of campanaFechas) {
    const en = enDia(c.dias, 10, 0);
    const destinatarios = miembros.filter((m) => new Date(m.creadoEn) < en);
    const camp: Campana = {
      id: id(7),
      negocioId: negocio.id,
      plantilla: c.plantilla,
      titulo: c.titulo,
      cuerpo: c.cuerpo,
      segmento: { tipo: "todos" },
      destinatarios: destinatarios.length,
      creadoEn: en.toISOString(),
    };
    campanas.push(camp);
    for (const m of destinatarios)
      avisos.push({
        id: id(6),
        negocioId: negocio.id,
        miembroId: m.id,
        tipo: "promo",
        titulo: c.titulo,
        cuerpo: c.cuerpo,
        enlace: null,
        creadoEn: en.toISOString(),
        leidoEn: c.dias > 10 ? en.toISOString() : null,
        campanaId: camp.id,
      });
  }

  // Pedidos en curso para la cola de la barra
  const vivos: [number, Pedido["estado"], number][] = [
    [5, "nuevo", 4],
    [9, "preparando", 9],
    [14, "listo", 13],
  ];
  const hoy = diaLocal(ahora, tz);
  for (const [idx, estado, hace] of vivos) {
    const m = miembros[idx];
    const p1 = cafes[(idx * 3) % cafes.length];
    const tam: Tamano = p1.precios.mediano ? "mediano" : "chico";
    const lineas: LineaPedido[] = [
      { productoId: p1.id, nombre: p1.nombre, tamano: tam, cantidad: 1, precio: p1.precios[tam]!, esCafe: true },
      ...(idx === 9
        ? [{ productoId: pan[0].id, nombre: pan[0].nombre, tamano: "unico" as const, cantidad: 2, precio: pan[0].precios.unico!, esCafe: false }]
        : []),
    ];
    const f = (folios.get(hoy) ?? 0) + 1;
    folios.set(hoy, f);
    const creado = new Date(ahora.getTime() - hace * 60e3);
    pedidos.push({
      id: id(4),
      negocioId: negocio.id,
      miembroId: m.id,
      folio: `A-${String(f).padStart(2, "0")}`,
      lineas,
      total: lineas.reduce((s, l) => s + l.precio * l.cantidad, 0),
      recogerEn: new Date(creado.getTime() + 15 * 60e3).toISOString(),
      nota: idx === 5 ? "Con leche de avena, por favor" : "",
      estado,
      creadoEn: creado.toISOString(),
      actualizadoEn: creado.toISOString(),
      entregadoEn: null,
    });
  }

  // Tarjetas de regalo
  regalos.push({
    id: id(8),
    negocioId: negocio.id,
    codigo: DEMO.codigoRegalo,
    monto: 200,
    saldo: 200,
    deMiembroId: miembros[2].id,
    deNombre: "Valentina",
    paraNombre: "Sofía",
    mensaje: "Para que la mañana del lunes sepa mejor.",
    movimientos: [{ monto: 200, en: enDia(4, 11, 0).toISOString(), personalId: null }],
    creadoEn: enDia(4, 11, 0).toISOString(),
  });
  regalos.push({
    id: id(8),
    negocioId: negocio.id,
    codigo: "LC-7K2M-9QXP",
    monto: 300,
    saldo: 112,
    deMiembroId: sofia.id,
    deNombre: "Sofía",
    paraNombre: "Mamá",
    mensaje: "Feliz cumpleaños, mamá. Invita tú.",
    movimientos: [
      { monto: 300, en: enDia(20, 9, 0).toISOString(), personalId: null },
      { monto: -188, en: enDia(12, 17, 0).toISOString(), personalId: baristas[0].id },
    ],
    creadoEn: enDia(20, 9, 0).toISOString(),
  });
  avisos.push({
    id: id(6),
    negocioId: negocio.id,
    miembroId: sofia.id,
    tipo: "regalo",
    titulo: "Valentina te regaló un café",
    cuerpo: "“Para que la mañana del lunes sepa mejor.” Tienes $200 para usar en caja.",
    enlace: `/${SLUG_LA_CHIQUITA}/regalo/${DEMO.codigoRegalo}`,
    creadoEn: enDia(4, 11, 0).toISOString(),
    leidoEn: null,
    campanaId: null,
  });

  return { negocio, personal, miembros, sellos, premios, pedidos, avisos, campanas, regalos };
}
