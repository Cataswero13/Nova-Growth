import Image from "next/image";
import { portfolio } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { ExternalLink } from "../ui/Icons";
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
