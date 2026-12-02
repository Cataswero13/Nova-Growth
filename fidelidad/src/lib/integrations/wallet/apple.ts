import type { WalletProvider } from "./types";

/**
 * PENDIENTE: Apple Wallet (.pkpass).
 *
 * Requiere cuenta de Apple Developer y un Pass Type ID. Variables:
 *   APPLE_PASS_TYPE_ID, APPLE_TEAM_ID, APPLE_PASS_CERT (PEM, base64),
 *   APPLE_PASS_KEY (PEM, base64), APPLE_WWDR_CERT (PEM, base64)
 *
 * Sugerencia: librería `passkit-generator`. El código de barras del pase debe
 * contener `${siteUrl}/t/${card.public_id}` (lo mismo que el QR de la tarjeta)
 * para que el barista lo escanee igual. Para actualizar sellos en el pase se
 * necesita el web service de Apple (tabla futura `wallet_registrations`).
 */
export const appleWallet: WalletProvider = {
  id: "apple",
  label: "Agregar a Apple Wallet",
  isEnabled: () => false,
  async createPass() {
    return new Response("Apple Wallet todavía no está disponible.", { status: 501 });
  },
};
