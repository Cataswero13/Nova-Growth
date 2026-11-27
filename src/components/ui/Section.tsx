import type { ReactNode } from "react";

type HeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  tone?: "dark" | "light";
  align?: "center" | "left";
  className?: string;
};

export function SectionHeading({ eyebrow, title, subtitle, tone = "dark", align = "center", className = "" }: HeadingProps) {
  const isDark = tone === "dark";
  const alignCls = align === "center" ? "mx-auto text-center items-center" : "items-start text-left";
  return (
    <div data-reveal className={`flex max-w-2xl flex-col ${alignCls} ${className}`}>
      {eyebrow && (
        <span
          className={`mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] ${
            isDark ? "text-gold" : "text-gold-dark"
          }`}
        >
          <span className={`h-px w-6 ${isDark ? "bg-gold/70" : "bg-gold-dark/60"}`} />
          {eyebrow}
          <span className={`h-px w-6 ${isDark ? "bg-gold/70" : "bg-gold-dark/60"}`} />
        </span>
      )}
      <h2
        className={`font-display text-[2rem] font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl ${
          isDark ? "text-white" : "text-navy"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-5 text-base leading-relaxed text-pretty sm:text-lg ${isDark ? "text-haze" : "text-slate-ng"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

/** Para escalonar apariciones: style={delay(2)} */
export const delay = (i: number, step = 90) => ({ "--reveal-delay": `${i * step}ms` }) as React.CSSProperties;
