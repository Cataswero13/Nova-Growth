// Tipos compartidos del Club. Los nombres siguen el lenguaje del negocio.

export type Tamano = "chico" | "mediano" | "jumbo";
export type Categoria = "calientes" | "frios" | "panaderia";
export type Ilustracion =
  | "espresso"
  | "americano"
  | "latte"
  | "capuchino"
  | "mocha"
  | "chai"
  | "frio"
  | "frappe"
  | "matcha"
  | "concha"
  | "croissant"
  | "galleta"
  | "pan";

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: Categoria;
  ilustracion: Ilustracion;
  /** Precio por tamaño en pesos. Si un tamaño no existe, se omite. Panadería usa "unico". */
  precios: Partial<Record<Tamano | "unico", number>>;
  /** Si es café, la compra en tamaño mediano o jumbo suma sello. */
  esCafe: boolean;
  disponible: boolean;
  destacado?: boolean;
  temporada?: boolean;
}

export interface Nivel {
  id: string;
  nombre: string;
  /** Visitas en los últimos 12 meses para alcanzar el nivel. */
  visitasMinimas: number;
  beneficios: string[];
  /** Este nivel recibe sellos dobles en los días configurados. */
  sellosDobles: boolean;
}

export interface Horario {
  /** 0 = domingo … 6 = sábado */
  dia: number;
  abre: string; // "07:30"
  cierra: string; // "21:00"
  cerrado: boolean;
}

export interface ConfigNegocio {
  nombre: string;
  nombreCorto: string;
  nombreClub: string;
  ciudad: string;
  zonaHoraria: string;
  moneda: "MXN";
  whatsappNegocio: string;
  direccion: string;
  marca: {
    logoUrl: string | null; // data URL o ruta; null = logotipo recreado en SVG
    colores: { fondo: string; superficie: string; cobre: string; crema: string };
    iconoSello: "monograma" | "taza";
  };
  sellos: {
    porTarjeta: number; // sellos de café (10)
    unoPorDia: boolean;
    tamanosQueSuman: Tamano[];
    selloDeBienvenida: boolean;
    selloPorInvitar: boolean;
    texto: string; // leyenda de la tarjeta
  };
  premios: { id: string; nombre: string; descripcion: string; activo: boolean }[];
  sellosDobles: { dias: number[]; activo: boolean };
  niveles: Nivel[];
  cumpleanos: { activo: boolean; diasAntes: number; diasDespues: number; regalo: string };
  pedidos: { activo: boolean; tiemposMinutos: number[] };
  regalos: { montos: number[] };
  horarios: Horario[];
  menu: Producto[];
}

export interface Negocio {
  id: string;
  slug: string;
  config: ConfigNegocio;
  creadoEn: string;
}

export interface Miembro {
  id: string;
  negocioId: string;
  nombre: string;
  telefono: string; // E.164: +5215512345678
  cumple: string | null; // "MM-DD"
  codigoInvitacion: string; // SOFIA-7Q
  invitadoPor: string | null; // id de miembro
  codigoCorto: string; // 6 letras para teclear en caja
  qrId: string; // id aleatorio que va dentro del QR dinámico
  bebidaFavorita: string | null;
  aceptaAvisos: boolean;
  creadoEn: string;
}

export type TipoSello = "visita" | "bono";
export type OrigenSello = "barra" | "pedido" | "bienvenida" | "invitacion" | "ajuste";

export interface Sello {
  id: string;
  negocioId: string;
  miembroId: string;
  tipo: TipoSello;
  origen: OrigenSello;
  cantidad: number; // 1, o 2 en días de sellos dobles
  tamano: Tamano | null;
  dia: string; // YYYY-MM-DD en la zona del negocio
  personalId: string | null;
  creadoEn: string;
}

export type EstadoPremio = "disponible" | "canjeado";
export interface Premio {
  id: string;
  negocioId: string;
  miembroId: string;
  nombre: string;
  descripcion: string;
  origen: "tarjeta" | "cumpleanos" | "cortesia";
  /** clave única para no duplicar: "tarjeta:3:premio-1", "cumple:2026" */
  clave: string;
  estado: EstadoPremio;
  creadoEn: string;
  canjeadoEn: string | null;
  personalId: string | null;
}

export type EstadoPedido = "nuevo" | "preparando" | "listo" | "entregado" | "cancelado";
export interface LineaPedido {
  productoId: string;
  nombre: string;
  tamano: Tamano | "unico";
  cantidad: number;
  precio: number;
  esCafe: boolean;
}
export interface Pedido {
  id: string;
  negocioId: string;
  miembroId: string;
  folio: string; // "A-27"
  lineas: LineaPedido[];
  total: number;
  recogerEn: string; // ISO
  nota: string;
  estado: EstadoPedido;
  creadoEn: string;
  actualizadoEn: string;
  entregadoEn: string | null;
}

export type TipoAviso = "promo" | "cumpleanos" | "pedido" | "te-extranamos" | "premio" | "regalo" | "bienvenida";
export interface Aviso {
  id: string;
  negocioId: string;
  miembroId: string;
  tipo: TipoAviso;
  titulo: string;
  cuerpo: string;
  enlace: string | null;
  creadoEn: string;
  leidoEn: string | null;
  campanaId: string | null;
}

export type Segmento = { tipo: "todos" } | { tipo: "inactivos"; dias: number } | { tipo: "nivel"; nivelId: string } | { tipo: "cumpleaneros" };

export interface Campana {
  id: string;
  negocioId: string;
  plantilla: string;
  titulo: string;
  cuerpo: string;
  segmento: Segmento;
  destinatarios: number;
  creadoEn: string;
}

export interface MovimientoRegalo {
  monto: number; // negativo = cobro
  en: string;
  personalId: string | null;
}
export interface TarjetaRegalo {
  id: string;
  negocioId: string;
  codigo: string; // LC-7K2M-9QXP
  monto: number;
  saldo: number;
  deMiembroId: string | null;
  deNombre: string;
  paraNombre: string;
  mensaje: string;
  movimientos: MovimientoRegalo[];
  creadoEn: string;
}

export type Rol = "barista" | "dueno";
export interface Personal {
  id: string;
  negocioId: string;
  nombre: string;
  rol: Rol;
  pinHash: string;
  activo: boolean;
}

export interface CodigoAcceso {
  telefono: string;
  negocioId: string;
  codigoHash: string;
  enlaceHash: string;
  expira: string;
  intentos: number;
}
