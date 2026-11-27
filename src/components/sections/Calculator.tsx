import { calculator } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { LazyCalculator } from "../widgets/Lazy";

export default function Calculator() {
  return (
    <section id="calculadora" className="relative overflow-hidden bg-night py-24 sm:py-32">
      <div aria-hidden className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-gold/[0.06] blur-[120px]" />
      <Container className="relative">
        <SectionHeading eyebrow={calculator.eyebrow} title={calculator.title} subtitle={calculator.subtitle} />

<LazyCalculator />
      </Container>
    </section>
  );
}
