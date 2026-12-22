/** Cookie donde el cliente guarda su tarjeta de cada negocio. */
export const cardCookieName = (slug: string) => `tarjeta_${slug}`;
export const CARD_COOKIE_MAX_AGE = 60 * 60 * 24 * 400; // ~13 meses (máximo que aceptan los navegadores)

/** Negocio que el dueño tiene abierto en el panel (cuando tiene varios). */
export const ACTIVE_BUSINESS_COOKIE = "negocio_activo";
/** Máximo de negocios por cuenta. */
export const MAX_BUSINESSES_PER_OWNER = 10;

/** Cookie httpOnly con el token de sesión del barista. */
export const BARISTA_COOKIE = "barista_sesion";
export const BARISTA_COOKIE_MAX_AGE = 60 * 60 * 14; // un turno largo (igual que en la base de datos)
/** Sesiones del equipo en otros negocios del mismo dispositivo (lista JSON de tokens). */
export const BARISTA_SESSIONS_COOKIE = "barista_sesiones";
/** Máximo de negocios con sesión de equipo abierta en un mismo dispositivo. */
export const MAX_BARISTA_SESSIONS = 5;

export const COUNTRY_CODES = [
  { code: "52", label: "🇲🇽 +52" },
  { code: "57", label: "🇨🇴 +57" },
  { code: "54", label: "🇦🇷 +54" },
  { code: "56", label: "🇨🇱 +56" },
  { code: "51", label: "🇵🇪 +51" },
  { code: "593", label: "🇪🇨 +593" },
  { code: "502", label: "🇬🇹 +502" },
  { code: "506", label: "🇨🇷 +506" },
  { code: "507", label: "🇵🇦 +507" },
  { code: "58", label: "🇻🇪 +58" },
  { code: "598", label: "🇺🇾 +598" },
  { code: "591", label: "🇧🇴 +591" },
  { code: "595", label: "🇵🇾 +595" },
  { code: "503", label: "🇸🇻 +503" },
  { code: "504", label: "🇭🇳 +504" },
  { code: "505", label: "🇳🇮 +505" },
  { code: "1", label: "🇺🇸 +1" },
  { code: "34", label: "🇪🇸 +34" },
];

export const TIMEZONES = [
  { value: "America/Mexico_City", label: "Ciudad de México" },
  { value: "America/Monterrey", label: "Monterrey" },
  { value: "America/Tijuana", label: "Tijuana" },
  { value: "America/Cancun", label: "Cancún" },
  { value: "America/Hermosillo", label: "Hermosillo" },
  { value: "America/Mazatlan", label: "Mazatlán / La Paz" },
  { value: "America/Bogota", label: "Bogotá" },
  { value: "America/Lima", label: "Lima" },
  { value: "America/Guayaquil", label: "Guayaquil" },
  { value: "America/Santiago", label: "Santiago" },
  { value: "America/Argentina/Buenos_Aires", label: "Buenos Aires" },
  { value: "America/Montevideo", label: "Montevideo" },
  { value: "America/Caracas", label: "Caracas" },
  { value: "America/Guatemala", label: "Guatemala / Centroamérica" },
  { value: "America/Panama", label: "Panamá" },
  { value: "America/La_Paz", label: "La Paz" },
  { value: "America/Asuncion", label: "Asunción" },
  { value: "Europe/Madrid", label: "Madrid" },
  { value: "America/New_York", label: "Nueva York / Miami" },
  { value: "America/Los_Angeles", label: "Los Ángeles" },
];
