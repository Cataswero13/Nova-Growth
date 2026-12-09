"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { confetti } from "@/lib/confetti";
import { CARD_COOKIE_MAX_AGE, cardCookieName } from "@/lib/constants";

/**
 * - Recuerda la tarjeta en este navegador (por si la abrieron desde un enlace).
 * - Refresca cada 8 s mientras la pantalla está visible: el cliente ve
 *   aparecer su sello en cuanto se lo dan.
 * - Muestra un aviso (y confeti) cuando el número de sellos cambia.
 */
export function CardLive({
  slug,
  publicId,
  stamps,
  redemptions,
  required,
  color,
  textColor,
  emoji,
}: {
  slug: string;
  publicId: string;
  stamps: number;
  redemptions: number;
  required: number;
  color: string;
  textColor: string;
  emoji: string;
}) {
  const router = useRouter();
  const [initial] = useState({ stamps, redemptions });

  useEffect(() => {
    try {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${cardCookieName(slug)}=${publicId}; Max-Age=${CARD_COOKIE_MAX_AGE}; Path=/; SameSite=Lax${secure}`;
    } catch {
      // Cookies bloqueadas: la tarjeta sigue funcionando con su enlace.
    }
  }, [slug, publicId]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const id = window.setInterval(tick, 8000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [router]);

  const redeemed = redemptions > initial.redemptions;
  const stamped = !redeemed && stamps > initial.stamps;
  const full = stamped && stamps >= required;

  // Festejo: un poco de confeti con cada sello y más al completar o canjear.
  useEffect(() => {
    if (redeemed || stamped) confetti([color, "#f5c451", "#ffffff", "#e76f51"], redeemed || full);
  }, [stamps, redemptions, redeemed, stamped, full, color]);

  let message: string | null = null;
  if (redeemed) message = "🎉 ¡Recompensa canjeada! Disfrútala";
  else if (full) message = "🎉 ¡Completaste tu tarjeta! Pide tu recompensa";
  else if (stamped) {
    const left = required - stamps;
    message = `${emoji} ¡Nuevo sello! ${left === 1 ? "Solo te falta 1" : `Te faltan ${left}`}`;
  }

  if (!message) return null;
  return (
    <div
      key={`${stamps}-${redemptions}`}
      role="status"
      className="aviso fixed inset-x-4 top-4 z-50 mx-auto max-w-sm rounded-2xl px-5 py-4 text-center text-lg font-semibold shadow-lg"
      style={{ background: color, color: textColor }}
    >
      {message}
    </div>
  );
}
