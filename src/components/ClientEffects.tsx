"use client";

import { useEffect } from "react";
import { captureUtm, openWhatsApp } from "@/lib/whatsapp";

/**
 * Un solo script ligero para toda la página (en lugar de muchos componentes):
 *  - Guarda los parámetros UTM de la visita.
 *  - Apariciones al hacer scroll ([data-reveal]).
 *  - Contadores animados ([data-count]).
 *  - Efecto 3D de tarjetas ([data-tilt]).
 *  - Clics a WhatsApp ([data-wa-message]): agrega UTM y registra el evento.
 */
export default function ClientEffects() {
  useEffect(() => {
    captureUtm();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- apariciones + contadores ---
    const animateCount = (el: HTMLElement) => {
      const to = Number(el.dataset.count || 0);
      const pre = el.dataset.prefix || "";
      const suf = el.dataset.suffix || "";
      if (reduced || !to) return;
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1400);
        el.textContent = `${pre}${Math.round(to * (1 - Math.pow(1 - p, 3)))}${suf}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = `${pre}0${suf}`;
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          if (el.dataset.count !== undefined) animateCount(el);
          else el.classList.add("is-visible");
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const seen = new WeakSet<Element>();
    const observeAll = () =>
      document.querySelectorAll("[data-reveal]:not(.is-visible), [data-count]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    observeAll();
    // Observa elementos que aparezcan después (widgets diferidos, pestañas)
    let pending = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(observeAll);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // --- efecto 3D ---
    let tiltEl: HTMLElement | null = null;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return;
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (tiltEl && tiltEl !== el) tiltEl.style.transform = "";
      tiltEl = el;
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const max = Number(el.dataset.tilt) || 6;
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-4px)`;
        el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      });
    };
    const onLeaveDoc = () => {
      if (tiltEl) tiltEl.style.transform = "";
      tiltEl = null;
    };

    // --- clics a WhatsApp ---
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>("a[data-wa-message]");
      if (!a || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      openWhatsApp(a.dataset.waMessage || "", a.dataset.waSource || "boton");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveDoc);
    document.addEventListener("click", onClick);

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}
