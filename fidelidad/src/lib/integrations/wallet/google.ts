import type { WalletProvider } from "./types";

/**
 * PENDIENTE: Google Wallet (Loyalty pass).
 *
 * Requiere una cuenta de Google Wallet API (issuer) y una cuenta de servicio.
 * Variables: GOOGLE_WALLET_ISSUER_ID, GOOGLE_WALLET_SERVICE_ACCOUNT (JSON, base64)
 *
 * Flujo: crear una LoyaltyClass por negocio y un LoyaltyObject por tarjeta
 * (id = public_id), firmar un JWT "savetowallet" y redirigir a
 * https://pay.google.com/gp/v/save/<jwt>. Al dar un sello, actualizar el
 * objeto con la API REST (loyaltyPoints.balance = stamps_count).
 */
export const googleWallet: WalletProvider = {
  id: "google",
  label: "Guardar en Google Wallet",
  isEnabled: () => false,
  async createPass() {
    return new Response("Google Wallet todavía no está disponible.", { status: 501 });
  },
};
