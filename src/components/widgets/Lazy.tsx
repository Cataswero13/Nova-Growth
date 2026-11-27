"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentType } from "react";

/**
 * Carga diferida: el JavaScript de cada widget interactivo se descarga
 * solo cuando el visitante se acerca a esa sección. Así la primera carga
 * en celular es mucho más ligera (mejor Lighthouse, mejor anuncio).
 */
function Defer({ Comp, minH, className = "" }: { Comp: ComponentType; minH: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className} style={show ? undefined : { minHeight: minH }}>
      {show && <Comp />}
    </div>
  );
}

const Gallery = dynamic(() => import("./GalleryWidget"), { ssr: false });
const Automation = dynamic(() => import("./AutomationWidget"), { ssr: false });
const BeforeAfter = dynamic(() => import("./BeforeAfterWidget"), { ssr: false });
const Calculator = dynamic(() => import("./CalculatorWidget"), { ssr: false });

export const LazyGallery = () => <Defer Comp={Gallery} minH="min(150vw, 820px)" />;
export const LazyAutomation = () => <Defer Comp={Automation} minH="640px" />;
export const LazyBeforeAfter = () => <Defer Comp={BeforeAfter} minH="min(125vw, 620px)" />;
export const LazyCalculator = () => <Defer Comp={Calculator} minH="600px" />;
