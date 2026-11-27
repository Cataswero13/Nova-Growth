import { audience } from "@/content";
import { Container, SectionHeading, delay } from "../ui/Section";
import { Building, Cart, Store, User, Arrow } from "../ui/Icons";
import Tilt from "../ui/Tilt";

const icons = { empresas: Building, locales: Store, digitales: Cart, coaches: User } as const;

export default function Audience() {
  return (
    <section id="para-quien" className="relative overflow-hidden bg-night py-24 sm:py-32">
      <div aria-hidden className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-navy blur-[100px]" />
      <Container className="relative">
        <SectionHeading eyebrow={audience.eyebrow} title={audience.title} />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {audience.items.map((a, i) => {
            const Icon = icons[a.key as keyof typeof icons];
            return (
              <div key={a.key} data-reveal style={delay(i)}>
                <Tilt className="glass group relative flex h-full flex-col rounded-3xl p-7 hover:border-gold/40">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-semibold text-white">{a.title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-haze">{a.problem}</p>
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Te conviene</p>
                    <p className="mt-1.5 flex items-center gap-2 text-[15px] font-medium text-gold-light">
                      {a.solution}
                      <Arrow className="h-4 w-4 transition group-hover:translate-x-1" />
                    </p>
                  </div>
                </Tilt>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
