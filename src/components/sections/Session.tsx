import { session } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Check } from "../ui/Icons";
import Tilt from "../ui/Tilt";
import BookingForm from "../BookingForm";

export default function Session() {
  return (
    <section id="sesion" className="relative bg-mist py-24 text-navy sm:py-32">
      <Container>
        <SectionHeading tone="light" eyebrow={session.eyebrow} title={session.title} subtitle={session.subtitle} />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {session.cards.map((c, i) => (
            <div key={c.title} data-reveal style={delay(i)}>
              <Tilt className="group relative h-full overflow-hidden rounded-3xl border border-navy/8 bg-white p-8 shadow-[0_20px_50px_-30px_rgb(11_31_58/0.35)]">
                <span className="font-display text-sm font-semibold text-gold-dark">0{i + 1}</span>
                <h3 className="mt-6 font-display text-2xl font-semibold leading-tight">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-slate-ng">{c.text}</p>
                <span className="grow-x absolute inset-x-8 bottom-0 h-[2px] bg-gradient-to-r from-gold to-transparent" />
              </Tilt>
            </div>
          ))}
        </div>

        {/* Lo que te llevas + formulario para agendar */}
        <div data-reveal className="mt-16 grid items-start gap-10 rounded-[2rem] bg-navy p-6 text-white sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:p-14">
          <div className="lg:sticky lg:top-28">
            <h3 className="font-display text-3xl font-semibold sm:text-4xl">{session.takeaways.title}</h3>
            <p className="mt-3 text-haze">Aunque decidas no trabajar con nosotros, sales con claridad.</p>
            <ul className="mt-8 grid gap-3">
              {session.takeaways.items.map((t) => (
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
