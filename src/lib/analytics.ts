/**
 * Envío de eventos a Meta Pixel y Google Analytics 4.
 * Si los IDs en content.ts están vacíos, estas funciones no hacen nada.
 */

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export type TrackEvent = "whatsapp_click" | "form_submit" | "calculator_submit";

export function track(event: TrackEvent, params: Params = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (event === "whatsapp_click") {
      window.fbq?.("track", "Contact", params);
      window.gtag?.("event", "click_whatsapp", params);
    } else if (event === "form_submit") {
      window.fbq?.("track", "Lead", params);
      window.gtag?.("event", "generate_lead", { ...params, method: "formulario" });
    } else if (event === "calculator_submit") {
      window.fbq?.("track", "Lead", { ...params, content_name: "calculadora" });
      window.gtag?.("event", "generate_lead", { ...params, method: "calculadora" });
    }
  } catch {
    /* nunca romper la página por analítica */
  }
}
