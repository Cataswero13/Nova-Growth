import type { MessagingProvider } from "./types";

/**
 * PENDIENTE: API de WhatsApp Business (Cloud API de Meta).
 *
 * Variables a definir (secretas, solo en el servidor):
 *   WHATSAPP_CLOUD_TOKEN, WHATSAPP_PHONE_NUMBER_ID
 *
 * Notas para implementarlo:
 * - Los mensajes que inicia el negocio fuera de la ventana de 24 h deben usar
 *   plantillas aprobadas por Meta (no texto libre).
 * - Llamarlo SOLO desde Server Actions del dueño y guardar cada envío
 *   (tabla futura `messages`) para no repetir mensajes.
 */
export function isWhatsAppCloudEnabled() {
  return Boolean(process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

export const whatsappCloudProvider: MessagingProvider = {
  kind: "api",
  id: "whatsapp-cloud",
  async send() {
    return { ok: false, error: "La API de WhatsApp todavía no está configurada." };
  },
};
