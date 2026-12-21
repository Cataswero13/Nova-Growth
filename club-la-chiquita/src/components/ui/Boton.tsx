import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variante = "primario" | "secundario" | "fantasma" | "peligro";
const estilos: Record<Variante, string> = {
  primario: "bg-acento text-sobre-acento hover:bg-acento-fuerte shadow-[0_8px_24px_-12px_var(--c-acento)]",
  secundario: "border border-linea-fuerte text-tinta hover:bg-acento-tenue",
  fantasma: "text-acento hover:bg-acento-tenue",
  peligro: "border border-error/50 text-error hover:bg-error/10",
};
const tamanos = { md: "min-h-12 px-6 text-[15px]", lg: "min-h-14 px-7 text-base", xl: "min-h-20 px-8 text-xl" };

export function clasesBoton(v: Variante = "primario", t: keyof typeof tamanos = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] transition duration-200 ease-[var(--ease-suave)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 ${estilos[v]} ${tamanos[t]} ${extra}`;
}

export function Boton({ variante, tam, className, ...p }: ComponentProps<"button"> & { variante?: Variante; tam?: keyof typeof tamanos }) {
  return <button {...p} className={clasesBoton(variante, tam, className)} />;
}

export function BotonLink({ variante, tam, className, ...p }: ComponentProps<typeof Link> & { variante?: Variante; tam?: keyof typeof tamanos }) {
  return <Link {...p} className={clasesBoton(variante, tam, className)} />;
}

export function Etiqueta({ children, tono = "acento" }: { children: ReactNode; tono?: "acento" | "exito" | "alerta" | "neutro" }) {
  const t = {
    acento: "border-linea-fuerte text-acento",
    exito: "border-exito/40 text-exito",
    alerta: "border-alerta/40 text-alerta",
    neutro: "border-linea text-tinta-2",
  }[tono];
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-medium ${t}`}>{children}</span>;
}

export function Encabezado({ antetitulo, titulo, children }: { antetitulo?: string; titulo: string; children?: ReactNode }) {
  return (
    <header className="mb-6">
      {antetitulo && <p className="versalitas text-acento">{antetitulo}</p>}
      <h1 className="titulo mt-1.5 text-[42px] text-tinta">{titulo}</h1>
      {children && <div className="mt-2 text-[15px] text-tinta-2">{children}</div>}
    </header>
  );
}
