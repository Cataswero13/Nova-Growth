"use client";

import { useEffect, useState } from "react";

const SNOOZE_DAYS = 30;

/**
 * Invitación a dejar reseña en Google. Se muestra a todos por igual (sin premio,
 * como exige Google). "Ahora no" la esconde 30 días; tras abrir el enlace ya no vuelve.
 */
export function ReviewPrompt({ slug, url, businessName, color, textColor }: {
  slug: string;
  url: string;
  businessName: string;
  color: string;
  textColor: string;
}) {
  const key = `sellito-resena-${slug}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let hiddenUntil = 0;
    try {
      hiddenUntil = Number(localStorage.getItem(key) ?? 0);
    } catch {
      // Sin almacenamiento: la mostramos igual.
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depende de localStorage, solo existe en el navegador
    setVisible(Date.now() > hiddenUntil);
  }, [key]);

  const hide = (days: number) => {
    try {
      localStorage.setItem(key, String(Date.now() + days * 86_400_000));
    } catch {}
    setVisible(false);
  };

  if (!visible) return null;
  return (
    <div className="panel mt-4 text-center">
      <p className="text-2xl" aria-hidden>⭐⭐⭐⭐⭐</p>
      <p className="mt-1 font-semibold">¿Te gusta {businessName}?</p>
      <p className="text-sm text-muted">Tu reseña en Google les ayuda muchísimo a que más gente los encuentre.</p>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => hide(3650)}
          className="btn w-full"
          style={{ background: color, color: textColor }}
        >
          Dejar mi reseña
        </a>
        <button type="button" onClick={() => hide(SNOOZE_DAYS)} className="btn btn-ghost">
          Ahora no
        </button>
      </div>
    </div>
  );
}
