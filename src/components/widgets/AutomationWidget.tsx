"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { automation } from "@/content";
import { Check, Replay, Sparkle } from "../ui/Icons";

// Para cada mensaje, qué tan avanzado va el flujo (índice en automation.flow)
const flowAt = [2, 2, 2, 3, 3, 4];

export default function AutomationWidget() {
  const total = automation.chat.length;
  // Este widget solo se ejecuta en el navegador (carga diferida), así que podemos leer la preferencia aquí.
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [shown, setShown] = useState(reduced ? total : 0); // mensajes visibles
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(reduced);
  const box = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  // Arranca al entrar en pantalla
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Secuencia de mensajes
  useEffect(() => {
    if (!started || shown >= total) return;
    const nextMsg = automation.chat[shown];
    const isBot = nextMsg.from !== "client";
    const wait = shown === 0 ? 500 : isBot ? 700 : 1200;
    const t1 = setTimeout(() => setTyping(isBot), wait);
    const t2 = setTimeout(
      () => {
        setTyping(false);
        setShown((s) => s + 1);
      },
      wait + (isBot ? 1300 : 900),
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [started, shown, total, run]);

  useEffect(() => {
    const c = chatRef.current;
    if (c) c.scrollTo({ top: c.scrollHeight, behavior: "smooth" });
  }, [shown, typing]);

  const done = shown >= total;
  const stage = done ? automation.flow.length - 1 : shown === 0 ? (started ? 1 : -1) : flowAt[shown - 1];

  const replay = () => {
    setShown(0);
    setTyping(false);
    setRun((r) => r + 1);
  };

  return (
    <>
        <LazyMotion features={domAnimation}>
          <div ref={box} className="mt-14 grid items-center gap-12 lg:grid-cols-[400px_1fr] lg:gap-16">
            {/* Teléfono con chat */}
            <div data-reveal className="mx-auto w-full max-w-[380px]">
              <div className="rounded-[2.6rem] border border-white/15 bg-[#0b0d12] p-3 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]">
                <div className="overflow-hidden rounded-[2rem] bg-[#0b141a]">
                  <div className="flex items-center gap-3 bg-[#1f2c34] px-4 py-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-night">
                      <Sparkle className="h-4 w-4" />
                    </span>
                    <div className="flex-1">
                      <p className="text-[14px] font-semibold text-white">{automation.businessName}</p>
                      <p className="text-[11px] text-[#8696a0]">{typing ? "escribiendo…" : "en línea"}</p>
                    </div>
                  </div>
                  <div
                    ref={chatRef}
                    aria-live="polite"
                    className="flex h-[440px] flex-col gap-2 overflow-y-auto px-3 py-4 [scrollbar-width:none]"
                    style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / 0.03) 1px, transparent 1px)", backgroundSize: "14px 14px" }}
                  >
                    <AnimatePresence initial={false}>
                      {automation.chat.slice(0, shown).map((msg, i) => (
                        <m.div
                          key={`${run}-${i}`}
                          initial={{ opacity: 0, y: 10, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.3 }}
                          className={
                            msg.from === "reminder"
                              ? "mx-auto mt-3 w-[92%] rounded-xl border border-gold/40 bg-gold/10 px-3 py-2.5 text-[13px] text-gold-light"
                              : `max-w-[82%] rounded-xl px-3 py-2 text-[13.5px] leading-snug ${
                                  msg.from === "client" ? "self-end rounded-tr-sm bg-[#005c4b] text-white" : "self-start rounded-tl-sm bg-[#1f2c34] text-[#e9edef]"
                                }`
                          }
                        >
                          {msg.from === "reminder" && <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-gold">Recordatorio automático</span>}
                          {msg.text}
                          <span className="ml-2 inline-block translate-y-1 text-[10px] text-white/45">
                            {msg.time} {msg.from === "client" && <span className="text-[#53bdeb]">✓✓</span>}
                          </span>
                        </m.div>
                      ))}
                    </AnimatePresence>
                    {typing && (
                      <div className="flex w-14 items-center justify-center gap-1 self-start rounded-xl bg-[#1f2c34] px-3 py-3" aria-label="El bot está escribiendo">
                        {[0, 1, 2].map((d) => (
                          <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8696a0]" style={{ animationDelay: `${d * 140}ms` }} />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-white/50">
                <span>{automation.note}</span>
                <button type="button" onClick={replay} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-white/75 hover:border-gold/60 hover:text-gold-light">
                  <Replay className="h-3.5 w-3.5" /> Repetir
                </button>
              </div>
            </div>

            {/* Diagrama del flujo */}
            <div data-reveal>
              <ol className="relative grid gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {automation.flow.map((step, i) => {
                  const on = i <= stage;
                  const current = i === stage && !done;
                  return (
                    <li
                      key={step}
                      className={`relative flex items-center gap-4 overflow-hidden rounded-2xl border p-5 transition-all duration-700 ${
                        on ? "border-gold/50 bg-gold/[0.08]" : "border-white/10 bg-white/[0.02]"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-sm font-bold transition-all duration-700 ${
                          on ? "bg-gold text-night shadow-[0_0_24px_rgb(212_175_55/0.6)]" : "border border-white/20 text-white/45"
                        }`}
                      >
                        {on && i < stage ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                      </span>
                      <div>
                        <p className={`font-display text-lg font-semibold transition-colors duration-700 ${on ? "text-white" : "text-white/45"}`}>{step}</p>
                        <p className="text-xs text-white/45">{["Facebook / Instagram", "Tu landing", "Respuesta inmediata", "Prospecto registrado", "Sin olvidos", "Cliente nuevo"][i]}</p>
                      </div>
                      {current && <span className="absolute inset-x-0 bottom-0 h-[2px] animate-pulse bg-gold" />}
                    </li>
                  );
                })}
              </ol>
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <p className="font-display text-lg font-semibold text-white">Lo que hace este flujo por ti</p>
                <ul className="mt-4 grid gap-3 text-[15px] text-white/80 sm:grid-cols-2">
                  {["Responde en segundos, a cualquier hora", "Agenda sin ir y venir de mensajes", "Registra a cada prospecto en tu CRM", "Envía recordatorios y reduce inasistencias"].map((t) => (
                    <li key={t} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={2.4} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </LazyMotion>
    </>
  );
}
