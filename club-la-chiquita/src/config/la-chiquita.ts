// ─────────────────────────────────────────────────────────────────────────────
//  CONFIGURACIÓN DE LA CHIQUITA COFFEE
//  Edita este archivo para cambiar textos, reglas, niveles, menú, precios y horarios
//  SIN tocar el diseño. Todo lo marcado con [MARCADOR] debe confirmarlo el negocio.
//
//  Estos son los valores iniciales: el dueño también puede cambiarlos desde
//  /la-chiquita/panel/configuracion (los cambios del panel se guardan en la base de datos).
// ─────────────────────────────────────────────────────────────────────────────
import type { ConfigNegocio } from "@/lib/tipos";
import paleta from "./paleta-extraida.json";

export const SLUG_LA_CHIQUITA = "la-chiquita";

export const CONFIG_LA_CHIQUITA: ConfigNegocio = {
  nombre: "La Chiquita Coffee",
  nombreCorto: "La Chiquita",
  nombreClub: "Club La Chiquita",
  ciudad: "[MARCADOR: ciudad]",
  zonaHoraria: "America/Mexico_City",
  moneda: "MXN",
  whatsappNegocio: "+520000000000", // [MARCADOR: WhatsApp Business de la cafetería]
  direccion: "[MARCADOR: dirección de la cafetería]",

  marca: {
    logoUrl: null, // null = usa el logotipo recreado en public/brand/
    // Colores extraídos de referencias/tarjeta-actual.jpg con `npm run paleta`
    // (balance de blancos corregido). El fondo de la app es un carbón más profundo.
    colores: {
      fondo: "#0E0D0C",
      superficie: paleta.fondo, // negro impreso de la tarjeta
      cobre: paleta.cobre, // filetes y círculos de sello
      crema: paleta.crema, // tinta del logotipo
    },
    iconoSello: "monograma",
  },

  // Reglas de la tarjeta de papel, tal cual.
  sellos: {
    porTarjeta: 10,
    unoPorDia: true,
    tamanosQueSuman: ["mediano", "jumbo"],
    selloDeBienvenida: true,
    selloPorInvitar: true,
    texto: "Un sello por cada compra de café mediano o jumbo. Los sellos no son transferibles. Válido por un sello, por día, por persona.",
  },

  // Los dos últimos espacios de la tarjeta (los íconos de regalo).
  premios: [
    { id: "premio-1", nombre: "Café gratis", descripcion: "Cualquier café en el tamaño que quieras.", activo: true },
    {
      id: "premio-2",
      nombre: "Premio sorpresa",
      descripcion: "Un detalle de la casa que elige tu barista.", // [MARCADOR: define cuál es el premio sorpresa]
      activo: true,
    },
  ],

  // Días flojos con sellos dobles (0 = domingo, 2 = martes…). Aplica a los niveles con `sellosDobles`.
  sellosDobles: { dias: [2], activo: true },

  niveles: [
    {
      id: "chiquita",
      nombre: "Chiquita",
      visitasMinimas: 0,
      beneficios: ["Tu bebida favorita gratis en tu cumpleaños", "Pide y recoge sin fila"],
      sellosDobles: false,
    },
    {
      id: "barista",
      nombre: "Barista",
      visitasMinimas: 12,
      beneficios: ["Todo lo de Chiquita", "Sellos dobles en días flojos", "Avisos antes que nadie de las promociones"],
      sellosDobles: true,
    },
    {
      id: "reserva",
      nombre: "Reserva",
      visitasMinimas: 30,
      beneficios: ["Todo lo de Barista", "Prueba la bebida de temporada antes que nadie", "10 % de descuento en café en grano"],
      sellosDobles: true,
    },
  ],

  cumpleanos: { activo: true, diasAntes: 3, diasDespues: 3, regalo: "Tu bebida favorita, de regalo" },
  pedidos: { activo: true, tiemposMinutos: [10, 15, 20, 30] },
  regalos: { montos: [100, 200, 300] },

  // [MARCADOR: horarios reales]
  horarios: [
    { dia: 1, abre: "07:30", cierra: "21:00", cerrado: false },
    { dia: 2, abre: "07:30", cierra: "21:00", cerrado: false },
    { dia: 3, abre: "07:30", cierra: "21:00", cerrado: false },
    { dia: 4, abre: "07:30", cierra: "21:00", cerrado: false },
    { dia: 5, abre: "07:30", cierra: "22:00", cerrado: false },
    { dia: 6, abre: "08:00", cierra: "22:00", cerrado: false },
    { dia: 0, abre: "09:00", cierra: "20:00", cerrado: false },
  ],

  // [MARCADOR: menú y precios reales]
  menu: [
    {
      id: "americano",
      nombre: "Americano",
      descripcion: "Espresso doble alargado con agua caliente. Limpio y redondo.",
      categoria: "calientes",
      ilustracion: "americano",
      precios: { chico: 42, mediano: 49, jumbo: 56 },
      esCafe: true,
      disponible: true,
    },
    {
      id: "latte",
      nombre: "Latte",
      descripcion: "Espresso con leche vaporizada y una capa fina de espuma.",
      categoria: "calientes",
      ilustracion: "latte",
      precios: { chico: 52, mediano: 60, jumbo: 68 },
      esCafe: true,
      disponible: true,
      destacado: true,
    },
    {
      id: "capuchino",
      nombre: "Capuchino",
      descripcion: "Mitad espresso, mitad espuma sedosa. Con canela si quieres.",
      categoria: "calientes",
      ilustracion: "capuchino",
      precios: { chico: 52, mediano: 60, jumbo: 68 },
      esCafe: true,
      disponible: true,
    },
    {
      id: "mocha",
      nombre: "Mocha",
      descripcion: "Espresso, chocolate semiamargo y leche vaporizada.",
      categoria: "calientes",
      ilustracion: "mocha",
      precios: { chico: 58, mediano: 66, jumbo: 74 },
      esCafe: true,
      disponible: true,
    },
    {
      id: "espresso",
      nombre: "Espresso",
      descripcion: "Un trago corto, intenso y con crema avellana.",
      categoria: "calientes",
      ilustracion: "espresso",
      precios: { chico: 36 },
      esCafe: true,
      disponible: true,
    },
    {
      id: "chai",
      nombre: "Chai latte",
      descripcion: "Especias, té negro y leche vaporizada. Calientito.",
      categoria: "calientes",
      ilustracion: "chai",
      precios: { chico: 55, mediano: 63, jumbo: 70 },
      esCafe: false,
      disponible: true,
    },
    {
      id: "cold-brew",
      nombre: "Cold brew",
      descripcion: "Café extraído en frío por 18 horas. Suave y con notas de cacao.",
      categoria: "frios",
      ilustracion: "frio",
      precios: { mediano: 62, jumbo: 70 },
      esCafe: true,
      disponible: true,
      destacado: true,
    },
    {
      id: "latte-frio",
      nombre: "Latte frío",
      descripcion: "Espresso sobre leche fría y hielo.",
      categoria: "frios",
      ilustracion: "frio",
      precios: { chico: 55, mediano: 63, jumbo: 71 },
      esCafe: true,
      disponible: true,
    },
    {
      id: "frappe-caramelo",
      nombre: "Frappé de cajeta",
      descripcion: "Café, hielo y cajeta de Celaya. Temporada de invierno.",
      categoria: "frios",
      ilustracion: "frappe",
      precios: { mediano: 72, jumbo: 80 },
      esCafe: true,
      disponible: true,
      temporada: true,
    },
    {
      id: "matcha",
      nombre: "Matcha latte",
      descripcion: "Matcha ceremonial batido con leche. Frío o caliente.",
      categoria: "frios",
      ilustracion: "matcha",
      precios: { chico: 60, mediano: 68, jumbo: 76 },
      esCafe: false,
      disponible: true,
    },
    {
      id: "concha",
      nombre: "Concha de vainilla",
      descripcion: "Horneada cada mañana. Costra crujiente.",
      categoria: "panaderia",
      ilustracion: "concha",
      precios: { unico: 32 },
      esCafe: false,
      disponible: true,
    },
    {
      id: "croissant",
      nombre: "Croissant de mantequilla",
      descripcion: "Hojaldre francés, 27 capas.",
      categoria: "panaderia",
      ilustracion: "croissant",
      precios: { unico: 45 },
      esCafe: false,
      disponible: true,
    },
    {
      id: "galleta",
      nombre: "Galleta de chocolate",
      descripcion: "Chispas de chocolate amargo y sal de mar.",
      categoria: "panaderia",
      ilustracion: "galleta",
      precios: { unico: 35 },
      esCafe: false,
      disponible: true,
    },
    {
      id: "pan-elote",
      nombre: "Pan de elote",
      descripcion: "Húmedo, dulce y casero.",
      categoria: "panaderia",
      ilustracion: "pan",
      precios: { unico: 48 },
      esCafe: false,
      disponible: true,
    },
  ],
};
