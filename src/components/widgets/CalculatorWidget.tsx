"use client";

import { useId, useState } from "react";
import { calculator } from "@/content";
import { openWhatsApp } from "@/lib/whatsapp";
import { track } from "@/lib/analytics";
import { WhatsApp } from "../ui/Icons";

const mxn = (n: number) => new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(Math.round(n));
const num = (n: number) => new Intl.NumberFormat("es-MX", { maximumFractionDigits: 1 }).format(n);

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
}) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-white/80">
          {label}
        </label>
        <input
          type="number"
          aria-label={`${label} (valor exacto)`}
          value={value}
          min={min}
          max={max * 10}
          step={step}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-28 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-right font-display text-lg font-semibold text-white outline-none focus:border-gold/60"
        />
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(value, max)}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={format(value)}
        className="range-gold mt-3 w-full"
        style={{ "--fill": `${Math.min(100, fill)}%` } as React.CSSProperties}
      />
    </div>
  );
}

export default function CalculatorWidget() {
  const d = calculator.defaults;
  const [leads, setLeads] = useState(d.leads);
  const [conv, setConv] = useState(d.conversion);
  const [ticket, setTicket] = useState(d.ticket);
  const [imp, setImp] = useState(d.improvement);

  const sales = leads * (conv / 100);
  const revenue = sales * ticket;
  const newConv = Math.min(100, conv * (1 + imp / 100));
  const newSales = leads * (newConv / 100);
  const newRevenue = newSales * ticket;
  const diff = newRevenue - revenue;

  const send = () => {
    const msg = [
      "Hola Nova Growth, usé su calculadora y quiero mejorar mis números. ¿Me ayudan?",
      `Mensajes o visitas al mes: ${num(leads)}`,
      `Conversión actual: ${num(conv)}% · Ticket promedio: ${mxn(ticket)}`,
      `Si mejoro mi conversión ${imp}%: ${mxn(diff)} más al mes (${mxn(diff * 12)} al año, estimado).`,
    ].join("\n");
    track("calculator_submit", { value: Math.round(diff), currency: "MXN" });
    openWhatsApp(msg, "calculadora");
  };

  return (
    <>
        <div data-reveal className="mx-auto mt-12 grid max-w-5xl overflow-hidden rounded-[2rem] border border-white/10 lg:grid-cols-2">
          <div className="grid gap-8 bg-white/[0.03] p-7 sm:p-10">
            <Slider label="Mensajes o visitas al mes" value={leads} min={10} max={5000} step={10} onChange={setLeads} format={(v) => `${v} al mes`} />
            <Slider label="% que hoy te compra" value={conv} min={0.5} max={50} step={0.5} onChange={setConv} format={(v) => `${v} por ciento`} />
            <Slider label="Ticket promedio (MXN)" value={ticket} min={50} max={20000} step={50} onChange={setTicket} format={(v) => mxn(v)} />
            <Slider label="Mejora en tu conversión (%)" value={imp} min={5} max={100} step={5} onChange={setImp} format={(v) => `${v} por ciento más`} />
          </div>

          <div className="relative flex flex-col justify-between gap-8 bg-gradient-to-br from-navy to-night p-7 sm:p-10">
            <div aria-live="polite">
              <p className="text-sm text-haze">Podrías ganar aproximadamente</p>
              <p className="mt-2 font-display text-5xl font-semibold tracking-tight text-gold-gradient sm:text-6xl">+{mxn(diff)}</p>
              <p className="mt-1 text-white/70">al mes · {mxn(diff * 12)} al año</p>

              <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-sm">
                <div>
                  <dt className="text-white/50">Hoy</dt>
                  <dd className="mt-1 font-display text-xl text-white">{mxn(revenue)}</dd>
                  <dd className="text-white/50">{num(sales)} ventas</dd>
                </div>
                <div>
                  <dt className="text-white/50">Con mejora</dt>
                  <dd className="mt-1 font-display text-xl text-gold-light">{mxn(newRevenue)}</dd>
                  <dd className="text-white/50">
                    {num(newSales)} ventas · {num(newConv)}%
                  </dd>
                </div>
              </dl>
            </div>
            <div>
              <button
                type="button"
                onClick={send}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-4 font-semibold text-night transition hover:bg-gold-light active:scale-[0.98]"
              >
                <WhatsApp className="h-5 w-5" /> {calculator.cta}
              </button>
              <p className="mt-4 text-xs leading-relaxed text-white/55">{calculator.disclaimer}</p>
            </div>
          </div>
        </div>
    </>
  );
}
