"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IcX } from "./Iconos";

/** Hoja que sube desde abajo (como en las apps nativas). Se cierra deslizando hacia abajo. */
export function Hoja({ abierta, onCerrar, titulo, children }: { abierta: boolean; onCerrar: () => void; titulo: string; children: ReactNode }) {
  useEffect(() => {
    if (!abierta) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = prev;
    };
  }, [abierta, onCerrar]);
  const montado = useMontado();
  if (!montado) return null;
  return createPortal(
    <AnimatePresence>
      {abierta && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal aria-label={titulo}>
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCerrar}
          />
          <motion.div
            className="pb-seguro absolute inset-x-0 bottom-0 mx-auto max-h-[92dvh] max-w-lg overflow-y-auto rounded-t-[28px] border-t border-linea bg-sup px-5 pt-3"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 120 || i.velocity.y > 600) && onCerrar()}
          >
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-linea-fuerte" />
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="titulo text-3xl text-tinta">{titulo}</h2>
              <button onClick={onCerrar} className="grid h-11 w-11 place-items-center rounded-full text-tinta-2 hover:bg-acento-tenue" aria-label="Cerrar">
                <IcX />
              </button>
            </div>
            {children}
            <div className="h-4" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const nada = () => () => {};
/** true solo en el navegador, después de hidratar (sin efectos que cambien estado). */
export const useMontado = () =>
  useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
