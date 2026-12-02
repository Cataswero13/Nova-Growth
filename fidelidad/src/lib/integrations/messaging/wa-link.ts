import type { MessagingProvider } from "./types";

/** Enlace universal de WhatsApp: funciona en celular y en WhatsApp Web. */
export const waLinkProvider: MessagingProvider = {
  kind: "link",
  id: "wa-link",
  buildLink({ to, text }) {
    return `https://wa.me/${to.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
  },
};
