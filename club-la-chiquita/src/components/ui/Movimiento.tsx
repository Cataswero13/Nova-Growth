"use client";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Entrada suave (sube y aparece). Se desactiva con "reducir movimiento". */
export function Aparecer({ children, retraso = 0, className }: { children: ReactNode; retraso?: number; className?: string }) {
  const reducir = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducir ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: retraso, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Lista que aparece en cascada. */
export function Cascada({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="o" animate="v" variants={{ v: { transition: { staggerChildren: 0.06 } } }}>
      {children}
    </motion.div>
  );
}
export function ItemCascada({ children, className }: { children: ReactNode; className?: string }) {
  const reducir = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={reducir ? {} : { o: { opacity: 0, y: 12 }, v: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } }}
    >
      {children}
    </motion.div>
  );
}
