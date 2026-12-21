// Textos editables: mensajes de WhatsApp, plantillas de avisos y frases de la app.
// Variables disponibles: {nombre} {negocio} {faltan} {premio} {codigo} {enlace} {folio} {minutos}

export const TEXTOS = {
  whatsapp: {
    codigo: "{codigo} es tu código para entrar al {club}. Vence en 10 minutos.\nO toca este enlace: {enlace}\nSi no lo pediste, ignora este mensaje.",
    pedidoListo: "{nombre}, tu pedido {folio} está listo para recoger en {negocio}. Te esperamos en la barra.",
    regalo: '{de} te regaló un café de ${monto} en {negocio}.\n\n"{mensaje}"\n\nTu código: {codigo}\nVer tu regalo: {enlace}',
    invitar: "Te invito al {club}. Con mi código {codigo} los dos ganamos un sello para café gratis: {enlace}",
  },
  tarjeta: {
    faltan: (n: number, premio: string) =>
      n <= 0
        ? `Tu ${premio.toLowerCase()} te espera en caja`
        : n === 1
          ? `Te falta 1 sello para tu ${premio.toLowerCase()}`
          : `Te faltan ${n} sellos para tu ${premio.toLowerCase()}`,
    yaHoy: "Ya ganaste tu sello de hoy. Vuelve mañana por el siguiente.",
  },
};

export interface PlantillaAviso {
  id: string;
  nombre: string;
  descripcion: string;
  titulo: string;
  cuerpo: string;
  segmentoSugerido: "todos" | "inactivos" | "cumpleaneros" | "nivel";
}

export const PLANTILLAS_AVISO: PlantillaAviso[] = [
  {
    id: "horas-flojas",
    nombre: "Horas flojas",
    descripcion: "Llena la barra en las horas tranquilas.",
    titulo: "Hoy de 3 a 5: sello doble",
    cuerpo: "{nombre}, pasa por tu café esta tarde y te ponemos dos sellos en lugar de uno.",
    segmentoSugerido: "todos",
  },
  {
    id: "te-extranamos",
    nombre: "Te extrañamos",
    descripcion: "Para quien no viene hace tiempo.",
    titulo: "Te extrañamos en La Chiquita",
    cuerpo: "{nombre}, tu tarjeta te espera: te faltan {faltan} sellos para tu café gratis. Hoy te guardamos tu mesa.",
    segmentoSugerido: "inactivos",
  },
  {
    id: "temporada",
    nombre: "Temporada",
    descripcion: "Presenta una bebida nueva.",
    titulo: "Llegó el Frappé de cajeta",
    cuerpo: "Café, hielo y cajeta de Celaya. Solo esta temporada. Pídelo desde la app y recógelo sin fila.",
    segmentoSugerido: "todos",
  },
  {
    id: "pide-sin-fila",
    nombre: "Pide sin fila",
    descripcion: "Recuerda que pueden pedir antes de llegar.",
    titulo: "Tu café, listo al llegar",
    cuerpo: "{nombre}, pide desde la app, elige a qué hora pasas y recógelo sin hacer fila.",
    segmentoSugerido: "todos",
  },
  {
    id: "cumpleanos",
    nombre: "Cumpleaños",
    descripcion: "Felicita a quien cumple años esta semana.",
    titulo: "Feliz cumpleaños, {nombre}",
    cuerpo: "Tu bebida favorita va por nuestra cuenta esta semana. Muestra tu código en caja.",
    segmentoSugerido: "cumpleaneros",
  },
];

export function rellenar(texto: string, vars: Record<string, string | number>) {
  return texto.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
