import "server-only";
import { createSign } from "node:crypto";
import type { PublicCard } from "@/lib/types";
import type { WalletProvider } from "./types";

/**
 * Google Wallet (pase de lealtad). Gratis: solo requiere una cuenta de emisor en
 * la Google Pay & Wallet Console y una cuenta de servicio de Google Cloud.
 *
 * Variables (en Vercel):
 *   GOOGLE_WALLET_ISSUER_ID        número de emisor (Issuer ID) de la consola
 *   GOOGLE_WALLET_SERVICE_ACCOUNT  JSON de la llave de la cuenta de servicio (tal cual o en base64)
 *
 * - Una LoyaltyClass por negocio  (id: <issuer>.sellito-<slug>)
 * - Un LoyaltyObject por tarjeta  (id: <issuer>.sellito-<código>)
 *   El prefijo "sellito-" es del nombre anterior de la app: no lo cambies o los pases
 *   ya guardados en Google Wallet dejarían de actualizarse.
 * El botón crea (o refresca) ambos con la API REST, firma un JWT "savetowallet"
 * que solo menciona el id del objeto (así el enlace queda corto) y redirige a pay.google.com.
 * Cada sello o canje actualiza el objeto con la API REST (ver updateGoogleWalletCard).
 */

type ServiceAccount = { client_email: string; private_key: string };

const API = "https://walletobjects.googleapis.com/walletobjects/v1";

function config(): { issuerId: string; account: ServiceAccount } | null {
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim();
  const raw = process.env.GOOGLE_WALLET_SERVICE_ACCOUNT?.trim();
  if (!issuerId || !raw) return null;
  try {
    const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const account = JSON.parse(json) as ServiceAccount;
    if (!account.client_email || !account.private_key) return null;
    return { issuerId, account };
  } catch {
    return null;
  }
}

const b64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

/** JWT RS256 firmado con la llave de la cuenta de servicio (sin dependencias). */
export function signJwt(payload: Record<string, unknown>, privateKey: string) {
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(payload));
  const signature = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey);
  return `${head}.${body}.${b64url(signature)}`;
}

/** Solo letras, números, punto, guion y guion bajo (regla de Google para ids). */
const safeId = (s: string) => s.replace(/[^a-zA-Z0-9._-]/g, "_");
export const classId = (issuerId: string, slug: string) => `${issuerId}.sellito-${safeId(slug)}`;
export const objectId = (issuerId: string, code: string) => `${issuerId}.sellito-${safeId(code)}`;

function balance(stamps: number, required: number) {
  return stamps >= required ? `¡${required} de ${required}! Pide tu recompensa` : `${stamps} de ${required}`;
}

export function buildLoyaltyClass(issuerId: string, business: PublicCard["business"], siteUrl: string) {
  return {
    id: classId(issuerId, business.slug),
    issuerName: business.name.slice(0, 60),
    programName: "Tarjeta de sellos",
    programLogo: {
      sourceUri: { uri: `${siteUrl}/n/${business.slug}/icono` },
      contentDescription: { defaultValue: { language: "es", value: business.name } },
    },
    hexBackgroundColor: business.color,
    countryCode: "MX",
    reviewStatus: "UNDER_REVIEW",
    multipleDevicesAndHoldersAllowedStatus: "ONE_USER_ALL_DEVICES",
  };
}

export function buildLoyaltyObject(issuerId: string, card: PublicCard, siteUrl: string) {
  const { business } = card;
  const cardUrl = `${siteUrl}/t/${card.public_id}`;
  return {
    id: objectId(issuerId, card.code),
    classId: classId(issuerId, business.slug),
    state: "ACTIVE",
    accountId: card.code,
    accountName: card.first_name,
    loyaltyPoints: { label: "Sellos", balance: { string: balance(card.stamps_count, business.stamps_required) } },
    // El mismo contenido que el QR de la tarjeta: el escáner del equipo lo lee igual.
    barcode: { type: "QR_CODE", value: cardUrl, alternateText: card.code },
    textModulesData: [
      { id: "recompensa", header: `Al juntar ${business.stamps_required} sellos`, body: business.reward_text },
    ],
    linksModuleData: { uris: [{ id: "tarjeta", uri: cardUrl, description: "Ver mi tarjeta" }] },
  };
}

// ---------------------------------------------------------------- API REST

let cachedToken: { value: string; expires: number } | null = null;

async function accessToken(account: ServiceAccount) {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.value;
  const now = Math.floor(Date.now() / 1000);
  const assertion = signJwt(
    {
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/wallet_object.issuer",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    },
    account.private_key,
  );
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
  });
  if (!res.ok) throw new Error(`Google OAuth ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return data.access_token;
}

async function request(method: "POST" | "PATCH", path: string, body: unknown, account: ServiceAccount) {
  return fetch(`${API}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken(account)}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function patch(path: string, body: unknown) {
  const cfg = config();
  if (!cfg) return;
  const res = await request("PATCH", path, body, cfg.account);
  // 404 = esa tarjeta (o negocio) nunca se guardó en Google Wallet: no hay nada que actualizar.
  if (!res.ok && res.status !== 404) console.error("Google Wallet", path, res.status, await res.text());
}

/** Crea el recurso; si ya existe (409), lo actualiza con los datos actuales. */
async function upsert(kind: "loyaltyClass" | "loyaltyObject", resource: { id: string }, account: ServiceAccount) {
  let res = await request("POST", kind, resource, account);
  if (res.status === 409) {
    const { id, ...fields } = resource;
    res = await request("PATCH", `${kind}/${id}`, fields, account);
  }
  if (!res.ok) throw new Error(`Google Wallet ${kind} ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/** Actualiza los sellos del pase después de un sello o canje. Nunca lanza error. */
export async function updateGoogleWalletCard(card: { code: string; stamps_count: number; stamps_required: number }) {
  const cfg = config();
  if (!cfg) return;
  try {
    await patch(`loyaltyObject/${objectId(cfg.issuerId, card.code)}`, {
      loyaltyPoints: { label: "Sellos", balance: { string: balance(card.stamps_count, card.stamps_required) } },
    });
  } catch (err) {
    console.error("Google Wallet", err);
  }
}

/** Refleja en los pases un cambio de nombre, color o logo del negocio. Nunca lanza error. */
export async function updateGoogleWalletBusiness(business: PublicCard["business"], siteUrl: string) {
  const cfg = config();
  if (!cfg) return;
  try {
    const { id, ...fields } = buildLoyaltyClass(cfg.issuerId, business, siteUrl);
    await patch(`loyaltyClass/${id}`, fields);
  } catch (err) {
    console.error("Google Wallet", err);
  }
}

export const googleWallet: WalletProvider = {
  id: "google",
  label: "Agregar a Google Wallet",
  isEnabled: () => config() !== null,
  async createPass(card, siteUrl) {
    const cfg = config();
    if (!cfg) return new Response("Google Wallet no está configurado.", { status: 501 });
    const object = buildLoyaltyObject(cfg.issuerId, card, siteUrl);
    try {
      await upsert("loyaltyClass", buildLoyaltyClass(cfg.issuerId, card.business, siteUrl), cfg.account);
      await upsert("loyaltyObject", object, cfg.account);
    } catch (err) {
      console.error(err);
      return new Response("No pudimos crear tu pase de Google Wallet. Intenta de nuevo en un momento.", { status: 502 });
    }
    const jwt = signJwt(
      {
        iss: cfg.account.client_email,
        aud: "google",
        typ: "savetowallet",
        origins: [siteUrl],
        payload: { loyaltyObjects: [{ id: object.id }] },
      },
      cfg.account.private_key,
    );
    return Response.redirect(`https://pay.google.com/gp/v/save/${jwt}`, 302);
  },
};
