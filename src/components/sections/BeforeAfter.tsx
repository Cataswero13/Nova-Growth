import { beforeAfter } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { LazyBeforeAfter } from "../widgets/Lazy";

export default function BeforeAfter() {
  return (
    <section className="relative bg-mist py-24 text-navy sm:py-32">
      <Container>
        <SectionHeading tone="light" eyebrow={beforeAfter.eyebrow} title={beforeAfter.title} subtitle={beforeAfter.subtitle} />

<LazyBeforeAfter />
      </Container>
    </section>
  );
}
