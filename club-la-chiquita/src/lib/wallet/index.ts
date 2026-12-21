import "server-only";
// Estructura lista para Apple Wallet y Google Wallet. [MARCADOR] Falta conectar credenciales.
//
// Apple Wallet (.pkpass): requiere una cuenta de Apple Developer (99 USD/año), un Pass Type ID
// y su certificado. Variables: APPLE_PASS_TYPE_ID, APPLE_TEAM_ID, APPLE_PASS_CERT (p12 en base64),
// APPLE_PASS_CERT_PASSWORD, APPLE_WWDR_CERT. Librería sugerida: passkit-generator.
//
// Google Wallet: gratis. Requiere un Issuer ID y una cuenta de servicio de Google Cloud.
// Variables: GOOGLE_WALLET_ISSUER_ID, GOOGLE_WALLET_SERVICE_ACCOUNT (JSON). Se firma un JWT
// "savetowallet" con un loyaltyObject y se redirige a https://pay.google.com/gp/v/save/<jwt>.
//
// En ambos, el código de barras del pase es el mismo código del miembro (codigoCorto),
// para que la barra lo escanee igual que el QR de la app.
import type { Miembro, Negocio } from "../tipos";

export const walletApple = () => Boolean(process.env.APPLE_PASS_TYPE_ID && process.env.APPLE_PASS_CERT);
export const walletGoogle = () => Boolean(process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_WALLET_SERVICE_ACCOUNT);

/** Datos del pase en el formato de Apple (pass.json). */
export function paseApple(n: Negocio, m: Miembro, sellos: number) {
  return {
    formatVersion: 1,
    passTypeIdentifier: process.env.APPLE_PASS_TYPE_ID,
    teamIdentifier: process.env.APPLE_TEAM_ID,
    serialNumber: m.id,
    organizationName: n.config.nombre,
    description: n.config.nombreClub,
    logoText: n.config.nombreCorto,
    backgroundColor: "rgb(14,13,12)",
    foregroundColor: "rgb(240,231,215)",
    labelColor: "rgb(201,164,136)",
    storeCard: {
      primaryFields: [{ key: "sellos", label: "SELLOS", value: `${sellos} de ${n.config.sellos.porTarjeta}` }],
      secondaryFields: [{ key: "nombre", label: "MIEMBRO", value: m.nombre }],
      backFields: [{ key: "reglas", label: "Reglas", value: n.config.sellos.texto }],
    },
    barcodes: [{ format: "PKBarcodeFormatQR", message: m.codigoCorto, messageEncoding: "iso-8859-1" }],
  };
}

/** Objeto de lealtad en el formato de Google Wallet. */
export function objetoGoogle(n: Negocio, m: Miembro, sellos: number) {
  const issuer = process.env.GOOGLE_WALLET_ISSUER_ID;
  return {
    id: `${issuer}.${m.id}`,
    classId: `${issuer}.${n.slug}`,
    state: "ACTIVE",
    accountId: m.codigoCorto,
    accountName: m.nombre,
    loyaltyPoints: { label: "Sellos", balance: { string: `${sellos}/${n.config.sellos.porTarjeta}` } },
    barcode: { type: "QR_CODE", value: m.codigoCorto },
  };
}
