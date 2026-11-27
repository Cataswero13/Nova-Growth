import { pricing, guarantees } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Clock, Gift, Handshake, Shield } from "../ui/Icons";
import WhatsAppButton from "../ui/WhatsAppButton";

const gIcons = [Gift, Handshake, Clock, Shield];

export default function Pricing() {
  return (
    <section id="inversion" className="relative bg-night py-24 sm:py-32">
      <Container>
        <SectionHeading eyebrow={pricing.eyebrow} title={pricing.title} subtitle={pricing.subtitle} />

        <div data-reveal className="mx-auto mt-12 max-w-3xl divide-y divide-white/10 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
          {pricing.items.map((p) => (
            <div key={p.service} className="flex flex-col gap-1 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <span className="font-display text-lg text-white">{p.service}</span>
              <span className={p.priceFrom ? "font-display text-lg font-semibold text-gold" : "text-sm text-haze"}>{p.priceFrom || pricing.fallback}</span>
            </div>
          ))}
        </div>
        <div data-reveal className="mt-8 text-center">
          <WhatsAppButton source="precios" message="Hola Nova Growth, quiero una cotización para mi negocio.">
            Pedir mi cotización
          </WhatsAppButton>
        </div>

        <ul className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map((g, i) => {
            const Icon = gIcons[i % gIcons.length];
            return (
              <li key={g.title} data-reveal style={delay(i)} className="flex items-start gap-4 rounded-2xl border border-white/10 p-5">
                <Icon className="h-6 w-6 shrink-0 text-gold" />
                <div>
                  <p className="font-semibold text-white">{g.title}</p>
                  <p className="mt-1 text-sm text-haze">{g.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
