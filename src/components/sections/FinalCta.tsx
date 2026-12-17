import { finalCta } from "@/content";
import { Container } from "../ui/Section";
import { LogoMark } from "../ui/Logo";
import WhatsAppButton, { btnBase, btnStyles } from "../ui/WhatsAppButton";

export default function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-night py-24 sm:py-32">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,#123063_0%,transparent_70%)]" />
      <div aria-hidden className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[110px]" />
      <Container className="relative text-center">
        <div data-reveal className="mx-auto flex max-w-3xl flex-col items-center">
          <LogoMark className="h-14 w-14 animate-float" />
          <h2 className="mt-8 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white text-balance sm:text-6xl">{finalCta.title}</h2>
          <p className="mt-6 max-w-xl text-lg text-haze">{finalCta.subtitle}</p>
          <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <WhatsAppButton source="cta-final" className="px-8 py-4">
              {finalCta.primary}
            </WhatsAppButton>
            <a href="#empecemos" className={`${btnBase} ${btnStyles.outline} px-8 py-4`}>
              {finalCta.secondary}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
