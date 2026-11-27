import { automation } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { LazyAutomation } from "../widgets/Lazy";

export default function Automation() {
  return (
    <section id="automatizacion" className="relative bg-ink py-24 sm:py-32">
      <Container>
        <SectionHeading eyebrow={automation.eyebrow} title={automation.title} subtitle={automation.subtitle} />

<LazyAutomation />
      </Container>
    </section>
  );
}
