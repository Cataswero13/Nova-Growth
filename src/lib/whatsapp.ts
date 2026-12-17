import { contact } from "@/content";
import { track } from "./analytics";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const STORAGE_KEY = "ng_utm";

type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>> & { fbclid?: string; gclid?: string };

/** Lee los UTM de la URL y los guarda para toda la visita. */
export function captureUtm(): void {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Utm = {};
    UTM_KEYS.forEach((k) => {
      const v = params.get(k);
      if (v) found[k] = v.slice(0, 80);
    });
    if (params.get("fbclid")) found.fbclid = "1";
    if (params.get("gclid")) found.gclid = "1";
    if (Object.keys(found).length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
  } catch {
    /* sessionStorage no disponible: se ignora */
  }
}

function readUtm(): Utm {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") as Utm;
  } catch {
    return {};
  }
}

/** Texto "Vengo de: facebook / campaña X" para añadir al mensaje. */
export function utmLine(): string {
  const u = readUtm();
  const source = u.utm_source || (u.fbclid ? "facebook" : u.gclid ? "google" : "");
  if (!source) return "";
  const parts = [source, u.utm_medium, u.utm_campaign && `campaña ${u.utm_campaign}`, u.utm_content].filter(Boolean);
  return `Vengo de: ${parts.join(" / ")}`;
}

export const DEFAULT_MESSAGE = "Hola Nova Growth, me interesa trabajar con ustedes. ¿Me dan más información?";

export function waUrl(message: string = DEFAULT_MESSAGE): string {
  const extra = utmLine();
  const text = extra ? `${message}\n${extra}` : message;
  return `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/** Abre WhatsApp de forma confiable (también en el navegador interno de Facebook/Instagram). */
export function openWhatsApp(message: string, source: string): void {
  const url = waUrl(message);
  track("whatsapp_click", { source });
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (isTouch) {
    window.location.href = url;
    return;
  }
  // Nota: con "noopener" window.open siempre devuelve null, por eso se corta el vínculo a mano.
  const win = window.open(url, "_blank");
  if (win) win.opener = null;
  else window.location.href = url; // ventana emergente bloqueada
}
