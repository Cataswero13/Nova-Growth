import { gallery } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { LazyGallery } from "../widgets/Lazy";

export default function Gallery() {
  return (
    <section id="ejemplos" className="relative overflow-hidden bg-night py-24 sm:py-32">
      <div aria-hidden className="absolute left-1/2 top-1/3 h-[40rem] w-[60rem] -translate-x-1/2 rounded-full bg-[#123063]/60 blur-[140px]" />
      <Container className="relative">
        <SectionHeading eyebrow={gallery.eyebrow} title={gallery.title} subtitle={gallery.subtitle} />

<LazyGallery />
      </Container>
    </section>
  );
}
