// Utilidades criptográficas del servidor (sin dependencias externas).
import { createHash, createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";

const SECRETO_DESARROLLO = "club-la-chiquita-solo-para-desarrollo-cambia-esto";

export function secreto() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_MODO_DEMO !== "1" && process.env.NEXT_PHASE !== "phase-production-build") {
    throw new Error("Falta SESSION_SECRET (mínimo 32 caracteres) en las variables de entorno.");
  }
  return SECRETO_DESARROLLO;
}

export const hmac = (texto: string, clave = secreto()) => createHmac("sha256", clave).update(texto).digest("base64url");
export const sha256 = (texto: string) => createHash("sha256").update(texto).digest("hex");

export function igualSeguro(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

// ---------- PIN del personal (scrypt con sal) ----------
export function hashPin(pin: string, sal = randomBytes(12).toString("base64url")) {
  return `scrypt$${sal}$${scryptSync(pin, sal, 32).toString("base64url")}`;
}
export function verificarPin(pin: string, guardado: string) {
  const [, sal, hash] = guardado.split("$");
  if (!sal || !hash) return false;
  return igualSeguro(scryptSync(pin, sal, 32).toString("base64url"), hash);
}

// ---------- Identificadores ----------
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I/L para leerlo en voz alta
export function codigoLegible(n: number) {
  let s = "";
  for (let i = 0; i < n; i++) s += ALFABETO[randomInt(ALFABETO.length)];
  return s;
}
export const idAleatorio = (bytes = 18) => randomBytes(bytes).toString("base64url");
export const codigoNumerico = (n = 6) => Array.from({ length: n }, () => randomInt(10)).join("");
export const uuid = () => crypto.randomUUID();
