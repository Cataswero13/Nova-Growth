import "server-only";

// Envío de mensajes por WhatsApp. Proveedor según WHATSAPP_PROVEEDOR:
//   "consola" (por defecto): modo de prueba, imprime el mensaje en la terminal del servidor.
//   "meta":   API oficial de WhatsApp Business (Cloud API). Requiere WHATSAPP_TOKEN y WHATSAPP_PHONE_NUMBER_ID.
//   "twilio": Twilio. Requiere TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN y TWILIO_WHATSAPP_FROM (ej. whatsapp:+14155238886).
//
// IMPORTANTE (Meta): los mensajes que inicia el negocio deben usar plantillas aprobadas.
// Los nombres de plantilla se configuran con WHATSAPP_PLANTILLA_CODIGO y WHATSAPP_PLANTILLA_AVISO.

export type TipoMensaje = "codigo" | "aviso";
export interface Mensaje {
  para: string; // E.164
  texto: string;
  tipo: TipoMensaje;
  /** Variables para la plantilla de Meta (en orden). */
  variables?: string[];
}
export interface ResultadoEnvio {
  ok: boolean;
  proveedor: string;
  error?: string;
}

export const proveedorWhatsApp = () => (process.env.WHATSAPP_PROVEEDOR ?? "consola") as "consola" | "meta" | "twilio";

export async function enviarWhatsApp(m: Mensaje): Promise<ResultadoEnvio> {
  const proveedor = proveedorWhatsApp();
  try {
    if (proveedor === "meta") return await enviarMeta(m);
    if (proveedor === "twilio") return await enviarTwilio(m);
  } catch (e) {
    console.error("[whatsapp] error", e);
    return { ok: false, proveedor, error: e instanceof Error ? e.message : String(e) };
  }
  console.log(`\n┌─ WhatsApp (modo de prueba) → ${m.para}\n│ ${m.texto.replace(/\n/g, "\n│ ")}\n└─────────────────────────────\n`);
  return { ok: true, proveedor: "consola" };
}

async function enviarMeta(m: Mensaje): Promise<ResultadoEnvio> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) return { ok: false, proveedor: "meta", error: "Faltan WHATSAPP_TOKEN o WHATSAPP_PHONE_NUMBER_ID" };
  const plantilla = m.tipo === "codigo" ? process.env.WHATSAPP_PLANTILLA_CODIGO : process.env.WHATSAPP_PLANTILLA_AVISO;
  const cuerpo = plantilla
    ? {
        messaging_product: "whatsapp",
        to: m.para.replace("+", ""),
        type: "template",
        template: {
          name: plantilla,
          language: { code: "es_MX" },
          components: [
            { type: "body", parameters: (m.variables ?? [m.texto]).map((t) => ({ type: "text", text: t })) },
            // Las plantillas de autenticación de Meta llevan el código también en el botón "Copiar código".
            ...(m.tipo === "codigo" && m.variables?.[0]
              ? [{ type: "button", sub_type: "url", index: "0", parameters: [{ type: "text", text: m.variables[0] }] }]
              : []),
          ],
        },
      }
    : { messaging_product: "whatsapp", to: m.para.replace("+", ""), type: "text", text: { body: m.texto } };
  const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
  });
  return r.ok ? { ok: true, proveedor: "meta" } : { ok: false, proveedor: "meta", error: await r.text() };
}

async function enviarTwilio(m: Mensaje): Promise<ResultadoEnvio> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const tok = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;
  if (!sid || !tok || !from) return { ok: false, proveedor: "twilio", error: "Faltan credenciales de Twilio" };
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${sid}:${tok}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ From: from, To: `whatsapp:${m.para}`, Body: m.texto }),
  });
  return r.ok ? { ok: true, proveedor: "twilio" } : { ok: false, proveedor: "twilio", error: await r.text() };
}

/** Enlace wa.me para compartir desde el celular del cliente (regalos, invitaciones). */
export const enlaceCompartir = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;
