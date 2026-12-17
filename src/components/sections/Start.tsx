import { start } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Chart, Check, Handshake, Sparkle } from "../ui/Icons";
import Tilt from "../ui/Tilt";
import WhatsAppButton from "../ui/WhatsAppButton";
import BookingForm from "../BookingForm";

const icons = { chart: Chart, sparkle: Sparkle, handshake: Handshake } as const;

export default function Start() {
  return (
    <section id="empecemos" className="relative scroll-mt-16 overflow-hidden bg-mist py-24 text-navy sm:py-32">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
      <Container className="relative">
        <SectionHeading tone="light" eyebrow={start.eyebrow} title={start.title} subtitle={start.subtitle} />

        <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3 lg:gap-6">
          {start.options.map((o, i) => {
            const Icon = icons[o.icon as keyof typeof icons];
            const featured = "featured" in o && o.featured;
            return (
              <div key={o.key} data-reveal style={delay(i)} className={featured ? "lg:-my-4" : ""}>
                <Tilt
                  max={5}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] p-8 sm:p-9 ${
                    featured
                      ? "bg-navy text-white shadow-[0_40px_90px_-35px_rgb(11_31_58/0.75)] ring-1 ring-gold/50"
                      : "border border-navy/10 bg-white shadow-[0_20px_50px_-30px_rgb(11_31_58/0.35)]"
                  }`}
                >
                  {featured && <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gold/25 blur-3xl" />}
                  <div className="relative flex items-start justify-between gap-3">
                    <span className={`grid h-14 w-14 place-items-center rounded-2xl ${featured ? "bg-gold text-night" : "bg-gold/15 text-gold-dark ring-1 ring-gold/30"}`}>
                      <Icon className="h-7 w-7" />
                    </span>
                    {"badge" in o && o.badge && (
                      <span className="rounded-full border border-gold/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">{o.badge}</span>
                    )}
                  </div>
                  <p className={`relative mt-7 text-xs font-semibold uppercase tracking-[0.2em] ${featured ? "text-gold" : "text-gold-dark"}`}>Sin costo</p>
                  <h3 className="relative mt-2 font-display text-[1.75rem] font-semibold leading-tight">{o.title}</h3>
                  <p className={`relative mt-3 leading-relaxed ${featured ? "text-haze" : "text-slate-ng"}`}>{o.text}</p>
                  <ul className={`relative mt-6 grid gap-3 border-t pt-6 ${featured ? "border-white/10" : "border-navy/10"}`}>
                    {o.points.map((pt) => (
                      <li key={pt} className={`flex items-start gap-3 text-[15px] ${featured ? "text-white/90" : "text-navy/85"}`}>
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${featured ? "text-gold" : "text-gold-dark"}`} strokeWidth={2.4} />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-auto pt-8">
                    <WhatsAppButton source={`empecemos-${o.key}`} message={o.message} variant={featured ? "gold" : "navy"} className="w-full">
                      {o.cta}
                    </WhatsAppButton>
                  </div>
                </Tilt>
              </div>
            );
          })}
        </div>

        {/* Formulario */}
        <div data-reveal className="mt-16 grid items-start gap-10 rounded-[2rem] bg-navy p-6 text-white sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:p-14">
          <div className="lg:sticky lg:top-28">
            <h3 className="font-display text-3xl font-semibold sm:text-4xl">{start.formIntro.title}</h3>
            <p className="mt-3 text-haze">{start.formIntro.text}</p>
            <ul className="mt-8 grid gap-3">
              {start.formIntro.items.map((t) => (
                <li key={t} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold text-night">
                    <Check className="h-4 w-4" strokeWidth={2.6} />
                  </span>
                  <span className="text-[15px] leading-snug text-white/90">{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div id="agendar" className="scroll-mt-28">
            <BookingForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
