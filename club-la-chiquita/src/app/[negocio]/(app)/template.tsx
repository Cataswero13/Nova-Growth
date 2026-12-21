"use client";
import { motion, useReducedMotion } from "framer-motion";

/** Transición suave entre pestañas. */
export default function Plantilla({ children }: { children: React.ReactNode }) {
  const reducir = useReducedMotion();
  return (
    <motion.div initial={reducir ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
