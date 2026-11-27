import { marquee, facts } from "@/content";
import { Sparkle } from "../ui/Icons";
import Counter from "../ui/Counter";
import { Container, delay } from "../ui/Section";

export default function Marquee() {
  const row = [...marquee.items, ...marquee.items];
  return (
    <section aria-label={marquee.label} className="relative border-y border-white/8 bg-ink">
      <div className="flex items-center">
        <p className="relative z-10 hidden shrink-0 bg-ink py-6 pl-8 pr-6 text-xs font-semibold uppercase tracking-[0.25em] text-gold sm:block">
          {marquee.label}
        </p>
        <div className="relative flex-1 overflow-hidden py-6 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          <ul className="flex w-max animate-marquee items-center gap-10 hover:[animation-play-state:paused]">
            {row.map((item, i) => (
              <li key={i} aria-hidden={i >= marquee.items.length} className="flex items-center gap-10 whitespace-nowrap font-display text-xl text-white/70 sm:text-2xl">
                {item}
                <Sparkle className="h-3 w-3 text-gold/70" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <Container className="border-t border-white/8 py-10">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} data-reveal style={delay(i)} className="text-center">
              <dt className="sr-only">{f.label}</dt>
              <dd className="font-display text-4xl font-semibold text-gold-gradient sm:text-5xl">
                <Counter to={f.value} prefix={f.prefix} suffix={f.suffix} />
              </dd>
              <dd className="mt-2 text-sm text-haze">{f.label}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
