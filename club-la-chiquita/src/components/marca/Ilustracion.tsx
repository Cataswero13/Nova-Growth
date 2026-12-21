// Ilustraciones de línea fina para el menú (cobre sobre carbón). Una por tipo de producto.
import type { Ilustracion as Tipo } from "@/lib/tipos";

const comun = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Vapor({ x = 50, y = 30 }: { x?: number; y?: number }) {
  return (
    <g className="vapor" {...comun} strokeWidth={1.3} opacity={0.75}>
      <path d={`M${x - 6} ${y} c-4 -5 3 -8 0 -14`} />
      <path d={`M${x + 4} ${y - 2} c-4 -5 3 -8 0 -14`} />
    </g>
  );
}

const DIBUJOS: Record<Tipo, React.ReactNode> = {
  espresso: (
    <g {...comun}>
      <Vapor x={48} y={44} />
      <path d="M34 52h28c0 10-5 16-14 16s-14-6-14-16Z" />
      <path d="M62 55c6 0 6 8-1 9" />
      <ellipse cx="48" cy="74" rx="24" ry="3.5" />
      <path d="M36 52c4 2 20 2 24 0" opacity={0.5} />
    </g>
  ),
  americano: (
    <g {...comun}>
      <Vapor x={48} y={30} />
      <path d="M32 36h32l-3 42a4 4 0 0 1-4 3.5H39a4 4 0 0 1-4-3.5L32 36Z" />
      <path d="M30 36h36" />
      <path d="M33.5 52h29" opacity={0.5} />
    </g>
  ),
  latte: (
    <g {...comun}>
      <Vapor x={48} y={38} />
      <path d="M26 46h44c0 16-8 26-22 26S26 62 26 46Z" />
      <path d="M70 50c8 0 8 12-2 13" />
      <ellipse cx="48" cy="78" rx="28" ry="3.5" />
      <path d="M48 50c-5 0-7 3-4 5 2 1.5 4 1.5 4 4 0-2.5 2-2.5 4-4 3-2 1-5-4-5Z" opacity={0.8} />
    </g>
  ),
  capuchino: (
    <g {...comun}>
      <Vapor x={48} y={36} />
      <path d="M28 46h40c0 15-7 24-20 24S28 61 28 46Z" />
      <path d="M28 46c2-4 8-6 20-6s18 2 20 6" />
      <path d="M68 50c7 0 7 11-2 12" />
      <ellipse cx="48" cy="76" rx="26" ry="3.5" />
      <circle cx="44" cy="44" r="0.8" />
      <circle cx="52" cy="43" r="0.8" />
      <circle cx="48" cy="45" r="0.8" />
    </g>
  ),
  mocha: (
    <g {...comun}>
      <Vapor x={48} y={28} />
      <path d="M33 34h30l-4 44H37l-4-44Z" />
      <path d="M33 34c3-3 27-3 30 0" />
      <path d="M35 48h26" opacity={0.5} />
      <path d="M41 40c2 2 4-2 6 0s4-2 6 0 3-1 4 0" opacity={0.7} />
    </g>
  ),
  chai: (
    <g {...comun}>
      <Vapor x={46} y={36} />
      <path d="M28 44h36c0 14-6 24-18 24S28 58 28 44Z" />
      <path d="M64 48c7 0 7 10-1 11" />
      <path d="M66 30l8 14M70 28l6 12" opacity={0.6} />
      <ellipse cx="46" cy="74" rx="24" ry="3.5" />
    </g>
  ),
  frio: (
    <g {...comun}>
      <path d="M33 30h30l-4 50H37l-4-50Z" />
      <path d="M52 30l6-16h6" />
      <rect x="40" y="42" width="7" height="7" rx="1.5" transform="rotate(-12 43 45)" opacity={0.7} />
      <rect x="49" y="48" width="7" height="7" rx="1.5" transform="rotate(10 52 51)" opacity={0.7} />
      <path d="M35 60h26" opacity={0.5} />
    </g>
  ),
  frappe: (
    <g {...comun}>
      <path d="M34 40h28l-4 40H38l-4-40Z" />
      <path d="M32 40c0-6 6-9 9-9 1-5 13-5 14 0 3 0 9 3 9 9" />
      <path d="M50 31l5-16h6" />
      <path d="M38 52c4 2 16 2 20 0" opacity={0.5} />
      <path d="M44 36c3 1 6 1 8 0" opacity={0.6} />
    </g>
  ),
  matcha: (
    <g {...comun}>
      <path d="M26 46h44c0 14-8 24-22 24S26 60 26 46Z" />
      <ellipse cx="48" cy="46" rx="22" ry="4" />
      <path d="M62 22l-8 22M66 24l-10 21" opacity={0.6} />
      <path d="M38 76h20" />
    </g>
  ),
  concha: (
    <g {...comun}>
      <path d="M20 64c0-16 12-28 28-28s28 12 28 28H20Z" />
      <path d="M20 64h56" />
      <path d="M30 54c6-8 30-8 36 0M28 46l8 14M40 38l4 22M56 38l-4 22M68 46l-8 14" opacity={0.7} />
    </g>
  ),
  croissant: (
    <g {...comun}>
      <path d="M18 60c6-14 18-22 30-22s24 8 30 22c-6 4-12 4-16 0-4 6-24 6-28 0-4 4-10 4-16 0Z" />
      <path d="M36 42l6 18M48 38v22M60 42l-6 18" opacity={0.7} />
    </g>
  ),
  galleta: (
    <g {...comun}>
      <circle cx="48" cy="54" r="22" />
      <circle cx="40" cy="48" r="2" />
      <circle cx="54" cy="46" r="2.4" />
      <circle cx="50" cy="60" r="2" />
      <circle cx="38" cy="60" r="1.6" />
      <circle cx="58" cy="58" r="1.6" />
    </g>
  ),
  pan: (
    <g {...comun}>
      <path d="M22 50h52v22a3 3 0 0 1-3 3H25a3 3 0 0 1-3-3V50Z" />
      <path d="M22 50c4-10 46-10 52 0" />
      <path d="M32 50v24M48 50v24M64 50v24" opacity={0.4} />
    </g>
  ),
};

export function Ilustracion({ tipo, className }: { tipo: Tipo; className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden>
      {DIBUJOS[tipo]}
    </svg>
  );
}
