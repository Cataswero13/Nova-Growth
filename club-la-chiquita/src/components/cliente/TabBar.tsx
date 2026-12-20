"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IcCampana, IcCorona, IcInicio, IcQr, IcTaza } from "@/components/ui/Iconos";
import { prepararAudio, vibrar } from "@/lib/sentidos";

export function TabBar({ slug, avisos, pedidos }: { slug: string; avisos: number; pedidos: boolean }) {
  const ruta = usePathname();
  const base = `/${slug}`;
  const items = [
    { href: base, etiqueta: "Inicio", Icono: IcInicio, activo: ruta === base },
    ...(pedidos ? [{ href: `${base}/pedir`, etiqueta: "Pedir", Icono: IcTaza, activo: ruta.startsWith(`${base}/pedi`) }] : []),
    { href: `${base}/codigo`, etiqueta: "Mi código", Icono: IcQr, activo: ruta.startsWith(`${base}/codigo`), centro: true },
    { href: `${base}/avisos`, etiqueta: "Avisos", Icono: IcCampana, activo: ruta.startsWith(`${base}/avisos`), badge: avisos },
    { href: `${base}/club`, etiqueta: "Club", Icono: IcCorona, activo: ["/club", "/regalar", "/invitar", "/perfil"].some((r) => ruta.startsWith(base + r)) },
  ];
  return (
    <nav className="pb-seguro fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-3" aria-label="Secciones">
      <div className="relative flex items-end justify-around rounded-[28px] border border-linea bg-sup/85 px-1 pt-1.5 shadow-[0_-10px_40px_-12px_rgb(0_0_0/0.6)] backdrop-blur-xl">
        {items.map(({ href, etiqueta, Icono, activo, centro, badge }) =>
          centro ? (
            <Link
              key={href}
              href={href}
              onClick={() => {
                prepararAudio();
                vibrar(8);
              }}
              className="-mt-6 flex flex-col items-center gap-1 pb-1.5"
              aria-current={activo ? "page" : undefined}
            >
              <span
                className={`grid h-16 w-16 place-items-center rounded-full border-4 border-fondo bg-acento text-sobre-acento shadow-[0_10px_30px_-8px_var(--c-acento)] transition active:scale-95`}
              >
                <Icono tam={28} />
              </span>
              <span className={`text-[11.5px] font-medium ${activo ? "text-acento" : "text-tinta-2"}`}>{etiqueta}</span>
            </Link>
          ) : (
            <Link
              key={href}
              href={href}
              onClick={() => {
                prepararAudio();
                vibrar(6);
              }}
              className="relative flex min-h-14 min-w-14 flex-col items-center justify-center gap-1 px-2 pb-1.5"
              aria-current={activo ? "page" : undefined}
            >
              {activo && (
                <motion.span
                  layoutId="tab-activa"
                  className="absolute inset-x-1 inset-y-0.5 rounded-[22px] bg-acento-tenue"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">
                <Icono tam={23} className={activo ? "text-acento" : "text-tinta-2"} />
                {!!badge && (
                  <span className="absolute -right-2 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-acento px-1 text-[10.5px] font-semibold text-sobre-acento">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </span>
              <span className={`relative text-[11.5px] font-medium ${activo ? "text-acento" : "text-tinta-2"}`}>{etiqueta}</span>
            </Link>
          ),
        )}
      </div>
    </nav>
  );
}
