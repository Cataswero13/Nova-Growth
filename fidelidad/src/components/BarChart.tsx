"use client";

import { useState } from "react";

export type Bar = { label: string; value: number; tooltip: string };

/**
 * Barras de una sola serie: sin leyenda (el título la nombra), barras delgadas
 * con punta redondeada, el máximo resaltado y descrito arriba, detalle al tocar o
 * pasar el cursor y una tabla equivalente para lectores de pantalla.
 */
export function BarChart({
  title,
  bars,
  height = 160,
  labelEvery = 1,
  unit = "visitas",
}: {
  title: string;
  bars: Bar[];
  height?: number;
  labelEvery?: number;
  unit?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => b.value));
  const peak = bars.findIndex((b) => b.value === max && max > 0);
  const shown = active ?? peak;

  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <p className="mb-2 h-5 text-sm text-muted" aria-live="polite">
        {shown >= 0 ? bars[shown].tooltip : `Sin ${unit} todavía`}
      </p>
      <div
        className="relative flex items-end gap-[2px] border-b border-line"
        style={{ height }}
        onPointerLeave={() => setActive(null)}
        aria-hidden
      >
        {[0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-line/70" style={{ bottom: `${f * 100}%` }} />
        ))}
        {bars.map((b, i) => {
          const pct = (b.value / max) * 100;
          const isActive = i === shown;
          return (
            <button
              type="button"
              tabIndex={-1}
              key={b.label}
              className="group relative flex h-full flex-1 items-end justify-center"
              onPointerEnter={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <span
                className="block w-full max-w-7 rounded-t-[4px] transition-colors"
                style={{
                  height: `${Math.max(pct, b.value > 0 ? 2 : 0)}%`,
                  background: isActive ? "var(--color-cafe-dark)" : "var(--color-cafe)",
                  opacity: active !== null && !isActive ? 0.55 : 1,
                }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-[2px]" aria-hidden>
        {bars.map((b, i) => (
          <span key={b.label} className="flex-1 text-center text-[11px] text-muted">
            {i % labelEvery === 0 ? b.label : ""}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {bars.map((b) => (
            <tr key={b.label}>
              <th scope="row">{b.label}</th>
              <td>{b.value} {unit}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
