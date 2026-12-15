import { hero, portfolio } from "@/content";
import WhatsAppButton, { btnBase, btnStyles } from "../ui/WhatsAppButton";
import Starfield from "../Starfield";
import { LogoMark } from "../ui/Logo";
import { Arrow, Bot, Chart, Globe, Video } from "../ui/Icons";

const orbitIcons = [Globe, Bot, Video, Chart];

export default function Hero() {
  const projects = [...portfolio.items.map((p) => p.name), portfolio.featured.name];
  return (
    <section id="inicio" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-night pt-24 sm:pt-28">
      {/* Fondo: degradado nocturno + constelación + destello nova */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,#123063_0%,#0B1F3A_38%,#071529_72%)]" />
        <Starfield />
        <span className="nova-flash" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 pb-10 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-6">
        <div className="relative z-10 text-center lg:text-left">
          <p className="hero-in inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold sm:text-xs" style={{ animationDelay: "80ms" }}>
            <span className="hidden h-px w-8 bg-gold/60 sm:block" />
            {hero.eyebrow}
          </p>

          <h1 className="mt-6 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-[-0.025em] text-white sm:text-6xl lg:text-[5.1rem]">
            <span className="sr-only">{hero.srTitle}</span>
            <span aria-hidden>
              <span className="hero-in block" style={{ animationDelay: "180ms" }}>
                {hero.lead}
              </span>
              <span className="rotator block py-[0.04em]">
                {hero.rotating.map((w, i) => (
                  <span key={w} className="rotator-word text-gold-gradient" style={{ animationDelay: `${0.5 + i * 2.6}s` }}>
                    {w}
                  </span>
                ))}
              </span>
              <span className="hero-in block" style={{ animationDelay: "320ms" }}>
                {hero.tail}
              </span>
            </span>
          </h1>

          <p className="hero-in mx-auto mt-7 max-w-xl text-[1.05rem] leading-relaxed text-haze sm:text-lg lg:mx-0" style={{ animationDelay: "460ms" }}>
            {hero.subtitle}
          </p>

          <div className="hero-in mt-9 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start" style={{ animationDelay: "600ms" }}>
            <a href="#servicios" className={`${btnBase} ${btnStyles.gold} group px-8 py-4`}>
              {hero.primaryCta}
              <Arrow className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
            <WhatsAppButton source="hero" variant="outline" className="px-8 py-4">
              {hero.whatsappCta}
            </WhatsAppButton>
          </div>

          <p className="hero-in mt-9 text-sm text-white/55" style={{ animationDelay: "740ms" }}>
            <span className="text-white/40">{hero.proofLabel}</span>{" "}
            <a href="#portafolio" className="text-white/75 underline decoration-gold/40 underline-offset-4 transition hover:text-gold-light">
              {projects.join(" · ")}
            </a>
          </p>
        </div>

        {/* Órbita: los pilares girando alrededor del logo */}
        <div aria-hidden className="hero-in relative mx-auto aspect-square w-[min(88vw,340px)] sm:w-[420px] lg:w-[520px]" style={{ animationDelay: "300ms" }}>
          <div className="absolute inset-[14%] rounded-full border border-gold/15" />
          <div className="absolute inset-0 rounded-full border border-dashed border-white/10" />
          <div className="absolute inset-[30%] rounded-full bg-gold/10 blur-3xl" />
          <span className="orbit-pulse absolute inset-[34%] rounded-full border border-gold/30" />
          <span className="orbit-pulse absolute inset-[34%] rounded-full border border-gold/30" style={{ animationDelay: "1.6s" }} />

          <div className="absolute inset-[34%] grid place-items-center rounded-full border border-white/10 bg-gradient-to-b from-navy to-night shadow-[0_0_80px_-10px_rgb(212_175_55/0.45)]">
            <LogoMark className="h-[46%] w-[46%]" />
          </div>

          <div className="orbit absolute inset-0">
            {hero.orbit.map((label, i) => {
              const Icon = orbitIcons[i % orbitIcons.length];
              const angle = (i / hero.orbit.length) * 360 - 90 + 45;
              const rad = (angle * Math.PI) / 180;
              const x = 50 + 50 * Math.cos(rad);
              const y = 50 + 50 * Math.sin(rad);
              return (
                <div key={label} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
                  <div className="orbit-counter -translate-x-1/2 -translate-y-1/2">
                    <span className="glass flex items-center gap-2 whitespace-nowrap rounded-full border border-white/15 p-1.5 text-[11px] font-semibold text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/0.7)] sm:py-2 sm:pl-2 sm:pr-4 sm:text-[13px]">
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gold text-night sm:h-7 sm:w-7">
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
                      </span>
                      <span className="hidden sm:inline">{label}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* estrellas fijas alrededor */}
          <span className="absolute left-[8%] top-[22%] h-1.5 w-1.5 rounded-full bg-gold-light/80" />
          <span className="absolute right-[12%] top-[8%] h-1 w-1 rounded-full bg-white/70" />
          <span className="absolute bottom-[10%] left-[24%] h-1 w-1 rounded-full bg-white/60" />
          <span className="absolute bottom-[26%] right-[4%] h-1.5 w-1.5 rounded-full bg-gold/70" />
        </div>
      </div>

      <a href="#servicios" className="hero-in relative z-10 mx-auto mb-8 hidden flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/45 transition hover:text-gold-light sm:flex" style={{ animationDelay: "900ms" }}>
        {hero.scrollHint}
        <span className="relative h-9 w-5 rounded-full border border-white/25">
          <span className="scroll-dot absolute left-1/2 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold" />
        </span>
      </a>
    </section>
  );
}
