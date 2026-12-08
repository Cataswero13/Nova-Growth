import type { MessagingProvider } from "./types";
import { waLinkProvider } from "./wa-link";

export type { MessagingProvider, OutgoingMessage } from "./types";

/** Proveedor activo. Cuando exista la API, se elegirá aquí según la configuración. */
export function getMessagingProvider(): MessagingProvider {
  return waLinkProvider;
}

export function buildWhatsAppLink(to: string, text: string) {
  return waLinkProvider.kind === "link" ? waLinkProvider.buildLink({ to, text }) : "";
}

export type TemplateVars = {
  nombre: string;
  negocio: string;
  sellos: number;
  faltan: number;
  recompensa: string;
};

export const TEMPLATE_PLACEHOLDERS = ["{nombre}", "{negocio}", "{sellos}", "{faltan}", "{recompensa}"] as const;

/** Reemplaza {nombre}, {negocio}, {sellos}, {faltan} y {recompensa}. */
export function fillTemplate(template: string, vars: TemplateVars) {
  return template.replace(/\{(nombre|negocio|sellos|faltan|recompensa)\}/g, (_, key: keyof TemplateVars) =>
    String(vars[key]),
  );
}
