"use client";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IconoRegalo, IconoTaza, Logo, Monograma } from "@/components/marca/Logo";
import { sonar, vibrar } from "@/lib/sentidos";

export interface PropsTarjeta {
  nombre: string;
  nivel: string;
  porTarjeta: number;
  enTarjeta: number;
  tarjetasCompletas: number;
  sellos: { en: string; doble: boolean; origen: string }[];
  premios: string[];
  iconoSello: "monograma" | "taza";
  zonaHoraria: string;
  logoUrl?: string | null;
  /** Desactiva inclinación y celebración (vista previa en el panel o en la barra). */
  estatica?: boolean;
  /** Estampa al cargar los sellos desde este índice (p. ej. el sello de bienvenida). */
  animarDesde?: number;
}

/** Réplica digital de la tarjeta de sellos: carbón, filete cobre y 12 espacios. */
export function TarjetaSellos(p: PropsTarjeta) {
  const reducir = useReducedMotion();
  const quieta = p.estatica || reducir;

  // ── Detecta sellos nuevos comparando con la vez anterior (sin efectos que cambien estado) ──
  const [base, setBase] = useState({
    en: p.enTarjeta,
    comp: p.tarjetasCompletas,
    nuevosDesde: p.animarDesde ?? Infinity,
    vez: p.animarDesde !== undefined ? 1 : 0,
  });
  const [celebrar, setCelebrar] = useState(false);
  if (p.enTarjeta !== base.en || p.tarjetasCompletas !== base.comp) {
    const completo = p.tarjetasCompletas > base.comp;
    const subio = completo || p.enTarjeta > base.en;
    setBase({ en: p.enTarjeta, comp: p.tarjetasCompletas, nuevosDesde: subio ? (completo ? 0 : base.en) : Infinity, vez: base.vez + 1 });
    if (completo && !p.estatica) setCelebrar(true);
  }

  useEffect(() => {
    if (base.vez === 0 || base.nuevosDesde === Infinity || p.estatica) return;
    if (celebrar) {
      vibrar([20, 60, 30, 60, 80]);
      sonar("premio");
    } else {
      vibrar([12, 40, 28]);
      sonar("sello");
    }
  }, [base.vez, base.nuevosDesde, celebrar, p.estatica]);

  // ── Inclinación 3D con el mouse o el giroscopio ──
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [9, -9]), { stiffness: 140, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-12, 12]), { stiffness: 140, damping: 18 });
  const gx = useTransform(mx, [-1, 1], [15, 85]);
  const gy = useTransform(my, [-1, 1], [10, 90]);
  const brillo = useMotionTemplate`radial-gradient(120% 90% at ${gx}% ${gy}%, rgb(255 236 214 / 0.16), transparent 55%)`;

  useEffect(() => {
    if (quieta) return;
    const giro = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.max(-1, Math.min(1, e.gamma / 25)));
      my.set(Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    };
    window.addEventListener("deviceorientation", giro);
    return () => window.removeEventListener("deviceorientation", giro);
  }, [quieta, mx, my]);

  const pedirGiroscopio = () => {
    const DOE = (globalThis as unknown as { DeviceOrientationEvent?: { requestPermission?: () => Promise<string> } }).DeviceOrientationEvent;
    if (!quieta && DOE?.requestPermission) DOE.requestPermission().catch(() => {});
  };

  const N = p.porTarjeta;
  const porFila = Math.ceil(N / 2);
  const regalos = p.premios.slice(0, 2);
  const columnas = porFila + (regalos.length ? 1 : 0);
  const [detalle, setDetalle] = useState<number | null>(null);
  const cercaDelPremio = p.enTarjeta >= N - 2;

  const fila = (r: number) => {
    const celdas = [];
    for (let c = 0; c < porFila; c++) {
      const i = r * porFila + c;
      if (i >= N) {
        celdas.push(<div key={`v${c}`} />);
        continue;
      }
      const lleno = i < p.enTarjeta;
      celdas.push(
        <button
          key={i}
          type="button"
          onClick={() => setDetalle(detalle === i ? null : i)}
          className="relative aspect-square rounded-full outline-offset-2"
          aria-label={lleno ? `Sello ${i + 1}: ganado` : `Sello ${i + 1}: pendiente`}
        >
          <EspacioVacio icono={p.iconoSello} />
          {lleno && <Sello key={`${i}-${p.tarjetasCompletas}`} indice={i} nuevo={i >= base.nuevosDesde} icono={p.iconoSello} quieta={!!quieta} />}
        </button>,
      );
    }
    if (regalos[r]) {
      celdas.push(
        <div key="regalo" className="relative grid aspect-square place-items-center rounded-full border border-cobre/70" title={regalos[r]}>
          <motion.span
            className="text-cobre"
            animate={cercaDelPremio && !quieta ? { opacity: [0.65, 1, 0.65], scale: [1, 1.06, 1] } : { opacity: 0.85 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <IconoRegalo className="h-[55%] w-[55%] min-h-4 min-w-4" />
          </motion.span>
          <span className="sr-only">{regalos[r]}</span>
        </div>,
      );
    }
    return celdas;
  };

  const sello = detalle !== null && detalle < p.enTarjeta ? p.sellos[detalle] : null;

  return (
    <div className="relative" style={{ perspective: 1100 }}>
      <motion.div
        onPointerMove={(e) => {
          if (quieta || e.pointerType === "touch") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
          my.set(((e.clientY - r.top) / r.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        onPointerDown={pedirGiroscopio}
        style={quieta ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="papel tarjeta-papel relative aspect-[1.62] w-full select-none overflow-hidden rounded-[var(--radius-tarjeta)] text-crema shadow-[var(--sombra-tarjeta)]"
      >
        {/* Fondo carbón con un leve halo cálido */}
        <div className="absolute inset-0 bg-[radial-gradient(130%_100%_at_30%_0%,#2a211b_0%,#1a1512_42%,#0e0d0c_100%)]" />
        <div className="absolute inset-0" style={{ boxShadow: "inset 0 1px 0 rgb(255 240 225 / 0.06)" }} />
        {/* Filete cobre interior, como la tarjeta impresa */}
        <div className="absolute inset-[3.2%] rounded-[14px] border border-cobre/80">{!quieta && <div className="reflejo" />}</div>
        {!quieta && <motion.div className="pointer-events-none absolute inset-0" style={{ background: brillo }} />}

        <div className="relative flex h-full flex-col px-[7%] pb-[5.5%] pt-[6%]">
          <div className="mx-auto w-[40%]">
            <Logo className="w-full" logoUrl={p.logoUrl} />
          </div>
          <div className="mt-auto grid gap-y-[6%]" style={{ gridTemplateColumns: `repeat(${columnas}, minmax(0, 1fr))`, columnGap: "4.2%" }}>
            {fila(0)}
            {fila(1)}
          </div>
          <div className="mt-[4.5%] flex items-baseline justify-between gap-3 text-[clamp(8px,2.3vw,10px)] uppercase tracking-[0.28em]">
            <span className="truncate text-crema/75">{p.nombre}</span>
            <span className="shrink-0 text-cobre">{p.nivel}</span>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {sello && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -bottom-9 left-0 right-0 text-center text-sm text-tinta-2"
            role="status"
          >
            Sello {detalle! + 1} · {new Intl.DateTimeFormat("es-MX", { timeZone: p.zonaHoraria, day: "numeric", month: "long" }).format(new Date(sello.en))}
            {sello.doble
              ? " · sello doble"
              : sello.origen === "bienvenida"
                ? " · de bienvenida"
                : sello.origen === "invitacion"
                  ? " · por invitar"
                  : sello.origen === "pedido"
                    ? " · pedido en app"
                    : ""}
          </motion.p>
        )}
      </AnimatePresence>

      {celebrar &&
        createPortal(<AnimatePresence>{celebrar && <Celebracion premios={regalos} onCerrar={() => setCelebrar(false)} />}</AnimatePresence>, document.body)}
    </div>
  );
}

function EspacioVacio({ icono }: { icono: "monograma" | "taza" }) {
  return (
    <span className="absolute inset-0 grid place-items-center rounded-full border border-cobre/60 bg-[rgb(240_231_215/0.015)]">
      {icono === "taza" ? <IconoTaza className="h-[52%] w-[52%] text-cobre/35" /> : <Monograma className="h-[62%] w-[62%] text-cobre/30" />}
    </span>
  );
}

/** Sello de lacre cobre. Si es nuevo, se estampa con rebote, tinta que se expande y chispas. */
function Sello({ indice, nuevo, icono, quieta }: { indice: number; nuevo: boolean; icono: "monograma" | "taza"; quieta: boolean }) {
  const giro = ((indice * 37) % 15) - 7;
  const chispas = Array.from({ length: 10 }, (_, k) => k);
  return (
    <span className="absolute inset-0">
      {nuevo && !quieta && (
        <>
          <motion.span
            className="absolute inset-0 rounded-full border border-cobre"
            initial={{ scale: 0.8, opacity: 0.9 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.18 }}
          />
          {chispas.map((k) => {
            const ang = (k / chispas.length) * Math.PI * 2 + indice;
            const dist = 34 + (k % 3) * 10;
            return (
              <motion.span
                key={k}
                className="absolute left-1/2 top-1/2 h-[3px] w-[3px] rounded-full bg-[#e8c9a8]"
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
              />
            );
          })}
        </>
      )}
      <motion.span
        className="absolute inset-[-3%] grid place-items-center rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 30%, #f1d6b9 0%, #d2ad8c 32%, #b48a67 70%, #8e6849 100%)",
          boxShadow: "inset 0 1px 1px rgb(255 245 230 / 0.5), inset 0 -2px 3px rgb(70 45 25 / 0.45), 0 1px 3px rgb(0 0 0 / 0.5)",
        }}
        initial={nuevo && !quieta ? { scale: 1.9, opacity: 0, rotate: giro - 25 } : { scale: 0.92, opacity: 0, rotate: giro }}
        animate={{ scale: 1, opacity: 1, rotate: giro }}
        transition={
          nuevo && !quieta ? { type: "spring", stiffness: 520, damping: 17, mass: 0.9 } : { duration: 0.5, delay: indice * 0.05, ease: [0.22, 1, 0.36, 1] }
        }
      >
        <span className="absolute inset-[11%] rounded-full border border-[#7a5536]/45" />
        {icono === "taza" ? <IconoTaza className="h-[52%] w-[52%] text-[#3b2717]/85" /> : <Monograma className="h-[62%] w-[62%] text-[#3b2717]/85" />}
      </motion.span>
    </span>
  );
}

function Celebracion({ premios, onCerrar }: { premios: string[]; onCerrar: () => void }) {
  const motas = Array.from({ length: 26 }, (_, i) => i);
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-[#0e0d0c]/88 px-6 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal
      aria-label="Tarjeta completa"
    >
      {motas.map((i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute top-0 h-[7px] w-[2px] rounded-full bg-[#e2c3a6]"
          style={{ left: `${(i * 37) % 100}%` }}
          initial={{ y: -20, opacity: 0, rotate: (i * 47) % 180 }}
          animate={{ y: "105vh", opacity: [0, 0.9, 0.9, 0], rotate: ((i * 47) % 180) + 220 }}
          transition={{ duration: 3.6 + (i % 5) * 0.5, delay: (i % 9) * 0.22, ease: "easeIn" }}
        />
      ))}
      <motion.div
        className="relative text-center text-crema"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="relative mx-auto grid h-36 w-36 place-items-center">
          <svg viewBox="0 0 120 120" className="absolute inset-0 text-cobre">
            <motion.circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
            <motion.circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
              opacity={0.6}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, delay: 0.2, ease: "easeInOut" }}
            />
          </svg>
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.5 }}
          >
            <IconoRegalo className="h-14 w-14 text-cobre" />
          </motion.span>
        </div>
        <p className="versalitas mt-6 text-cobre">Tarjeta completa</p>
        <h2 className="titulo mt-2 text-5xl">Ganaste</h2>
        <p className="mt-3 text-lg text-crema/85">{premios.join(" y ")}</p>
        <p className="mx-auto mt-2 max-w-[28ch] text-sm text-crema/60">Muestra tu código en caja para canjearlo. Tu tarjeta nueva ya empezó.</p>
        <button onClick={onCerrar} className="mt-8 min-h-12 rounded-full bg-cobre px-8 font-medium text-carbon transition active:scale-[0.97]">
          Ver mis premios
        </button>
      </motion.div>
    </motion.div>
  );
}
