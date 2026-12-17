import { services } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Bot, Chart, Check, Code, Globe, Video } from "../ui/Icons";
import Tilt from "../ui/Tilt";
import WhatsAppButton from "../ui/WhatsAppButton";

const icons = { web: Globe, consultoria: Chart, automatizacion: Bot, contenido: Video, software: Code } as const;

export default function Services() {
  return (
    <section id="servicios" className="relative bg-gradient-to-b from-night via-navy/60 to-night py-24 sm:py-32">
      <Container>
        <SectionHeading eyebrow={services.eyebrow} title={services.title} subtitle={services.subtitle} />

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {services.items.map((s, i) => {
            const Icon = icons[s.key as keyof typeof icons];
            return (
              <div key={s.key} data-reveal style={delay(i % 2)} className={s.key === "software" ? "md:col-span-2" : ""}>
                <Tilt
                  max={4}
                  className="group relative h-full overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.01] p-7 sm:p-9 hover:border-gold/40"
                >
                  {/* brillo que sigue al mouse */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{ background: "radial-gradient(400px circle at var(--mx,50%) var(--my,50%), rgb(212 175 55 / 0.10), transparent 60%)" }}
                  />
                  <div className="relative flex items-start justify-between gap-4">
                    <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/30">
                      <Icon className="h-7 w-7" />
                    </span>
                    {"isNew" in s && s.isNew && (
                      <span className="rounded-full border border-gold/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">Nuevo</span>
                    )}
                  </div>
                  <h3 className="relative mt-6 font-display text-2xl font-semibold text-white sm:text-[1.7rem]">{s.title}</h3>
                  <p className="relative mt-2 text-haze">{s.text}</p>
                  <ul className={`relative mt-6 grid gap-3 border-t border-white/10 pt-6 ${s.key === "software" ? "md:grid-cols-2 md:gap-x-8" : ""}`}>
                    {s.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-3 text-[15px] text-white/85">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={2.4} />
                        {d}
                      </li>
                    ))}
                  </ul>
                </Tilt>
              </div>
            );
          })}
        </div>

        <div data-reveal className="mt-12 flex flex-col items-center gap-3 text-center">
          <p className="text-haze">¿No sabes por dónde empezar? Te orientamos sin costo.</p>
          <WhatsAppButton source="servicios" message="Hola Nova Growth, quiero saber qué servicio me conviene. ¿Me pueden orientar?">
            Pregúntanos qué te conviene
          </WhatsAppButton>
        </div>
      </Container>
    </section>
  );
}
