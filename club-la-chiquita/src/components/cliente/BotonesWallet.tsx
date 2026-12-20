"use client";
import { useState } from "react";

/**
 * Botones de Apple Wallet y Google Wallet. La estructura está lista en /api/wallet/…
 * y en src/lib/wallet. Mientras no haya certificados, avisa que llega pronto.
 */
export function BotonesWallet({ slug }: { slug: string }) {
  const [mensaje, setMensaje] = useState<string | null>(null);
  const abrir = async (proveedor: "apple" | "google") => {
    const r = await fetch(`/api/wallet/${proveedor}?negocio=${slug}`);
    if (r.ok && r.headers.get("content-type")?.includes("pkpass")) {
      // Descarga del pase (.pkpass): es un archivo, no una página de la app.
      window.location.assign(new URL(`/api/wallet/${proveedor}?negocio=${slug}`, window.location.origin).href);
      return;
    }
    if (r.ok) {
      const { url } = await r.json();
      if (url) window.location.href = url;
      return;
    }
    setMensaje("Muy pronto podrás guardarla en tu cartera. Mientras, agrega esta app a tu pantalla de inicio.");
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => abrir("apple")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-black px-3 text-[14px] font-medium text-white ring-1 ring-white/15"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
            <path d="M16.4 12.6c0-2.5 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-1.9-1.5-.2-3 .9-3.7.9-.8 0-2-.9-3.2-.9-1.7 0-3.2 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.2.8 2.1-1.2 2.9-2.4c.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.4-.9-2.4-3.9ZM14.1 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.5 2.8-1.3Z" />
          </svg>
          Apple Wallet
        </button>
        <button
          onClick={() => abrir("google")}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-black px-3 text-[14px] font-medium text-white ring-1 ring-white/15"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z" />
            <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" />
            <path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z" />
            <path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.4 3-4.1 5.6-4.1Z" />
          </svg>
          Google Wallet
        </button>
      </div>
      {mensaje && (
        <p role="status" className="mt-3 text-[13.5px] text-tinta-2">
          {mensaje}
        </p>
      )}
    </div>
  );
}
