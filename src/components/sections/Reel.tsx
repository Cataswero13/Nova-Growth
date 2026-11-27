import { reel } from "@/content";
import { Container, SectionHeading } from "../ui/Section";
import { Play, Sparkle } from "../ui/Icons";
import WhatsAppButton from "../ui/WhatsAppButton";

export default function Reel() {
  return (
    <section id="contenido" className="relative overflow-hidden bg-ink py-24 sm:py-32">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <SectionHeading align="left" eyebrow={reel.eyebrow} title={reel.title} subtitle={reel.subtitle} />
            <ul data-reveal className="mt-8 grid gap-3 text-white/85">
              {["Recorridos narrados de locales y propiedades", "Shorts y reels listos para publicar", "Guion, grabación y edición en un solo lugar"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <Sparkle className="h-3.5 w-3.5 text-gold" /> {t}
                </li>
              ))}
            </ul>
            <div data-reveal className="mt-8">
              <WhatsAppButton source="reel" message="Hola Nova Growth, me interesa la creación de contenido y videos para mi negocio.">
                Quiero videos para mi negocio
              </WhatsAppButton>
            </div>
          </div>

          <div data-reveal className="relative mx-auto w-full max-w-[380px]">
            <div aria-hidden className="absolute -inset-10 rounded-full bg-gold/10 blur-[80px]" />
            <div className="relative aspect-[9/16] overflow-hidden rounded-[2rem] border border-white/15 bg-navy shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]">
              {reel.src ? (
                <video
                  className="h-full w-full object-cover"
                  src={reel.src}
                  poster={reel.poster || undefined}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Reel de trabajos de contenido de Nova Growth"
                />
              ) : (
                // Marcador de posición mientras subes tu reel
                <div className="relative flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#123063,transparent_70%)]" />
                  <div className="absolute inset-4 rounded-[1.5rem] border border-dashed border-gold/40" />
                  <span className="relative grid h-20 w-20 animate-float place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold">
                    <Play className="ml-1 h-8 w-8" />
                  </span>
                  <p className="relative font-display text-xl font-semibold text-white">[TU REEL AQUÍ]</p>
                  <p className="relative text-sm text-haze">Formato vertical 9:16 · MP4 · sin sonido, en bucle</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
