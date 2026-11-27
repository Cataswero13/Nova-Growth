"use client";

import { useState } from "react";
import { beforeAfter } from "@/content";

/* Página "antes": desordenada, genérica. */
function OldPage() {
  return (
    <div className="h-full w-full overflow-hidden bg-[#e9e6dc] p-[3%] font-serif text-[#333]">
      <div className="flex items-center justify-between bg-[#3355aa] px-3 py-2 text-white">
        <span className="text-[clamp(11px,1.6vw,18px)] font-bold" style={{ fontFamily: "Comic Sans MS, cursive" }}>
          ★ Gimnasio Fuerza Total ★
        </span>
        <span className="hidden text-[10px] underline sm:inline">Inicio | Nosotros | Galería | Contacto | Blog | Links</span>
      </div>
      <div className="mt-2 bg-[#ffff66] px-2 py-1 text-center text-[clamp(9px,1.2vw,13px)] text-red-600">
        ¡¡¡BIENVENIDOS!!! Página en construcción. Última actualización: 2017
      </div>
      <div className="mt-3 grid grid-cols-[1fr_1.4fr] gap-3">
        <div className="grid h-[clamp(70px,14vw,170px)] place-items-center border-2 border-dashed border-[#999] bg-[#ccc] text-[10px] text-[#666]">imagen_final2.jpg</div>
        <div className="text-[clamp(9px,1.15vw,13px)] leading-tight">
          <p className="text-[clamp(11px,1.6vw,18px)] font-bold text-[#3355aa] underline">Quiénes somos</p>
          <p className="mt-1">Somos un gimnasio con muchos años de experiencia ofreciendo los mejores servicios de la zona con aparatos y clases y más. Para más información llámenos o venga a visitarnos en horario de oficina...</p>
          <p className="mt-2 text-[#c00]">Precios: preguntar en recepción</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-[clamp(8px,1vw,11px)]">
        {["Visitas: 000347", "Tel. 55-xxxx-xxxx", "Síguenos en MySpace"].map((t) => (
          <div key={t} className="border border-[#999] bg-white px-2 py-1 text-center">
            {t}
          </div>
        ))}
      </div>
      <div className="mt-3 border border-[#999] bg-white p-2 text-[clamp(8px,1vw,11px)]">
        <p className="font-bold text-[#3355aa] underline">Galería</p>
        <p>Próximamente fotos de nuestras instalaciones!!!</p>
      </div>
      <p className="mt-3 text-center text-[clamp(8px,1vw,11px)] text-[#777]">Mejor visto en Internet Explorer a 800x600</p>
    </div>
  );
}

/* Página "después": clara, enfocada en conversión. */
function NewPage() {
  return (
    <div className="h-full w-full overflow-hidden bg-[#0A0A0B] p-[4%] text-white">
      <div className="flex items-center justify-between">
        <span className="font-display text-[clamp(12px,1.8vw,20px)] font-bold">
          FUERZA<span className="text-[#C8F135]">.</span>
        </span>
        <span className="rounded-full bg-[#C8F135] px-3 py-1 text-[clamp(9px,1.1vw,12px)] font-bold text-black">Reservar</span>
      </div>
      <div className="mt-[5%] grid grid-cols-[1.3fr_1fr] items-center gap-4">
        <div>
          <p className="font-display text-[clamp(18px,4vw,46px)] font-bold leading-[0.95]">
            Tu primera clase
            <br />
            <span className="text-[#C8F135]">es gratis</span>
          </p>
          <p className="mt-2 text-[clamp(9px,1.2vw,14px)] text-white/60">Reserva en 10 segundos desde tu celular.</p>
          <div className="mt-3 flex gap-2">
            <span className="rounded-full bg-[#25D366] px-3 py-1.5 text-[clamp(9px,1.1vw,13px)] font-semibold">WhatsApp</span>
            <span className="rounded-full border border-white/25 px-3 py-1.5 text-[clamp(9px,1.1vw,13px)]">Horarios</span>
          </div>
        </div>
        <div className="relative h-[clamp(80px,16vw,190px)] overflow-hidden rounded-2xl bg-gradient-to-br from-[#26292f] to-[#111]">
          <div className="absolute inset-x-[15%] bottom-0 top-[20%] rounded-t-full bg-[#2f333a]" />
          <div className="absolute bottom-3 left-3 h-1.5 w-1/3 rounded-full bg-[#C8F135]" />
        </div>
      </div>
      <div className="mt-[5%] grid grid-cols-3 gap-2">
        {[
          ["$899", "Ilimitado"],
          ["6:00–22:00", "Lunes a sábado"],
          ["Gratis", "Primera clase"],
        ].map(([a, b]) => (
          <div key={b} className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-center">
            <p className="font-display text-[clamp(10px,1.5vw,17px)] font-bold">{a}</p>
            <p className="text-[clamp(8px,0.95vw,11px)] text-white/50">{b}</p>
          </div>
        ))}
      </div>
      <div className="mt-[4%] overflow-hidden rounded-xl border border-white/10">
        {[
          ["07:00", "Funcional"],
          ["18:00", "HIIT"],
        ].map(([h, c]) => (
          <div key={h} className="flex items-center justify-between border-b border-white/10 px-3 py-[1.4%] last:border-0">
            <span className="font-display text-[clamp(9px,1.2vw,14px)] font-bold text-[#C8F135]">{h}</span>
            <span className="flex-1 px-3 text-[clamp(9px,1.2vw,14px)]">{c}</span>
            <span className="rounded-full bg-[#C8F135] px-2.5 py-1 text-[clamp(8px,1vw,11px)] font-bold text-black">Reservar</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BeforeAfterWidget() {
  const [pos, setPos] = useState(50);
  return (
    <>
        <div data-reveal className="mx-auto mt-12 max-w-4xl">
          <div className="relative aspect-[4/5] select-none sm:aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-navy/10 shadow-[0_40px_80px_-40px_rgb(11_31_58/0.5)]">
            <div className="absolute inset-0">
              <NewPage />
            </div>
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <OldPage />
            </div>

            <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">{beforeAfter.beforeLabel}</span>
            <span className="absolute right-3 top-3 rounded-full bg-gold px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-night">{beforeAfter.afterLabel}</span>

            {/* Manija */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-gold shadow-[0_0_20px_rgb(212_175_55/0.8)]" style={{ left: `${pos}%` }}>
              <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-gold bg-night text-sm font-bold text-gold">⇆</span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label="Comparar antes y después"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="mt-4 text-center text-sm text-slate-ng">Ejemplo ilustrativo. Negocio ficticio.</p>
        </div>
    </>
  );
}
