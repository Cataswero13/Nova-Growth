"use client";

import { useEffect, useState } from "react";
import { ctaLabel, ctaMessage, contact } from "@/content";
import { openWhatsApp, DEFAULT_MESSAGE } from "@/lib/whatsapp";
import { WhatsApp } from "./ui/Icons";

/** Botón flotante de WhatsApp (escritorio) + barra fija inferior (celular). */
export default function StickyCtas() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Flotante */}
      <button
        type="button"
        onClick={() => openWhatsApp(DEFAULT_MESSAGE, "flotante")}
        aria-label="Escríbenos por WhatsApp"
        className={`fixed bottom-24 right-4 z-40 grid h-14 w-14 animate-pulse-gold place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-2 ring-gold/70 transition-all duration-500 hover:scale-105 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16 ${
          show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0 sm:pointer-events-auto sm:translate-y-0 sm:opacity-100"
        }`}
      >
        <WhatsApp className="h-7 w-7 sm:h-8 sm:w-8" />
      </button>

      {/* Barra inferior en celular */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-night/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-500 sm:hidden ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <a
          href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(ctaMessage)}`}
          data-wa-message={ctaMessage}
          data-wa-source="barra-movil"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-3.5 font-semibold text-night active:scale-[0.98]"
        >
          <WhatsApp className="h-5 w-5" />
          {ctaLabel}
        </a>
      </div>
    </>
  );
}
