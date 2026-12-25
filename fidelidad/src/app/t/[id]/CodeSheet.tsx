"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Botón fijo "Mostrar mi código" (como el "Scan" de Starbucks): abre el QR a
 * pantalla completa, en blanco, para que se escanee rápido en el mostrador.
 * El QR llega ya dibujado desde el servidor (`children`).
 */
export function CodeSheet({ code, children }: { code: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-crema via-crema/95 to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 print:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mx-auto flex h-14 w-full max-w-md items-center justify-center gap-2.5 rounded-2xl bg-ink text-[17px] font-bold text-white shadow-[0_10px_24px_rgba(31,21,16,0.28)] active:scale-[0.98]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2" />
          </svg>
          Mostrar mi código
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tu código"
          className="codigo-abierto fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-center text-ink"
          onClick={() => setOpen(false)}
        >
          <p className="text-lg font-semibold">Muestra este código a quien te atiende</p>
          <div className="mt-6 w-full max-w-[320px]">{children}</div>
          <p className="mt-6 text-sm text-muted">Si no se puede escanear, dicta este código:</p>
          <p className="mt-1 font-mono text-3xl font-bold tracking-[0.3em]">{code}</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-10 h-12 rounded-full border border-line px-8 font-semibold"
          >
            Listo
          </button>
        </div>
      )}
    </>
  );
}
