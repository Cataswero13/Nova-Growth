"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { pedir } from "@/app/[negocio]/acciones";
import { Ilustracion } from "@/components/marca/Ilustracion";
import { Monograma } from "@/components/marca/Logo";
import { Boton } from "@/components/ui/Boton";
import { Hoja } from "@/components/ui/Hoja";
import { IcBolsa, IcMas, IcMenos } from "@/components/ui/Iconos";
import { useReloj } from "@/components/ui/useReloj";
import { pesos } from "@/lib/reglas";
import { vibrar } from "@/lib/sentidos";
import type { Categoria, Producto, Tamano } from "@/lib/tipos";
import { carrito, useCarrito } from "./carrito";

const CATEGORIAS: { id: Categoria; nombre: string }[] = [
  { id: "calientes", nombre: "Calientes" },
  { id: "frios", nombre: "Fríos" },
  { id: "panaderia", nombre: "Panadería" },
];
const NOMBRE_TAMANO: Record<Tamano | "unico", string> = { chico: "Chico", mediano: "Mediano", jumbo: "Jumbo", unico: "Pieza" };
const ORDEN_TAMANOS: (Tamano | "unico")[] = ["chico", "mediano", "jumbo", "unico"];

const tamanosDe = (p: Producto) => ORDEN_TAMANOS.filter((t) => p.precios[t] != null);
const desde = (p: Producto) => Math.min(...Object.values(p.precios).filter((x): x is number => typeof x === "number"));

export function Menu(p: { slug: string; menu: Producto[]; tiempos: number[]; tamanosSello: Tamano[]; zonaHoraria: string; abierto: boolean }) {
  const [cat, setCat] = useState<Categoria>("calientes");
  const [elegido, setElegido] = useState<Producto | null>(null);
  const [verCarrito, setVerCarrito] = useState(false);
  const items = useCarrito();
  const indice = useMemo(() => new Map(p.menu.map((x) => [x.id, x])), [p.menu]);
  const lineas = items.filter((i) => indice.get(i.productoId)?.precios[i.tamano] != null);
  const total = lineas.reduce((s, i) => s + indice.get(i.productoId)!.precios[i.tamano]! * i.cantidad, 0);
  const piezas = lineas.reduce((s, i) => s + i.cantidad, 0);
  const sumaSello = (prod: Producto, t: Tamano | "unico") => prod.esCafe && t !== "unico" && p.tamanosSello.includes(t);

  return (
    <>
      <div className="sticky top-0 z-20 -mx-5 mt-5 bg-fondo/90 px-5 pb-3 pt-2 backdrop-blur-lg">
        <div className="flex gap-1 rounded-full border border-linea bg-sup p-1" role="tablist">
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              role="tab"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={`relative min-h-11 flex-1 rounded-full text-[15px] font-medium transition ${cat === c.id ? "text-sobre-acento" : "text-tinta-2"}`}
            >
              {cat === c.id && (
                <motion.span layoutId="cat" className="absolute inset-0 rounded-full bg-acento" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="relative">{c.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.ul
          key={cat}
          className="mt-2 space-y-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
        >
          {p.menu
            .filter((x) => x.categoria === cat)
            .map((x) => (
              <li key={x.id}>
                <button
                  onClick={() => setElegido(x)}
                  className="flex w-full items-center gap-4 rounded-3xl border border-linea bg-sup p-3 text-left transition active:scale-[0.985]"
                >
                  <span className="papel relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_20%,#2a211b,#141110)] text-cobre">
                    <Ilustracion tipo={x.ilustracion} className="h-[86%] w-[86%]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[17px] font-medium text-tinta">{x.nombre}</span>
                      {x.temporada && (
                        <span className="rounded-full border border-linea-fuerte px-2 py-0.5 text-[11px] uppercase tracking-wider text-acento">Temporada</span>
                      )}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-snug text-tinta-2">{x.descripcion}</span>
                    <span className="mt-2 flex items-center gap-3 text-[14px]">
                      <span className="cifras font-medium text-tinta">
                        {tamanosDe(x).length > 1 ? "desde " : ""}
                        {pesos(desde(x))}
                      </span>
                      {x.esCafe && tamanosDe(x).some((t) => sumaSello(x, t)) && (
                        <span className="flex items-center gap-1 text-[12.5px] text-acento">
                          <Monograma className="h-4 w-4" /> Suma sello
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
        </motion.ul>
      </AnimatePresence>

      <AnimatePresence>
        {piezas > 0 && (
          <motion.div
            className="fixed inset-x-0 bottom-[104px] z-30 mx-auto max-w-md px-4"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
          >
            <button
              onClick={() => setVerCarrito(true)}
              className="flex min-h-14 w-full items-center gap-3 rounded-full bg-acento px-5 text-sobre-acento shadow-[0_14px_40px_-12px_var(--c-acento)]"
            >
              <IcBolsa />
              <span className="flex-1 text-left font-medium">
                {piezas} {piezas === 1 ? "producto" : "productos"}
              </span>
              <span className="cifras font-semibold">{pesos(total)}</span>
              <span className="font-medium">· Ver pedido</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <HojaProducto producto={elegido} onCerrar={() => setElegido(null)} sumaSello={sumaSello} />
      <HojaCarrito
        abierta={verCarrito}
        onCerrar={() => setVerCarrito(false)}
        slug={p.slug}
        lineas={lineas.map((i) => ({ ...i, producto: indice.get(i.productoId)! }))}
        indices={lineas.map((l) => items.indexOf(l))}
        total={total}
        tiempos={p.tiempos}
        zonaHoraria={p.zonaHoraria}
        abierto={p.abierto}
        sumaSello={sumaSello}
      />
    </>
  );
}

function HojaProducto({
  producto,
  onCerrar,
  sumaSello,
}: {
  producto: Producto | null;
  onCerrar: () => void;
  sumaSello: (p: Producto, t: Tamano | "unico") => boolean;
}) {
  return (
    <Hoja abierta={!!producto} onCerrar={onCerrar} titulo={producto?.nombre ?? ""}>
      {producto && <DetalleProducto key={producto.id} producto={producto} onListo={onCerrar} sumaSello={sumaSello} />}
    </Hoja>
  );
}

function DetalleProducto({
  producto,
  onListo,
  sumaSello,
}: {
  producto: Producto;
  onListo: () => void;
  sumaSello: (p: Producto, t: Tamano | "unico") => boolean;
}) {
  const tamanos = tamanosDe(producto);
  const [tam, setTam] = useState<Tamano | "unico">(tamanos.includes("mediano") ? "mediano" : tamanos[0]);
  const [cant, setCant] = useState(1);
  const precio = producto.precios[tam]!;
  return (
    <div>
      <div className="papel relative mx-auto grid aspect-[16/10] w-full place-items-center overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_30%_20%,#2a211b,#121010)] text-cobre">
        <Ilustracion tipo={producto.ilustracion} className="h-[80%]" />
      </div>
      <p className="mt-4 text-[15px] text-tinta-2">{producto.descripcion}</p>
      {tamanos.length > 1 && (
        <fieldset className="mt-5">
          <legend className="mb-2 text-[15px] font-medium text-tinta">Tamaño</legend>
          <div className="grid grid-cols-3 gap-2">
            {tamanos.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTam(t)}
                aria-pressed={tam === t}
                className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border transition ${tam === t ? "border-acento bg-acento-tenue" : "border-linea"}`}
              >
                <span className="text-[15px] font-medium text-tinta">{NOMBRE_TAMANO[t]}</span>
                <span className="cifras text-[13px] text-tinta-2">{pesos(producto.precios[t]!)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {producto.esCafe && (
        <p className={`mt-3 flex items-center gap-2 text-[13.5px] ${sumaSello(producto, tam) ? "text-acento" : "text-tinta-3"}`}>
          <Monograma className="h-4 w-4" />
          {sumaSello(producto, tam) ? "Este tamaño suma un sello al recogerlo." : "Los tamaños mediano y jumbo suman sello."}
        </p>
      )}
      <div className="mt-6 flex items-center gap-4">
        <div className="flex items-center rounded-full border border-linea">
          <button onClick={() => setCant((c) => Math.max(1, c - 1))} className="grid h-12 w-12 place-items-center text-tinta" aria-label="Menos">
            <IcMenos />
          </button>
          <span className="cifras w-8 text-center text-lg text-tinta" aria-live="polite">
            {cant}
          </span>
          <button onClick={() => setCant((c) => Math.min(10, c + 1))} className="grid h-12 w-12 place-items-center text-tinta" aria-label="Más">
            <IcMas />
          </button>
        </div>
        <Boton
          tam="lg"
          className="flex-1"
          onClick={() => {
            carrito.agregar({ productoId: producto.id, tamano: tam, cantidad: cant });
            vibrar(10);
            onListo();
          }}
        >
          Agregar · <span className="cifras">{pesos(precio * cant)}</span>
        </Boton>
      </div>
    </div>
  );
}

function HojaCarrito(p: {
  abierta: boolean;
  onCerrar: () => void;
  slug: string;
  lineas: { productoId: string; tamano: Tamano | "unico"; cantidad: number; producto: Producto }[];
  indices: number[];
  total: number;
  tiempos: number[];
  zonaHoraria: string;
  abierto: boolean;
  sumaSello: (p: Producto, t: Tamano | "unico") => boolean;
}) {
  const router = useRouter();
  const [minutos, setMinutos] = useState(p.tiempos[1] ?? p.tiempos[0]);
  const [nota, setNota] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [enviando, start] = useTransition();
  const ganaSello = p.lineas.some((l) => p.sumaSello(l.producto, l.tamano));
  const ahora = useReloj();
  const horaDe = (m: number) =>
    ahora ? new Intl.DateTimeFormat("es-MX", { timeZone: p.zonaHoraria, hour: "numeric", minute: "2-digit" }).format(new Date(ahora + m * 60e3)) : "\u00a0";

  const enviar = () =>
    start(async () => {
      setError(null);
      const r = await pedir(
        p.slug,
        p.lineas.map(({ productoId, tamano, cantidad }) => ({ productoId, tamano, cantidad })),
        minutos,
        nota,
      );
      if (!r.ok) return setError(r.error);
      carrito.vaciar();
      vibrar([10, 40, 20]);
      p.onCerrar();
      router.push(`/${p.slug}/pedido/${r.id}`);
    });

  return (
    <Hoja abierta={p.abierta} onCerrar={p.onCerrar} titulo="Tu pedido">
      <ul className="divide-y divide-linea">
        {p.lineas.map((l, k) => (
          <li key={`${l.productoId}-${l.tamano}`} className="flex items-center gap-3 py-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-carbon-2 text-cobre">
              <Ilustracion tipo={l.producto.ilustracion} className="h-10 w-10" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] text-tinta">{l.producto.nombre}</span>
              <span className="block text-[13px] text-tinta-2">
                {NOMBRE_TAMANO[l.tamano]} · <span className="cifras">{pesos(l.producto.precios[l.tamano]!)}</span>
              </span>
            </span>
            <span className="flex items-center rounded-full border border-linea">
              <button
                onClick={() => carrito.cambiar(p.indices[k], l.cantidad - 1)}
                className="grid h-11 w-11 place-items-center"
                aria-label={`Quitar un ${l.producto.nombre}`}
              >
                <IcMenos tam={18} />
              </button>
              <span className="cifras w-5 text-center">{l.cantidad}</span>
              <button
                onClick={() => carrito.cambiar(p.indices[k], l.cantidad + 1)}
                className="grid h-11 w-11 place-items-center"
                aria-label={`Agregar otro ${l.producto.nombre}`}
              >
                <IcMas tam={18} />
              </button>
            </span>
          </li>
        ))}
      </ul>

      <fieldset className="mt-5">
        <legend className="mb-2 text-[15px] font-medium text-tinta">¿Cuándo pasas?</legend>
        <div className="grid grid-cols-4 gap-2">
          {p.tiempos.map((m) => (
            <button
              key={m}
              onClick={() => setMinutos(m)}
              aria-pressed={minutos === m}
              className={`flex min-h-16 flex-col items-center justify-center rounded-2xl border transition ${minutos === m ? "border-acento bg-acento-tenue" : "border-linea"}`}
            >
              <span className="text-[15px] font-medium text-tinta">{m} min</span>
              <span className="cifras text-[12px] text-tinta-2">{horaDe(m)}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block">
        <span className="mb-2 block text-[15px] font-medium text-tinta">Nota para el barista</span>
        <textarea
          value={nota}
          onChange={(e) => setNota(e.target.value)}
          maxLength={140}
          rows={2}
          placeholder="Leche de avena, sin azúcar…"
          className="campo resize-none"
        />
      </label>

      <div className="mt-5 space-y-1.5 rounded-2xl bg-sup-2 p-4 text-[14px]">
        <p className="flex justify-between text-[17px] text-tinta">
          <span>Total</span>
          <span className="cifras font-semibold">{pesos(p.total)}</span>
        </p>
        <p className="text-tinta-2">Pagas en caja al recoger.</p>
        {ganaSello && <p className="text-acento">Al entregarte tu café sumamos tu sello automáticamente.</p>}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[15px] text-error">
          {error}
        </p>
      )}
      <Boton tam="lg" className="mt-5 w-full" onClick={enviar} disabled={enviando || !p.lineas.length || !p.abierto}>
        {enviando ? "Enviando…" : `Hacer pedido · Paso en ${minutos} min`}
      </Boton>
    </Hoja>
  );
}
