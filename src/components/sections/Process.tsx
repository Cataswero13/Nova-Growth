import { howItWorks } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Check } from "../ui/Icons";

export default function Process() {
  return (
    <section id="como-funciona" className="relative bg-mist py-24 text-navy sm:py-32">
      <Container>
        <SectionHeading tone="light" eyebrow={howItWorks.eyebrow} title={howItWorks.title} />

        <div data-reveal className="relative mt-16">
          {/* Línea dorada que se dibuja (escritorio) */}
          <svg aria-hidden className="absolute left-0 right-0 top-6 hidden h-2 w-full lg:block" preserveAspectRatio="none" viewBox="0 0 100 2">
            <path className="draw-line" pathLength={1} d="M12 1 H88" stroke="#D4AF37" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
          </svg>
          <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-6">
            {howItWorks.steps.map((s, i) => (
              <li key={s.title} data-reveal style={delay(i, 160)} className="relative flex gap-5 lg:flex-col lg:items-center lg:text-center">
                <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy font-display text-lg font-semibold text-gold ring-8 ring-mist">
                  {i + 1}
                </span>
                {/* línea vertical en celular */}
                {i < howItWorks.steps.length - 1 && <span aria-hidden className="absolute left-6 top-14 h-[calc(100%-1rem)] w-px bg-gold/40 lg:hidden" />}
                <div>
                  <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-ng lg:max-w-[16rem]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div data-reveal className="mx-auto mt-16 max-w-4xl rounded-[2rem] border border-navy/10 bg-white p-8 sm:p-10">
          <h3 className="text-center font-display text-2xl font-semibold">{howItWorks.receive.title}</h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {howItWorks.receive.items.map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-gold">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
                <span className="text-slate-ng">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
