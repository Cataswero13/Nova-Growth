import { appleWallet } from "./apple";
import { googleWallet } from "./google";
import type { WalletProvider, WalletProviderId } from "./types";

export type { WalletProvider, WalletProviderId } from "./types";

const PROVIDERS: Record<WalletProviderId, WalletProvider> = { apple: appleWallet, google: googleWallet };

export function getWalletProvider(id: string): WalletProvider | null {
  return id in PROVIDERS ? PROVIDERS[id as WalletProviderId] : null;
}

/** Proveedores con credenciales configuradas (sin ellas la tarjeta no muestra el botón). */
export function getEnabledWalletProviders(): Pick<WalletProvider, "id" | "label">[] {
  return Object.values(PROVIDERS)
    .filter((p) => p.isEnabled())
    .map(({ id, label }) => ({ id, label }));
}
