import { hero, ctaLabel } from "@/content";
import WhatsAppButton from "../ui/WhatsAppButton";
import Starfield from "../Starfield";
import BookingForm from "../BookingForm";
import { Check, Sparkle } from "../ui/Icons";

export default function Hero() {
  const words = hero.title.split(" ");
  return (
    <section id="inicio" className="relative isolate overflow-hidden bg-night pt-24 sm:pt-28 lg:min-h-[100svh]">
      {/* Fondo: degradado nocturno + constelación + destello nova */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_30%,#123063_0%,#0B1F3A_35%,#071529_70%)]" />
        <div className="absolute left-1/2 top-[38%] h-[38rem] w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.07] blur-[120px]" />
        <Starfield />
        <span className="nova-flash" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-24">
        <div>
          {/* Insignia */}
          <p className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-gold/30 bg-gold/[0.06] px-3.5 py-2 text-[11px] sm:gap-x-3 sm:px-4 sm:text-[12px] font-medium tracking-wide text-gold-light">
            <Sparkle className="h-3.5 w-3.5 text-gold" />
            {hero.badge.map((b, i) => (
              <span key={b} className="inline-flex items-center gap-2.5 sm:gap-3">
                {i > 0 && <span className="h-1 w-1 rounded-full bg-gold/60" />}
                {b}
              </span>
            ))}
          </p>

          <h1 className="mt-6 font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] text-white text-balance sm:text-6xl lg:text-[4.6rem]">
            {words.map((w, i) => (
              <span key={i}>
                <span
                  className={`word ${hero.highlight.includes(w) ? "text-gold-gradient" : ""}`}
                  style={{ animationDelay: `${120 + i * 70}ms` }}
                >
                  {w}
                </span>{" "}
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-haze sm:text-lg">{hero.subtitle}</p>

          {/* Botones visibles de inmediato en celular */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:hidden">
            <a href="#agendar" className="inline-flex items-center justify-center rounded-full bg-gold px-6 py-4 font-semibold text-night shadow-[0_8px_30px_-8px_rgb(212_175_55/0.6)] active:scale-[0.98]">
              {ctaLabel}
            </a>
            <WhatsAppButton source="hero-movil" variant="outline" className="py-4">
              Escribir por WhatsApp
            </WhatsAppButton>
          </div>

          {/* Propuesta de valor corta */}
          <div className="mt-8 max-w-xl border-l border-gold/40 pl-5">
            <p className="font-display text-lg font-medium text-white">{hero.valueProp.title}</p>
            <ul className="mt-3 grid gap-2">
              {hero.valueProp.points.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-[15px] text-white/80">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={2.2} />
                  {p}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 hidden items-center gap-5 lg:flex">
            <a href="#ejemplos" className="group inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-gold-light">
              {hero.secondaryCta}
              <span className="transition group-hover:translate-x-1">→</span>
            </a>
          </div>
        </div>

        <div id="agendar" className="scroll-mt-24">
          <BookingForm />
        </div>
      </div>
    </section>
  );
}
