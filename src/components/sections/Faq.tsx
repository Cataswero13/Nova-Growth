import { faq } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { Plus } from "../ui/Icons";

/* Acordeón nativo (<details>): accesible, sin JavaScript. */
export default function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section id="faq" className="relative bg-mist py-24 text-navy sm:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Container className="max-w-4xl">
        <SectionHeading tone="light" eyebrow={faq.eyebrow} title={faq.title} />
        <div data-reveal className="mt-12 divide-y divide-navy/10 rounded-3xl border border-navy/10 bg-white">
          {faq.items.map((f, i) => (
            <details key={f.q} className="group px-6 sm:px-8" name="faq" open={i === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 font-display text-lg font-medium sm:text-xl">
                {f.q}
                <span className="faq-icon grid h-9 w-9 shrink-0 place-items-center rounded-full border border-navy/15 text-gold-dark transition-transform duration-300 group-open:bg-navy group-open:text-gold">
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <p className="pb-6 pr-12 leading-relaxed text-slate-ng">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
