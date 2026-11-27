type Props = {
  variant?: "light" | "dark"; // light = sobre fondo claro, dark = sobre fondo oscuro
  showWordmark?: boolean;
  className?: string;
};

/** Monograma "N" con destello nova. Vectorial, sin imágenes. */
export function LogoMark({ variant = "dark", className = "h-9 w-9" }: { variant?: "light" | "dark"; className?: string }) {
  const n = variant === "dark" ? "#FFFFFF" : "#0B1F3A";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M12 52V12h8l18 26V26h7.5v26H38L19.5 26v26H12Z" fill={n} />
      <path
        d="M41.75 3c.7 5.6 2.9 8.5 9.25 10.25-6.35 1.75-8.55 4.65-9.25 10.25-.7-5.6-2.9-8.5-9.25-10.25C38.85 11.5 41.05 8.6 41.75 3Z"
        fill="#D4AF37"
      />
    </svg>
  );
}

export default function Logo({ variant = "dark", showWordmark = true, className = "" }: Props) {
  const text = variant === "dark" ? "text-white" : "text-navy";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark variant={variant} />
      {showWordmark && (
        <span className={`whitespace-nowrap font-display text-[0.92rem] font-semibold leading-none tracking-[0.14em] sm:text-[1.05rem] sm:tracking-[0.18em] ${text}`}>
          NOVA<span className={variant === "dark" ? "text-gold" : "text-gold-dark"}> GROWTH</span>
        </span>
      )}
    </span>
  );
}
