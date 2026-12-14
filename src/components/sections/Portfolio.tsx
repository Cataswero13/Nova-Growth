import Image from "next/image";
import { portfolio } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Check, ExternalLink } from "../ui/Icons";
import WhatsAppButton, { btnBase, btnStyles } from "../ui/WhatsAppButton";
import Tilt from "../ui/Tilt";

export default function Portfolio() {
  return (
    <section id="portafolio" className="relative bg-night py-24 sm:py-32">
      <Container>
        <SectionHeading eyebrow={portfolio.eyebrow} title={portfolio.title} subtitle={portfolio.subtitle} />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {portfolio.items.map((p, i) => (
            <div key={i} data-reveal style={delay(i)}>
              <Tilt className={`group relative h-full overflow-hidden rounded-3xl border ${p.placeholder ? "border-dashed border-gold/35" : "border-white/10"} bg-white/[0.03]`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-navy">
                  {p.image ? (
                    <Image src={p.image} alt={`Captura de la página web de ${p.name}`} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="grid h-full place-items-center text-center text-sm text-white/45">
                      <span>
                        [CAPTURA O VIDEO]
                        <br />
                        <span className="text-xs">/public/portafolio/…</span>
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{p.industry}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-white">{p.name}</h3>
                  <p className="mt-2 text-[15px] text-haze">{p.work}</p>
                  {p.result && <p className="mt-3 text-sm text-gold-light">{p.result}</p>}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ver la página de ${p.name} (se abre en otra pestaña)`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-light after:absolute after:inset-0 hover:text-white"
                    >
                      Ver página en vivo <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </Tilt>
            </div>
          ))}
        </div>

        <FeaturedProject />

        {!portfolio.testimonial.placeholder && (
          <figure data-reveal className="glass mx-auto mt-12 max-w-3xl rounded-3xl p-8 text-center sm:p-10">
            <span aria-hidden className="font-display text-5xl leading-none text-gold">“</span>
            <blockquote className="mt-2 font-display text-xl leading-snug text-white sm:text-2xl">{portfolio.testimonial.quote}</blockquote>
            <figcaption className="mt-4 text-sm text-haze">{portfolio.testimonial.author}</figcaption>
          </figure>
        )}
      </Container>
    </section>
  );
}

function FeaturedProject() {
  const f = portfolio.featured;
  return (
    <div data-reveal className="relative mt-16 overflow-hidden rounded-[2rem] border border-gold/25 bg-gradient-to-br from-navy via-night to-night">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-gold/15 blur-3xl" />
      <div className="relative grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:p-14">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{f.eyebrow}</p>
          <h3 className="mt-3 font-display text-4xl font-semibold text-white sm:text-5xl">{f.name}</h3>
          <p className="mt-3 font-display text-xl text-gold-light sm:text-2xl">{f.tagline}</p>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-haze sm:text-base">{f.description}</p>
          <ul className="mt-6 grid gap-3">
            {f.features.map((x) => (
              <li key={x} className="flex items-start gap-3 text-[15px] text-white/85">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" strokeWidth={2.4} /> {x}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={f.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${f.linkLabel} (se abre en otra pestaña)`}
              className={`${btnBase} ${btnStyles.gold}`}
            >
              {f.linkLabel} <ExternalLink className="h-4 w-4" />
            </a>
            <WhatsAppButton source="portafolio-winkcard" message={f.waMessage} variant="outline">
              {f.waLabel}
            </WhatsAppButton>
          </div>
        </div>

        <a
          href={f.link}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden
          className="group relative mx-auto block w-[68%] max-w-[290px] lg:w-full"
        >
          <div className="animate-float rounded-[2.6rem] border border-white/15 bg-[#0b0f17] p-2.5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8),0_0_60px_-20px_rgb(212_175_55/0.35)]">
            <div className="relative aspect-[600/1200] overflow-hidden rounded-[2.1rem] bg-[#faf6f0]">
              <div className="absolute inset-x-0 bottom-0 top-9 overflow-hidden">
                <Image src={f.image} alt="" fill sizes="290px" className="object-cover object-top transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <span className="absolute left-1/2 top-2.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
