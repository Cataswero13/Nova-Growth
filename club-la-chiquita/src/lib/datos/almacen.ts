import type { Aviso, Campana, CodigoAcceso, ConfigNegocio, Miembro, MovimientoRegalo, Negocio, Pedido, Personal, Premio, Sello, TarjetaRegalo } from "../tipos";

export type CampoMiembro = "telefono" | "codigoInvitacion" | "codigoCorto" | "qrId";

/**
 * Todo el acceso a datos pasa por aquí. Hay dos implementaciones:
 *  - memoria.ts  → modo demo, sin cuentas (se reinicia al apagar el servidor)
 *  - supabase.ts → producción, con Postgres + RLS
 * Las reglas del negocio viven en ../club.ts y no dependen de cuál se use.
 */
export interface Almacen {
  modo: "demo" | "supabase";

  negocioPorSlug(slug: string): Promise<Negocio | null>;
  negocio(id: string): Promise<Negocio | null>;
  guardarConfig(id: string, config: ConfigNegocio): Promise<void>;

  miembro(id: string): Promise<Miembro | null>;
  miembroPor(negocioId: string, campo: CampoMiembro, valor: string): Promise<Miembro | null>;
  miembros(negocioId: string): Promise<Miembro[]>;
  /** Devuelve "duplicado" si el teléfono ya existe en ese negocio. */
  crearMiembro(m: Miembro): Promise<"ok" | "duplicado">;
  actualizarMiembro(id: string, cambios: Partial<Pick<Miembro, "nombre" | "cumple" | "bebidaFavorita" | "aceptaAvisos">>): Promise<void>;

  sellosDe(miembroId: string): Promise<Sello[]>;
  sellosDelNegocio(negocioId: string, desdeISO?: string): Promise<Sello[]>;
  /** Devuelve "duplicado" si ya hay un sello de visita ese día (regla de 1 por día, la aplica la base). */
  crearSello(s: Sello): Promise<"ok" | "duplicado">;

  premiosDe(miembroId: string): Promise<Premio[]>;
  premiosDelNegocio(negocioId: string): Promise<Premio[]>;
  crearPremio(p: Premio): Promise<"ok" | "duplicado">;
  /** Canje atómico: solo si sigue disponible. */
  canjearPremio(id: string, personalId: string, en: string): Promise<Premio | null>;

  crearPedido(p: Pedido): Promise<void>;
  pedido(id: string): Promise<Pedido | null>;
  pedidosDe(miembroId: string): Promise<Pedido[]>;
  pedidosDelNegocio(negocioId: string, desdeISO?: string): Promise<Pedido[]>;
  actualizarPedido(id: string, cambios: Partial<Pick<Pedido, "estado" | "actualizadoEn" | "entregadoEn">>): Promise<Pedido | null>;

  crearAvisos(a: Aviso[]): Promise<void>;
  avisosDe(miembroId: string): Promise<Aviso[]>;
  marcarAvisosLeidos(miembroId: string, en: string): Promise<void>;

  crearCampana(c: Campana): Promise<void>;
  campanas(negocioId: string): Promise<Campana[]>;

  crearRegalo(t: TarjetaRegalo): Promise<void>;
  regaloPorCodigo(negocioId: string, codigo: string): Promise<TarjetaRegalo | null>;
  regalosDe(miembroId: string): Promise<TarjetaRegalo[]>;
  /** Cobro atómico: solo si hay saldo suficiente. */
  cobrarRegalo(id: string, mov: MovimientoRegalo): Promise<TarjetaRegalo | null>;

  personal(negocioId: string): Promise<Personal[]>;

  guardarCodigo(c: CodigoAcceso): Promise<void>;
  codigo(negocioId: string, telefono: string): Promise<CodigoAcceso | null>;
  sumarIntentoCodigo(negocioId: string, telefono: string): Promise<void>;
  borrarCodigo(negocioId: string, telefono: string): Promise<void>;

  /** Cuenta eventos en una ventana de tiempo (para frenar ataques de fuerza bruta). */
  contar(clave: string, ventanaSegundos: number): Promise<number>;

  /** Borra los datos del negocio y vuelve a cargar la demostración. */
  reiniciarDemo(): Promise<void>;
}
