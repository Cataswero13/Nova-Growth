export type OutgoingMessage = {
  /** Teléfono solo con dígitos y código de país, ej. 525512345678 */
  to: string;
  text: string;
};

/**
 * Un proveedor de mensajes. Hoy solo existe "link" (abre WhatsApp en el
 * teléfono del dueño); mañana puede existir "api" (envío desde el servidor).
 */
export type MessagingProvider =
  | { kind: "link"; id: string; buildLink(message: OutgoingMessage): string }
  | { kind: "api"; id: string; send(message: OutgoingMessage): Promise<{ ok: boolean; error?: string }> };
