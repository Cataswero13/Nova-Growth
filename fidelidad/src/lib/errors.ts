// Códigos que devuelven las funciones de la base de datos -> mensaje para la persona.
const MESSAGES: Record<string, string> = {
  negocio_no_existe: "Este negocio no existe. Revisa el enlace o el QR.",
  whatsapp_invalido: "Revisa tu número de WhatsApp (solo números, con lada).",
  nombre_invalido: "Escribe un nombre válido.",
  cumple_invalido: "Revisa tu fecha de cumpleaños.",
  pin_incorrecto: "PIN incorrecto.",
  bloqueado: "Demasiados intentos. Espera unos minutos.",
  demasiados_registros: "Demasiados registros desde esta conexión. Espera un minuto e inténtalo de nuevo.",
  sesion_invalida: "Tu sesión terminó. Vuelve a ingresar tu PIN.",
  tarjeta_no_existe: "No encontramos esa tarjeta.",
  otro_negocio: "Esta tarjeta es de otro negocio.",
  tarjeta_llena: "La tarjeta está completa: primero canjea la recompensa.",
  espera: "Ya recibió un sello hace menos de 60 minutos.",
  tarjeta_incompleta: "Aún no completa los sellos para canjear.",
  premio_no_existe: "Ese regalo ya no existe en la tarjeta. Busca la tarjeta otra vez.",
  premio_ya_canjeado: "Ese regalo ya se entregó.",
  sin_permiso: "No tienes permiso para hacer esto.",
  cantidad_invalida: "Elige de 1 a 50 sellos.",
  pin_invalido: "El PIN debe tener de 4 a 6 números.",
  sin_suscripcion: "Las tarjetas de este negocio están en pausa por ahora. Avísale al encargado.",
  pin_repetido: "Otro empleado ya usa ese PIN. Elige uno distinto.",
};

export function errorMessage(code: string | undefined | null): string {
  return (code && MESSAGES[code]) || "Algo salió mal. Intenta de nuevo.";
}
