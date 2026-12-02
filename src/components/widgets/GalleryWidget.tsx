"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { gallery } from "@/content";
import { Laptop, Phone } from "../mockups/Devices";
import GymSite from "../mockups/GymSite";
import RestaurantSite from "../mockups/RestaurantSite";
import CoachSite from "../mockups/CoachSite";
import StoreSite from "../mockups/StoreSite";
import RealEstateSite from "../mockups/RealEstateSite";
import CompanySite from "../mockups/CompanySite";
import LocalBusinessSite from "../mockups/LocalBusinessSite";
import { Check } from "../ui/Icons";
import WhatsAppButton from "../ui/WhatsAppButton";

const sites = [
  { key: "empresa", label: "Empresa", phrase: "una empresa", url: "vertice.com.mx", Comp: CompanySite, features: ["Cotizador en línea", "Servicios y casos", "Formulario para ventas"] },
  { key: "negocio", label: "Negocio local", phrase: "un negocio local", url: "sonriemas.mx", Comp: LocalBusinessSite, features: ["Precios claros", "Citas por WhatsApp", "Ubicación y horarios"] },
  { key: "tienda", label: "Tienda digital", phrase: "una tienda digital", url: "raizcafe.mx", Comp: StoreSite, features: ["Catálogo", "Carrito de compra", "Envíos a todo México"] },
  { key: "marca", label: "Marca personal", phrase: "una marca personal", url: "elevar.coach", Comp: CoachSite, features: ["Sesiones 1 a 1", "Venta de curso", "Agenda automática"] },
  { key: "gym", label: "Gym", phrase: "un gym", url: "pulsostudio.mx", Comp: GymSite, features: ["Horario de clases", "Reservas en línea", "Membresías"] },
  { key: "restaurante", label: "Restaurante", phrase: "un restaurante", url: "casaolivo.mx", Comp: RestaurantSite, features: ["Menú digital", "Pedidos por WhatsApp", "Reservaciones"] },
  { key: "inmobiliaria", label: "Inmobiliaria", phrase: "una inmobiliaria", url: "bahiarentas.mx", Comp: RealEstateSite, features: ["Propiedades", "Buscador de fechas", "Recorrido en video"] },
];

export default function GalleryWidget() {
  const [active, setActive] = useState(0);
  // Solo se dibuja el mockup del tipo de pantalla del visitante.
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const site = sites[active];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + sites.length) % sites.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
        <div role="tablist" aria-label="Ejemplos por giro" onKeyDown={onKey} className="mx-auto mt-10 flex max-w-full gap-2 overflow-x-auto pb-2 sm:justify-center [scrollbar-width:none]">
          {sites.map((s, i) => (
            <button
              key={s.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`tab-${s.key}`}
              aria-selected={i === active}
              aria-controls="panel-ejemplo"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                i === active ? "bg-gold text-night" : "border border-white/15 text-white/70 hover:border-white/35 hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <LazyMotion features={domAnimation}>
          <div id="panel-ejemplo" role="tabpanel" aria-labelledby={`tab-${site.key}`} className="mt-12">
            <AnimatePresence mode="wait">
              <m.div
                key={site.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                className="grid items-center gap-10 lg:grid-cols-[1fr_300px]"
              >
                <div className="relative mx-auto w-full max-w-4xl">
                  <span className="absolute -top-3 left-4 z-20 rounded-full border border-gold/50 bg-night px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                    {gallery.disclaimer}
                  </span>
                  {/* Escritorio: laptop + celular encimado. Celular: solo teléfono */}
                  {desktop ? (
                    <div>
                      <Laptop url={site.url}>
                        <site.Comp />
                      </Laptop>
                      <div className="absolute -bottom-10 -right-4 w-[24%] lg:-right-10">
                        <Phone>
                          <site.Comp m />
                        </Phone>
                      </div>
                    </div>
                  ) : (
                    <div className="mx-auto w-[78%] max-w-[320px]">
                      <Phone>
                        <site.Comp m />
                      </Phone>
                    </div>
                  )}
                </div>

                <div className="text-center lg:text-left">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Concepto · {site.label}</p>
                  <ul className="mt-5 grid gap-3">
                    {site.features.map((f) => (
                      <li key={f} className="flex items-center justify-center gap-3 text-white/85 lg:justify-start">
                        <Check className="h-4 w-4 text-gold" strokeWidth={2.4} /> {f}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 hidden text-sm text-haze sm:block">Pasa el mouse sobre la pantalla para pausar el recorrido.</p>
                  <WhatsAppButton
                    source={`galeria-${site.key}`}
                    message={`Hola Nova Growth, me gustó el ejemplo de página para ${site.phrase}. Quiero una para mi negocio.`}
                    className="mt-6"
                  >
                    Quiero una así
                  </WhatsAppButton>
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </LazyMotion>
    </>
  );
}
