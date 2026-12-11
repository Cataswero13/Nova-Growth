/**
 * Giros de negocio que soporta WinkCard. Cada giro cambia el ícono de los sellos,
 * cómo se llama al equipo del mostrador y las sugerencias al crear la tarjeta.
 * Para agregar uno nuevo basta con añadirlo aquí (y su ícono en NicheIcon);
 * la base de datos solo guarda la clave.
 */
export type NicheIconKey =
  | "cup" | "utensils" | "cupcake" | "icecream" | "beer" | "burger" | "scissors" | "mustache"
  | "polish" | "stones" | "lotus" | "dumbbell" | "paw" | "shirt" | "car" | "flower" | "bag"
  | "book" | "heart" | "star";

export type Niche = {
  key: string;
  label: string;
  /** Ejemplos que aparecen bajo el nombre del giro al elegirlo. */
  hint: string;
  icon: NicheIconKey;
  /** Cómo se llama a quien da los sellos (singular / plural). */
  staff: [string, string];
  reward: string;
  stamps: number;
  color: string;
  emoji: string;
};

export const NICHES: Niche[] = [
  { key: "cafeteria", label: "Cafetería", hint: "Café, té, barra de especialidad", icon: "cup", staff: ["barista", "baristas"], reward: "Un café gratis", stamps: 8, color: "#6f4e37", emoji: "☕" },
  { key: "restaurante", label: "Restaurante", hint: "Fondas, cocinas, comida corrida", icon: "utensils", staff: ["mesero", "meseros"], reward: "Un postre gratis", stamps: 8, color: "#9a3412", emoji: "🍽️" },
  { key: "comida_rapida", label: "Comida rápida", hint: "Tacos, hamburguesas, pizzas, alitas", icon: "burger", staff: ["cajero", "cajeros"], reward: "Un combo gratis", stamps: 10, color: "#b45309", emoji: "🌮" },
  { key: "panaderia", label: "Panadería y pastelería", hint: "Pan, pasteles, repostería", icon: "cupcake", staff: ["vendedor", "vendedores"], reward: "Un pan dulce gratis", stamps: 10, color: "#a16207", emoji: "🥐" },
  { key: "heladeria", label: "Heladería y paletería", hint: "Helados, paletas, nieves, yogurt", icon: "icecream", staff: ["vendedor", "vendedores"], reward: "Un helado sencillo gratis", stamps: 8, color: "#db2777", emoji: "🍦" },
  { key: "bar", label: "Bar y cervecería", hint: "Bares, mezcalerías, cervecerías", icon: "beer", staff: ["bartender", "bartenders"], reward: "Una cerveza gratis", stamps: 8, color: "#92400e", emoji: "🍺" },
  { key: "estetica", label: "Estética y salón", hint: "Corte, color, peinado, maquillaje", icon: "scissors", staff: ["estilista", "estilistas"], reward: "Un corte gratis", stamps: 6, color: "#be185d", emoji: "💇" },
  { key: "barberia", label: "Barbería", hint: "Corte, barba, afeitado", icon: "mustache", staff: ["barbero", "barberos"], reward: "Un corte gratis", stamps: 6, color: "#1f2937", emoji: "💈" },
  { key: "unas", label: "Uñas y pestañas", hint: "Manicure, pedicure, pestañas, cejas", icon: "polish", staff: ["manicurista", "manicuristas"], reward: "Un manicure gratis", stamps: 6, color: "#c026d3", emoji: "💅" },
  { key: "spa", label: "Spa y masajes", hint: "Masajes, faciales, tratamientos", icon: "stones", staff: ["terapeuta", "terapeutas"], reward: "Un masaje de 30 minutos gratis", stamps: 6, color: "#2f6f5e", emoji: "🧖" },
  { key: "yoga", label: "Yoga y pilates", hint: "Yoga, pilates, barre, meditación", icon: "lotus", staff: ["instructor", "instructores"], reward: "Una clase gratis", stamps: 10, color: "#6d28d9", emoji: "🧘" },
  { key: "gimnasio", label: "Gimnasio y crossfit", hint: "Gym, box, spinning, artes marciales", icon: "dumbbell", staff: ["coach", "coaches"], reward: "Una semana gratis", stamps: 12, color: "#b91c1c", emoji: "💪" },
  { key: "mascotas", label: "Mascotas", hint: "Estética canina, veterinaria, pet shop", icon: "paw", staff: ["encargado", "encargados"], reward: "Un baño gratis para tu mascota", stamps: 6, color: "#0f766e", emoji: "🐾" },
  { key: "lavanderia", label: "Lavandería y tintorería", hint: "Lavado por kilo, planchado, tintorería", icon: "shirt", staff: ["encargado", "encargados"], reward: "Una carga de ropa gratis", stamps: 10, color: "#0369a1", emoji: "🧺" },
  { key: "autolavado", label: "Autolavado", hint: "Lavado de autos, detallado", icon: "car", staff: ["encargado", "encargados"], reward: "Un lavado gratis", stamps: 6, color: "#1d4ed8", emoji: "🚗" },
  { key: "floreria", label: "Florería", hint: "Flores, arreglos, plantas", icon: "flower", staff: ["florista", "floristas"], reward: "Un ramo pequeño gratis", stamps: 6, color: "#be123c", emoji: "💐" },
  { key: "tienda", label: "Tienda", hint: "Abarrotes, minisúper, boutique, regalos", icon: "bag", staff: ["cajero", "cajeros"], reward: "$50 de descuento en tu compra", stamps: 10, color: "#15803d", emoji: "🛍️" },
  { key: "clases", label: "Escuela y talleres", hint: "Música, idiomas, arte, regularización", icon: "book", staff: ["maestro", "maestros"], reward: "Una clase gratis", stamps: 10, color: "#4338ca", emoji: "📚" },
  { key: "consultorio", label: "Consultorio", hint: "Nutrición, fisioterapia, dental, psicología", icon: "heart", staff: ["recepcionista", "recepcionistas"], reward: "10% de descuento en tu próxima consulta", stamps: 5, color: "#0e7490", emoji: "🩺" },
];

export const OTHER_NICHE: Niche = {
  key: "otro",
  label: "Otro",
  hint: "Escribe tu giro",
  icon: "star",
  staff: ["colaborador", "colaboradores"],
  reward: "Un regalo sorpresa",
  stamps: 8,
  color: "#6f4e37",
  emoji: "⭐",
};

const BY_KEY = new Map([...NICHES, OTHER_NICHE].map((n) => [n.key, n]));

/** Giro de un negocio; si la clave no existe (o es "otro"), usa el genérico con el nombre escrito a mano. */
export function getNiche(category?: string | null, customLabel?: string | null): Niche {
  const niche = BY_KEY.get(category ?? "") ?? OTHER_NICHE;
  if (niche.key === "otro" && customLabel) return { ...niche, label: customLabel };
  return niche;
}

export const isNicheKey = (key: string) => BY_KEY.has(key);

/** Mensaje de WhatsApp predeterminado para clientes en riesgo, con el emoji del giro. */
export const defaultWinback = (emoji: string) =>
  `¡Hola {nombre}! ${emoji} Te extrañamos en {negocio}. Llevas {sellos} sellos: te faltan {faltan} para {recompensa}. ¡Te esperamos!`;

/** Lista corta para textos de la portada. */
export const NICHE_SHOWCASE = ["Cafeterías", "Barberías", "Estéticas", "Uñas", "Spas", "Yoga", "Gimnasios", "Restaurantes", "Panaderías", "Heladerías", "Autolavados", "Mascotas"];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const staffSingular = (n: Niche, upper = false) => (upper ? capitalize(n.staff[0]) : n.staff[0]);
export const staffPlural = (n: Niche, upper = false) => (upper ? capitalize(n.staff[1]) : n.staff[1]);
