"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Pantalla virtual escalada: el sitio de ejemplo se dibuja a tamaño real
 * (1280px escritorio / 390px celular) y se escala para caber en el marco.
 * Hace scroll automático dentro de la pantalla (pausa al pasar el mouse).
 */
function ScaledScreen({ vw, vh, children }: { vw: number; vh: number; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [dist, setDist] = useState(0);

  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      setScale(o.clientWidth / vw);
      setDist(Math.min(0, vh - i.scrollHeight));
    });
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [vw, vh]);

  return (
    <div ref={outer} aria-hidden className="relative w-full overflow-hidden" style={{ aspectRatio: `${vw} / ${vh}` }}>
      <div
        className="absolute left-0 top-0 overflow-hidden motion-reduce:overflow-y-auto"
        style={{ width: vw, height: vh, transform: `scale(${scale})`, transformOrigin: "top left", opacity: scale ? 1 : 0 }}
      >
        <div
          ref={inner}
          className="auto-scroll"
          style={
            {
              "--scroll-distance": `${dist}px`,
              "--scroll-duration": `${Math.max(9, Math.abs(dist) / 140)}s`,
            } as React.CSSProperties
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function Laptop({ children, url }: { children: ReactNode; url: string }) {
  return (
    <div className="relative">
      <div className="rounded-t-[18px] border border-white/15 bg-[#0d1117] p-[1.2%] shadow-[0_50px_100px_-40px_rgb(0_0_0/0.9)]">
        {/* barra del navegador */}
        <div className="flex items-center gap-2 rounded-t-[8px] bg-[#1b2230] px-3 py-2">
          <span className="flex gap-1.5">
            <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="mx-auto max-w-[60%] flex-1 truncate rounded-md bg-black/30 px-3 py-1 text-center text-[11px] text-white/55">{url}</span>
        </div>
        <div className="overflow-hidden rounded-b-[6px] bg-white">
          <ScaledScreen vw={1280} vh={760}>
            {children}
          </ScaledScreen>
        </div>
      </div>
      {/* base */}
      <div className="relative mx-[-6%] h-[14px] rounded-b-[18px] bg-gradient-to-b from-[#c9ced6] to-[#7d848f] sm:h-[18px]">
        <div className="absolute left-1/2 top-0 h-[5px] w-[14%] -translate-x-1/2 rounded-b-lg bg-[#9aa1ab]" />
      </div>
    </div>
  );
}

export function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-[2.6rem] border border-white/20 bg-[#0b0d12] p-[3.2%] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ${className}`}>
      <div className="relative overflow-hidden rounded-[2.1rem] bg-white">
        <div className="absolute left-1/2 top-2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full bg-black" />
        <ScaledScreen vw={390} vh={800}>
          <div className="pt-8">{children}</div>
        </ScaledScreen>
      </div>
    </div>
  );
}
