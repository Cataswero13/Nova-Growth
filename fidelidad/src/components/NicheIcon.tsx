import type { ReactNode } from "react";
import type { NicheIconKey } from "@/lib/niches";

const base = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Trazos de 24×24 para el sello de cada giro (mismo estilo que components/icons). */
const SHAPES: Record<NicheIconKey, ReactNode> = {
  cup: (
    <>
      <path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3" />
    </>
  ),
  utensils: (
    <>
      <path d="M5 3v5a2.5 2.5 0 0 0 5 0V3M7.5 3v18" />
      <path d="M18 21V3c-2.5 1.5-4 4.5-4 9h4" />
    </>
  ),
  burger: (
    <>
      <path d="M4 11h16a8 6.5 0 0 0-16 0Z" />
      <path d="M3 14.5h18" />
      <path d="M4 17.5h16v.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18v-.5Z" />
    </>
  ),
  cupcake: (
    <>
      <path d="M5 11a7 6 0 0 1 14 0Z" />
      <path d="m6 11 1.5 9h9L18 11M10 11l.5 9M14 11l-.5 9" />
      <path d="M12 5V3" />
    </>
  ),
  icecream: (
    <>
      <path d="M7 10.5a5 5 0 0 1 10 0" />
      <path d="M6 10.5h12" />
      <path d="m7.5 10.5 4.5 10.5 4.5-10.5" />
    </>
  ),
  beer: (
    <>
      <path d="M5 8h10v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8Z" />
      <path d="M15 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" />
      <path d="M5 8a2.5 2.5 0 0 1 2-4.5 3 3 0 0 1 5 0A2.5 2.5 0 0 1 15 8" />
      <path d="M8.5 12v5M11.5 12v5" />
    </>
  ),
  scissors: (
    <>
      <circle cx="6" cy="6.5" r="3" />
      <circle cx="6" cy="17.5" r="3" />
      <path d="M8.5 8.2 20 19M8.5 15.8 20 5" />
    </>
  ),
  mustache: (
    <>
      <rect x="8.5" y="5" width="7" height="14" rx="1.5" />
      <path d="M8.5 9.5 15.5 6M8.5 14 15.5 10.5M8.5 18.5l7-3.5" />
      <path d="M7 3h10M7 21h10" />
    </>
  ),
  polish: (
    <>
      <path d="M10 3h4v5h-4Z" />
      <path d="M8 8h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" />
      <path d="M9 13h6" />
    </>
  ),
  stones: (
    <>
      <ellipse cx="12" cy="18.5" rx="8" ry="2.5" />
      <ellipse cx="12" cy="13" rx="6" ry="2.2" />
      <ellipse cx="12" cy="7.8" rx="4" ry="2" />
      <path d="M12 5.8c0-1.6 1-2.6 2.5-2.8" />
    </>
  ),
  lotus: (
    <>
      <path d="M12 20c-4.5 0-8.5-2.2-9.5-6.5 3.5-.8 6.8.5 9.5 3.5 2.7-3 6-4.3 9.5-3.5-1 4.3-5 6.5-9.5 6.5Z" />
      <path d="M12 17c-2.2-2.4-3-5.8-1.6-9.6L12 4l1.6 3.4c1.4 3.8.6 7.2-1.6 9.6" />
    </>
  ),
  dumbbell: (
    <>
      <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" />
    </>
  ),
  paw: (
    <>
      <path d="M12 12.5c-3 0-5.5 3.3-5.5 5.6 0 1.3.9 2.1 2.1 2.1 1.4 0 2.2-.8 3.4-.8s2 .8 3.4.8c1.2 0 2.1-.8 2.1-2.1 0-2.3-2.5-5.6-5.5-5.6Z" />
      <circle cx="5.5" cy="10" r="1.8" />
      <circle cx="9.3" cy="5.8" r="1.8" />
      <circle cx="14.7" cy="5.8" r="1.8" />
      <circle cx="18.5" cy="10" r="1.8" />
    </>
  ),
  shirt: (
    <path d="M8.5 3 3 6l2 4.2 3-1.2V21h8V9l3 1.2L21 6l-5.5-3c0 1.6-1.6 3-3.5 3s-3.5-1.4-3.5-3Z" />
  ),
  car: (
    <>
      <path d="M5 17H3v-4l2.5-5h13L21 13v4h-2" />
      <path d="M9.5 17h5M3.5 13h17" />
      <circle cx="7.5" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
    </>
  ),
  flower: (
    <>
      <circle cx="12" cy="8" r="2" />
      <path d="M12 6a2.6 2.6 0 1 1 2.5-3.3A2.6 2.6 0 1 1 15.8 8a2.6 2.6 0 1 1-1.3 4.8A2.6 2.6 0 1 1 9.5 12.8 2.6 2.6 0 1 1 8.2 8a2.6 2.6 0 1 1 1.3-5.3A2.6 2.6 0 0 1 12 6Z" />
      <path d="M12 13v8M12 18c1.6-1.8 3.4-2.2 5-2-.6 1.8-2.6 3-5 2Z" />
    </>
  ),
  bag: (
    <>
      <path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </>
  ),
  book: (
    <>
      <path d="M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2Zm0 0a2 2 0 0 0 2 2h14v-4" />
      <path d="M9 7h7" />
    </>
  ),
  heart: (
    <path d="M12 20s-7.5-4.4-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.6 12 20 12 20Z" />
  ),
  star: (
    <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />
  ),
};

export function NicheIcon({ icon, className }: { icon: NicheIconKey; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden {...base}>
      {SHAPES[icon] ?? SHAPES.star}
    </svg>
  );
}
