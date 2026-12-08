const LOCALE = "es-MX";

export function formatDate(iso: string | null | undefined, timeZone?: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric", timeZone }).format(
    new Date(iso),
  );
}

export function formatDateTime(iso: string | null | undefined, timeZone?: string) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(iso));
}

export function formatBirthday(date: string | null | undefined) {
  if (!date) return "—";
  const [, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, m - 1, d)),
  );
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat(LOCALE).format(n);
}

/** "hace 3 días", "hace 2 h"… */
export function timeAgo(iso: string | null | undefined) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  if (min < 1) return "justo ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? "hace 1 día" : `hace ${d} días`;
}

/** Formatea 525512345678 como +52 55 1234 5678 (aprox., solo para mostrar). */
export function formatPhone(digits: string) {
  if (/^52\d{10}$/.test(digits)) return `+52 ${digits.slice(2, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
  return `+${digits}`;
}

/** plural(1, "visita") -> "1 visita"; plural(3, "visita") -> "3 visitas" */
export function plural(n: number, singular: string, pluralForm = `${singular}s`) {
  return `${formatNumber(n)} ${n === 1 ? singular : pluralForm}`;
}

export const WEEKDAYS_SHORT = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
export const WEEKDAYS_LONG = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
