import { LOGO } from "@/brand/logo-data";

/**
 * Logotipo de La Chiquita Coffee (recreado en SVG a partir de la tarjeta).
 * Usa `currentColor`: el color lo da la clase de texto del contenedor.
 * Si el negocio subió su logo oficial (`logoUrl`), se muestra esa imagen.
 */
export function Logo({
  className,
  logoUrl,
  vapor = false,
  titulo = "La Chiquita Coffee",
}: {
  className?: string;
  logoUrl?: string | null;
  vapor?: boolean;
  titulo?: string;
}) {
  if (logoUrl) return <img src={logoUrl} alt={titulo} className={className} style={{ objectFit: "contain" }} />;
  return (
    <svg viewBox={LOGO.viewBox} className={className} role="img" aria-label={titulo}>
      <path d={LOGO.palabra} fill="currentColor" stroke="currentColor" strokeWidth={3.2} strokeLinejoin="round" />
      <g fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        {LOGO.taza.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g className={vapor ? "vapor" : undefined} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
        {LOGO.vapor.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={LOGO.coffee} fill="currentColor" />
      <g stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" opacity={0.85}>
        {LOGO.lineas.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}

export function Monograma({ className }: { className?: string }) {
  return (
    <svg viewBox={LOGO.monograma.viewBox} className={className} aria-hidden>
      <path d={LOGO.monograma.d} fill="currentColor" />
    </svg>
  );
}

/** Ícono de los dos últimos espacios de la tarjeta: caja de regalo con moño. */
export function IconoRegalo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinejoin="round" aria-hidden>
      <rect x="9" y="19" width="30" height="21" rx="1.5" />
      <rect x="7" y="14" width="34" height="6" rx="1.5" />
      <path d="M24 14v26" />
      <path d="M24 14c-2.5-5-9.5-7-10.5-3s6 3 10.5 3c4.5 0 11.5 1 10.5-3s-8-2-10.5 3Z" />
    </svg>
  );
}

/** Taza pequeña (alternativa al monograma para los sellos). */
export function IconoTaza({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M10 20h24c0 9-4 15-12 15s-12-6-12-15Z" />
      <path d="M34 22c5 0 5 7-1 8" />
      <path d="M7 38h30" />
      <path d="M18 15c-2-2 2-4 0-7M25 15c-2-2 2-4 0-7" />
    </svg>
  );
}
