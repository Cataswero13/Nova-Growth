"use client";

import { useEffect, useState } from "react";
import { NicheIcon } from "@/components/NicheIcon";
import { StampGrid } from "@/components/StampGrid";
import { getNiche } from "@/lib/niches";

/** Tarjetas de ejemplo de distintos giros que van rotando en la portada. */
const DEMOS = [
  { name: "Café La Esquina", key: "cafeteria", filled: 5, total: 8 },
  { name: "Barbería El Bigote", key: "barberia", filled: 4, total: 6 },
  { name: "Estudio Prana", key: "yoga", filled: 7, total: 10 },
  { name: "Nails Studio", key: "unas", filled: 3, total: 6 },
  { name: "Box Titanes", key: "gimnasio", filled: 9, total: 12 },
  { name: "Tacos Don Güero", key: "comida_rapida", filled: 6, total: 10 },
  { name: "Spa Bambú", key: "spa", filled: 2, total: 6 },
  { name: "Patitas Felices", key: "mascotas", filled: 4, total: 6 },
].map((d) => ({ ...d, niche: getNiche(d.key) }));

export function NicheCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % DEMOS.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  const d = DEMOS[i];

  return (
    <div className="mx-auto mt-8 max-w-[280px]" aria-label="Ejemplos de tarjetas para distintos giros">
      <div
        key={d.key}
        className="tarjeta-demo rotate-[-2deg] rounded-3xl p-4 shadow-xl transition-colors"
        style={{ background: d.niche.color }}
      >
        <div className="mb-3 flex items-center justify-between gap-2 text-white">
          <p className="truncate text-left font-bold">{d.name}</p>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-medium">
            <NicheIcon icon={d.niche.icon} className="h-3.5 w-3.5" />
            {d.niche.label}
          </span>
        </div>
        <div className="rounded-2xl bg-white p-3">
          <StampGrid filled={d.filled} total={d.total} color={d.niche.color} size="sm" icon={d.niche.icon} />
          <p className="mt-2 text-sm font-semibold">
            {d.filled} de {d.total} sellos · <span className="font-normal text-muted">{d.niche.reward}</span>
          </p>
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
        {DEMOS.map((x, n) => (
          <span key={x.key} className={`h-1.5 rounded-full transition-all ${n === i ? "w-4 bg-cafe" : "w-1.5 bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
