"use client";
import { useId, useState } from "react";

// Gráficas del panel: una sola serie cada una (sin leyenda), marcas delgadas,
// rejilla tenue, tooltip al pasar o enfocar y vista de tabla para lectores de pantalla.

type Punto = { etiqueta: string; valor: number };

function escala(max: number) {
  if (max <= 0) return { tope: 4, marcas: [0, 2, 4] };
  const paso = Math.pow(10, Math.floor(Math.log10(max)));
  const tope = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * paso).find((t) => t >= max) ?? max;
  return { tope, marcas: [0, tope / 2, tope] };
}

const fmt = (n: number) => new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 }).format(n);

function Tabla({ datos, columna, unidad }: { datos: Punto[]; columna: string; unidad: string }) {
  return (
    <details className="mt-3 text-[13.5px] text-tinta-2">
      <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-1 hover:text-tinta">Ver como tabla</summary>
      <table className="mt-2 w-full max-w-sm">
        <thead>
          <tr className="text-left text-tinta-3">
            <th className="py-1 font-normal">{columna}</th>
            <th className="py-1 text-right font-normal">{unidad}</th>
          </tr>
        </thead>
        <tbody className="cifras">
          {datos.map((d) => (
            <tr key={d.etiqueta} className="border-t border-rejilla">
              <td className="py-1.5 text-tinta">{d.etiqueta}</td>
              <td className="py-1.5 text-right tabular-nums text-tinta">{fmt(d.valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function Globo({ valor, unidad, etiqueta }: { valor: number; unidad: string; etiqueta: string }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-xl border border-linea-fuerte bg-sup-2 px-3 py-1.5 text-center shadow-xl">
      <span className="block text-[15px] font-semibold text-tinta">
        {fmt(valor)} {unidad}
      </span>
      <span className="block text-[12px] text-tinta-2">{etiqueta}</span>
    </span>
  );
}

/** Columnas verticales (visitas por hora, por día). Resalta con etiqueta solo el valor más alto. */
export function Columnas({ datos, unidad, columna, alto = 180 }: { datos: Punto[]; unidad: string; columna: string; alto?: number }) {
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(...datos.map((d) => d.valor));
  const { tope, marcas } = escala(max);
  const iMax = datos.findIndex((d) => d.valor === max);
  return (
    <figure>
      <div className="flex gap-2">
        <div className="cifras relative w-7 shrink-0 text-right text-[11.5px] tabular-nums text-tinta-3" style={{ height: alto }} aria-hidden>
          {marcas.map((m) => (
            <span key={m} className="absolute right-0" style={{ bottom: `${(m / tope) * 100}%`, transform: "translateY(50%)" }}>
              {fmt(m)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative" style={{ height: alto }} onPointerLeave={() => setActivo(null)}>
            {marcas.map((m) => (
              <span key={m} className="absolute inset-x-0 h-px bg-rejilla" style={{ bottom: `${(m / tope) * 100}%` }} aria-hidden />
            ))}
            <div className="absolute inset-0 flex">
              {datos.map((d, i) => (
                <div
                  key={d.etiqueta}
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.etiqueta}: ${fmt(d.valor)} ${unidad}`}
                  onPointerEnter={() => setActivo(i)}
                  onFocus={() => setActivo(i)}
                  onBlur={() => setActivo(null)}
                  className="group relative flex h-full flex-1 items-end justify-center rounded-md outline-none focus-visible:bg-acento-tenue"
                >
                  <span
                    className={`relative w-[62%] max-w-6 rounded-t-[4px] bg-dato transition-[filter] ${activo === i ? "brightness-125" : ""}`}
                    style={{ height: `${(d.valor / tope) * 100}%`, minHeight: d.valor ? 2 : 0 }}
                  >
                    {i === iMax && activo === null && d.valor > 0 && (
                      <span className="cifras absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-[12px] font-semibold text-tinta">{fmt(d.valor)}</span>
                    )}
                    {activo === i && <Globo valor={d.valor} unidad={unidad} etiqueta={d.etiqueta} />}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex text-[11.5px] text-tinta-3" aria-hidden>
            {datos.map((d, i) => (
              <span key={d.etiqueta} className={`flex-1 text-center ${datos.length > 10 && i % 2 ? "invisible sm:visible" : ""}`}>
                {d.etiqueta}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Tabla datos={datos} columna={columna} unidad={unidad} />
    </figure>
  );
}

/** Barras horizontales (lo más pedido): nombre a la izquierda, valor en la punta. */
export function Barras({ datos, unidad, columna }: { datos: Punto[]; unidad: string; columna: string }) {
  const max = Math.max(1, ...datos.map((d) => d.valor));
  if (!datos.length) return <p className="py-8 text-center text-[14px] text-tinta-3">Aún no hay pedidos entregados.</p>;
  return (
    <figure>
      <ul className="space-y-3">
        {datos.map((d) => (
          <li key={d.etiqueta} className="grid grid-cols-[minmax(0,9rem)_1fr] items-center gap-3" aria-label={`${d.etiqueta}: ${d.valor} ${unidad}`}>
            <span className="truncate text-[14px] text-tinta">{d.etiqueta}</span>
            <span className="flex items-center gap-2">
              <span className="h-5 rounded-r-[4px] bg-dato" style={{ width: `${(d.valor / max) * 82}%`, minWidth: 2 }} />
              <span className="cifras text-[13px] tabular-nums text-tinta-2">{d.valor}</span>
            </span>
          </li>
        ))}
      </ul>
      <Tabla datos={datos} columna={columna} unidad={unidad} />
    </figure>
  );
}

/** Línea de tendencia (visitas por semana) con lavado, punto final etiquetado y cruz que sigue al puntero. */
export function Linea({ datos, unidad, columna, alto = 160 }: { datos: Punto[]; unidad: string; columna: string; alto?: number }) {
  const [activo, setActivo] = useState<number | null>(null);
  const id = useId();
  const { tope, marcas } = escala(Math.max(...datos.map((d) => d.valor)));
  const n = datos.length;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - (v / tope) * 100;
  const camino = datos.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.valor)}`).join(" ");
  const ultimo = datos[n - 1];
  const elegir = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setActivo(Math.round(((e.clientX - r.left) / r.width) * (n - 1)));
  };
  return (
    <figure>
      <div className="flex gap-2">
        <div className="cifras relative w-7 shrink-0 text-right text-[11.5px] tabular-nums text-tinta-3" style={{ height: alto }} aria-hidden>
          {marcas.map((m) => (
            <span key={m} className="absolute right-0" style={{ bottom: `${(m / tope) * 100}%`, transform: "translateY(50%)" }}>
              {fmt(m)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1 pr-8">
          <div
            className="relative touch-none outline-none"
            style={{ height: alto }}
            onPointerMove={elegir}
            onPointerDown={elegir}
            onPointerLeave={() => setActivo(null)}
            tabIndex={0}
            role="img"
            aria-label={`Visitas por semana. ${datos.map((d) => `${d.etiqueta}: ${d.valor}`).join(", ")}`}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setActivo((a) => Math.min(n - 1, (a ?? -1) + 1));
              if (e.key === "ArrowLeft") setActivo((a) => Math.max(0, (a ?? n) - 1));
            }}
            onBlur={() => setActivo(null)}
          >
            {marcas.map((m) => (
              <span key={m} className="absolute inset-x-0 h-px bg-rejilla" style={{ bottom: `${(m / tope) * 100}%` }} aria-hidden />
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <defs>
                <linearGradient id={`${id}-l`} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="var(--c-dato)" stopOpacity="0.16" />
                  <stop offset="1" stopColor="var(--c-dato)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={`${camino} L100,100 L0,100 Z`} fill={`url(#${id}-l)`} />
              <path
                d={camino}
                fill="none"
                stroke="var(--c-dato)"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
            {activo !== null && <span className="absolute inset-y-0 w-px bg-linea-fuerte" style={{ left: `${x(activo)}%` }} aria-hidden />}
            {datos.map((d, i) =>
              i === n - 1 || i === activo ? (
                <span
                  key={d.etiqueta}
                  className="absolute h-[11px] w-[11px] -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-sup bg-dato"
                  style={{ left: `${x(i)}%`, bottom: `${100 - y(d.valor)}%` }}
                  aria-hidden
                >
                  {i === activo && (
                    <Globo valor={d.valor} unidad={unidad} etiqueta={d.etiqueta === "Esta" ? "Esta semana" : `Hace ${d.etiqueta.slice(1)} sem.`} />
                  )}
                </span>
              ) : null,
            )}
            {activo === null && ultimo && (
              <span
                className="cifras absolute translate-x-3 translate-y-1/2 text-[12px] font-semibold text-tinta"
                style={{ left: "100%", bottom: `${100 - y(ultimo.valor)}%` }}
                aria-hidden
              >
                {ultimo.valor}
              </span>
            )}
          </div>
          <div className="mt-2 flex justify-between text-[11.5px] text-tinta-3" aria-hidden>
            <span>Hace 7 semanas</span>
            <span>Esta semana</span>
          </div>
        </div>
      </div>
      <Tabla
        datos={datos.map((d) => ({ ...d, etiqueta: d.etiqueta === "Esta" ? "Esta semana" : `Hace ${d.etiqueta.slice(1)} semanas` }))}
        columna={columna}
        unidad={unidad}
      />
    </figure>
  );
}
