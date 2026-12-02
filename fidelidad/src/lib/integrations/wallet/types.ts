import type { PublicCard } from "@/lib/types";

export type WalletProviderId = "apple" | "google";

export interface WalletProvider {
  id: WalletProviderId;
  /** Texto del botón, ej. "Agregar a Apple Wallet". */
  label: string;
  /** true cuando las credenciales están configuradas. */
  isEnabled(): boolean;
  /**
   * Respuesta para /api/wallet/[provider]/[publicId]:
   * - Apple: archivo .pkpass firmado (application/vnd.apple.pkpass).
   * - Google: redirección a https://pay.google.com/gp/v/save/<jwt>.
   */
  createPass(card: PublicCard, siteUrl: string): Promise<Response>;
}
