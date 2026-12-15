"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Logo from "./ui/Logo";
import { nav, ctaLabel, ctaMessage, contact } from "@/content";
import { Close, Menu, WhatsApp } from "./ui/Icons";

const waHref = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(ctaMessage)}`;
import WhatsAppButton from "./ui/WhatsAppButton";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open ? "border-b border-white/10 bg-night/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-[4.5rem] sm:px-8">
        <Link href="/" aria-label="Nova Growth, inicio" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm font-medium text-white/75 transition-colors hover:text-gold-light">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={waHref}
            data-wa-message={ctaMessage}
            data-wa-source="header"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-gold-light sm:inline-flex"
          >
            <WhatsApp className="h-4 w-4" />
            {ctaLabel}
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-white lg:hidden"
          >
            {open ? <Close className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/10 bg-night px-5 pb-10 pt-6 lg:hidden"
      >
        <ul className="flex flex-col">
          {nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-white/10 py-5 font-display text-2xl text-white"
              >
                {item.label}
                <span className="text-gold">→</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3">
          <WhatsAppButton source="menu-movil" message={ctaMessage} className="py-4">
            {ctaLabel}
          </WhatsAppButton>
          <a href="#agendar" onClick={() => setOpen(false)} className="rounded-full border border-white/25 px-6 py-4 text-center font-semibold text-white">
            Agendar diagnóstico gratis
          </a>
        </div>
      </div>
    </header>
  );
}
