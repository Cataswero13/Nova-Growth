"use client";
import { useState, useTransition } from "react";
import { guardarPerfil } from "@/app/[negocio]/acciones";
import { Boton } from "@/components/ui/Boton";
import { IcLuna, IcSol } from "@/components/ui/Iconos";
import { useMontado } from "@/components/ui/Hoja";
import { MESES } from "@/lib/reglas";

export function Perfil(p: { slug: string; nombre: string; telefono: string; cumple: string | null; aceptaAvisos: boolean }) {
  const [nombre, setNombre] = useState(p.nombre);
  const [mes, setMes] = useState(p.cumple?.slice(0, 2) ?? "");
  const [dia, setDia] = useState(p.cumple?.slice(3) ?? "");
  const [avisos, setAvisos] = useState(p.aceptaAvisos);
  const [estado, setEstado] = useState<string | null>(null);
  const [guardando, start] = useTransition();
  return (
    <div className="space-y-4 rounded-3xl border border-linea p-4">
      <label className="block">
        <span className="mb-1.5 block text-[14px] text-tinta-2">Nombre</span>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className="campo" maxLength={80} />
      </label>
      <div>
        <span className="mb-1.5 block text-[14px] text-tinta-2">WhatsApp</span>
        <p className="cifras flex h-14 items-center rounded-2xl border border-linea px-4 text-tinta-2">+52 {p.telefono}</p>
      </div>
      <div>
        <span className="mb-1.5 block text-[14px] text-tinta-2">Cumpleaños</span>
        <div className="grid grid-cols-[1fr_1.6fr] gap-3">
          <select value={dia} onChange={(e) => setDia(e.target.value)} className="campo" aria-label="Día">
            <option value="">Día</option>
            {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
              <option key={d} value={d}>
                {Number(d)}
              </option>
            ))}
          </select>
          <select value={mes} onChange={(e) => setMes(e.target.value)} className="campo capitalize" aria-label="Mes">
            <option value="">Mes</option>
            {MESES.map((m, i) => (
              <option key={m} value={String(i + 1).padStart(2, "0")}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-3">
        <span className="text-[15px] text-tinta">Recibir promociones por WhatsApp</span>
        <Interruptor activo={avisos} onCambio={setAvisos} etiqueta="Recibir promociones por WhatsApp" />
      </label>
      <SelectorTema />
      <Boton
        className="w-full"
        variante="secundario"
        disabled={guardando}
        onClick={() =>
          start(async () => {
            const r = await guardarPerfil(p.slug, { nombre, cumple: dia && mes ? `${mes}-${dia}` : null, aceptaAvisos: avisos });
            setEstado(r.ok ? "Guardado" : r.error);
          })
        }
      >
        {guardando ? "Guardando…" : "Guardar cambios"}
      </Boton>
      {estado && (
        <p role="status" className="text-center text-[14px] text-tinta-2">
          {estado}
        </p>
      )}
    </div>
  );
}

export function Interruptor({ activo, onCambio, etiqueta }: { activo: boolean; onCambio: (v: boolean) => void; etiqueta: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      onClick={() => onCambio(!activo)}
      className={`relative h-8 w-14 shrink-0 rounded-full border transition ${activo ? "border-acento bg-acento" : "border-linea-fuerte bg-sup-2"}`}
    >
      <span className={`absolute top-1 h-[22px] w-[22px] rounded-full shadow transition-all ${activo ? "left-7 bg-sobre-acento" : "left-1 bg-tinta-2"}`} />
    </button>
  );
}

function aplicarTema(t: "oscuro" | "claro") {
  const html = document.documentElement;
  if (t === "claro") html.setAttribute("data-tema", "claro");
  else html.removeAttribute("data-tema");
  localStorage.setItem("club-tema", t === "claro" ? "claro" : "");
}

/** Oscuro (la marca) o claro crema y cobre. Se guarda en este celular. */
export function SelectorTema({ compacto }: { compacto?: boolean } = {}) {
  const montado = useMontado();
  const [tema, setTema] = useState<"oscuro" | "claro" | null>(null);
  const actual = tema ?? (montado && document.documentElement.dataset.tema === "claro" ? "claro" : "oscuro");
  const cambiar = (t: "oscuro" | "claro") => {
    setTema(t);
    aplicarTema(t);
  };
  return (
    <div className={`flex min-h-12 items-center justify-between gap-3 ${compacto ? "flex-col items-stretch gap-2" : ""}`}>
      <span className={compacto ? "text-[13px] text-tinta-2" : "text-[15px] text-tinta"}>Apariencia</span>
      <div className="flex rounded-full border border-linea p-1">
        {(
          [
            ["oscuro", "Oscuro", IcLuna],
            ["claro", "Claro", IcSol],
          ] as const
        ).map(([id, t, I]) => (
          <button
            key={id}
            onClick={() => cambiar(id)}
            aria-pressed={actual === id}
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-full px-3.5 text-[14px] transition ${compacto ? "flex-1" : ""} ${actual === id ? "bg-acento text-sobre-acento" : "text-tinta-2"}`}
          >
            <I tam={16} /> {t}
          </button>
        ))}
      </div>
    </div>
  );
}
