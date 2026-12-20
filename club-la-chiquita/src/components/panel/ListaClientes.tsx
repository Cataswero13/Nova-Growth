"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { IcBuscar, IcFlecha } from "@/components/ui/Iconos";

export interface FilaCliente {
  id: string;
  nombre: string;
  telefono: string;
  nivel: string;
  nivelId: string;
  visitas: number;
  enTarjeta: number;
  premios: number;
  ultima: string;
  diasSinVenir: number | null;
  cerca: boolean;
  cumple: boolean;
}

const FILTROS = [
  { id: "todos", texto: "Todos" },
  { id: "premio", texto: "Con premio" },
  { id: "cerca", texto: "Por subir de nivel" },
  { id: "inactivos", texto: "Sin venir 14+ días" },
  { id: "cumple", texto: "Cumpleañeros" },
] as const;

const sinAcentos = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export function ListaClientes({
  slug,
  filas,
  porTarjeta,
  niveles,
  filtroInicial,
}: {
  slug: string;
  filas: FilaCliente[];
  porTarjeta: number;
  niveles: { id: string; nombre: string }[];
  filtroInicial: string;
}) {
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState(FILTROS.some((f) => f.id === filtroInicial) ? filtroInicial : "todos");
  const [nivel, setNivel] = useState("");
  const [orden, setOrden] = useState<"visitas" | "nombre" | "ultima">("visitas");

  const lista = useMemo(() => {
    const t = sinAcentos(q.trim());
    const d = q.replace(/\D/g, "");
    return filas
      .filter((f) => !t || sinAcentos(f.nombre).includes(t) || (d.length >= 3 && f.telefono.replace(/\D/g, "").includes(d)))
      .filter((f) =>
        filtro === "premio"
          ? f.premios > 0
          : filtro === "cerca"
            ? f.cerca
            : filtro === "inactivos"
              ? (f.diasSinVenir ?? 999) >= 14
              : filtro === "cumple"
                ? f.cumple
                : true,
      )
      .filter((f) => !nivel || f.nivelId === nivel)
      .sort((a, b) =>
        orden === "nombre"
          ? a.nombre.localeCompare(b.nombre)
          : orden === "ultima"
            ? (a.diasSinVenir ?? 9999) - (b.diasSinVenir ?? 9999)
            : b.visitas - a.visitas,
      );
  }, [filas, q, filtro, nivel, orden]);

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <IcBuscar className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta-3" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre o WhatsApp"
            aria-label="Buscar cliente"
            className="campo pl-12"
          />
        </div>
        <div className="flex gap-2">
          <select value={nivel} onChange={(e) => setNivel(e.target.value)} className="campo w-auto" aria-label="Nivel">
            <option value="">Todos los niveles</option>
            {niveles.map((n) => (
              <option key={n.id} value={n.id}>
                {n.nombre}
              </option>
            ))}
          </select>
          <select value={orden} onChange={(e) => setOrden(e.target.value as typeof orden)} className="campo w-auto" aria-label="Ordenar">
            <option value="visitas">Más visitas</option>
            <option value="ultima">Visita más reciente</option>
            <option value="nombre">Nombre</option>
          </select>
        </div>
      </div>
      <div className="sin-scroll -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" role="radiogroup" aria-label="Filtro">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            role="radio"
            aria-checked={filtro === f.id}
            onClick={() => setFiltro(f.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-[14px] transition ${filtro === f.id ? "border-acento bg-acento text-sobre-acento" : "border-linea text-tinta-2 hover:text-tinta"}`}
          >
            {f.texto}
          </button>
        ))}
      </div>
      <p className="mt-4 text-[14px] text-tinta-2" aria-live="polite">
        {lista.length} {lista.length === 1 ? "cliente" : "clientes"}
      </p>

      {/* Tabla en laptop */}
      <div className="mt-3 hidden overflow-hidden rounded-[24px] border border-linea bg-sup md:block">
        <table className="w-full text-left text-[14.5px]">
          <thead className="border-b border-linea text-[12.5px] uppercase tracking-[0.12em] text-tinta-3">
            <tr>
              <th className="px-5 py-3 font-normal">Cliente</th>
              <th className="px-3 py-3 font-normal">Nivel</th>
              <th className="px-3 py-3 text-right font-normal">Visitas</th>
              <th className="px-3 py-3 font-normal">Sellos</th>
              <th className="px-3 py-3 font-normal">Última visita</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody className="divide-y divide-linea">
            {lista.map((f) => (
              <tr key={f.id} className="group relative hover:bg-acento-tenue">
                <td className="px-5 py-3">
                  <Link href={`/${slug}/panel/clientes/${f.id}`} className="font-medium text-tinta after:absolute after:inset-0">
                    {f.nombre}
                  </Link>
                  <span className="block text-[13px] text-tinta-3">{f.telefono}</span>
                </td>
                <td className="px-3 py-3 text-tinta-2">{f.nivel}</td>
                <td className="px-3 py-3 text-right tabular-nums text-tinta">{f.visitas}</td>
                <td className="px-3 py-3">
                  <Puntos n={f.enTarjeta} total={porTarjeta} />
                  {f.premios > 0 && (
                    <span className="ml-2 rounded-full border border-linea-fuerte px-2 py-0.5 text-[12px] text-acento">
                      {f.premios} premio{f.premios > 1 ? "s" : ""}
                    </span>
                  )}
                </td>
                <td className={`px-3 py-3 ${(f.diasSinVenir ?? 999) >= 14 ? "text-alerta" : "text-tinta-2"}`}>{f.ultima}</td>
                <td className="pr-4 text-tinta-3 group-hover:text-tinta">
                  <IcFlecha className="h-4 w-4" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tarjetas en celular */}
      <ul className="mt-3 space-y-2 md:hidden">
        {lista.map((f) => (
          <li key={f.id}>
            <Link href={`/${slug}/panel/clientes/${f.id}`} className="flex items-center gap-3 rounded-2xl border border-linea bg-sup px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[16px] font-medium text-tinta">{f.nombre}</p>
                <p className="text-[13px] text-tinta-2">
                  {f.nivel} · {f.visitas} visitas · <span className={(f.diasSinVenir ?? 999) >= 14 ? "text-alerta" : ""}>{f.ultima}</span>
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Puntos n={f.enTarjeta} total={porTarjeta} />
                  {f.premios > 0 && (
                    <span className="text-[12px] text-acento">
                      {f.premios} premio{f.premios > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
              <IcFlecha className="h-4 w-4 text-tinta-3" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Puntos({ n, total }: { n: number; total: number }) {
  return (
    <span className="inline-flex items-center gap-[3px] align-middle" role="img" aria-label={`${n} de ${total} sellos`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-2 w-2 rounded-full ${i < n ? "bg-acento" : "border border-linea-fuerte"}`} />
      ))}
    </span>
  );
}
