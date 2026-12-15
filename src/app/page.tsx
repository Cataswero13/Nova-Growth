import Header from "@/components/Header";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import Session from "@/components/sections/Session";
import Audience from "@/components/sections/Audience";
import Services from "@/components/sections/Services";
import Gallery from "@/components/sections/Gallery";
import Automation from "@/components/sections/Automation";
import BeforeAfter from "@/components/sections/BeforeAfter";
import Calculator from "@/components/sections/Calculator";
import Reel from "@/components/sections/Reel";
import Portfolio from "@/components/sections/Portfolio";
import Process from "@/components/sections/Process";
import Pricing from "@/components/sections/Pricing";
import Faq from "@/components/sections/Faq";
import FinalCta from "@/components/sections/FinalCta";
import Footer from "@/components/Footer";
import StickyCtas from "@/components/StickyCtas";

export default function Home() {
  return (
    <>
      <a href="#contenido-principal" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-night">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido-principal">
        <Hero /> {/* Presentación de Nova Growth */}
        <Marquee /> {/* Con quién trabajamos */}
        <Audience /> {/* ¿Para mí sirve? */}
        <Services /> {/* ¿Qué hacen exactamente? */}
        <Gallery /> {/* ¿Cómo se vería lo mío? */}
        <Automation /> {/* ¿Cómo funciona la automatización? */}
        <BeforeAfter /> {/* ¿Qué cambia? */}
        <Calculator /> {/* ¿Vale la pena? */}
        <Reel /> {/* Contenido */}
        <Portfolio /> {/* Prueba real */}
        <Process /> {/* ¿Cómo funciona? */}
        <Session /> {/* Qué verás en la sesión + formulario para agendar */}
        <Pricing /> {/* ¿Cuánto cuesta? + garantías */}
        <Faq /> {/* Dudas */}
        <FinalCta /> {/* ¿Qué hago ahora? */}
      </main>
      <Footer />
      <StickyCtas />
    </>
  );
}
