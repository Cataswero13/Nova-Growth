"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useTransition } from "react";
import { contarSegmento, mandarCampana } from "@/app/[negocio]/panel/acciones";
import { Logo } from "@/components/marca/Logo";
import { Boton } from "@/components/ui/Boton";
import { IcCheck } from "@/components/ui/Iconos";
import { PLANTILLAS_AVISO, rellenar } from "@/config/textos";
import type { Segmento } from "@/lib/tipos";

type TipoSeg = Segmento["tipo"];

export function EditorAvisos(p: {
  slug: string;
  negocio: string;
  niveles: { id: string; nombre: string }[];
  plantillaInicial: string | null;
  segmentoInicial: string | null;
  ejemplo: { nombre: string; faltan: number };
}) {
  const inicial = PLANTILLAS_AVISO.find((x) => x.id === p.plantillaInicial) ?? PLANTILLAS_AVISO[0];
  const [plantilla, setPlantilla] = useState(inicial.id);
  const [titulo, setTitulo] = useState(inicial.titulo);
  const [cuerpo, setCuerpo] = useState(inicial.cuerpo);
  const segInicial = (
    ["todos", "inactivos", "nivel", "cumpleaneros"].includes(p.segmentoInicial ?? "") ? p.segmentoInicial : inicial.segmentoSugerido
  ) as TipoSeg;
  const [tipo, setTipo] = useState<TipoSeg>(segInicial);
  const [dias, setDias] = useState(14);
  const [nivelId, setNivelId] = useState(p.niveles[0]?.id ?? "");
  const [cuenta, setCuenta] = useState<{ total: number; conAvisos: number; ejemplo: string | null } | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, start] = useTransition();

  const segmento: Segmento = tipo === "inactivos" ? { tipo, dias } : tipo === "nivel" ? { tipo, nivelId } : { tipo };
  const clave = JSON.stringify(segmento);

  useEffect(() => {
    let vivo = true;
    contarSegmento(p.slug, JSON.parse(clave) as Segmento).then(
      (r) => vivo && setCuenta(r),
      () => {},
    );
    return () => {
      vivo = false;
    };
  }, [clave, p.slug]);

  const elegir = (id: string) => {
    const t = PLANTILLAS_AVISO.find((x) => x.id === id);
    if (!t) return;
    setPlantilla(id);
    setTitulo(t.titulo);
    setCuerpo(t.cuerpo);
    if (t.segmentoSugerido !== "nivel") setTipo(t.segmentoSugerido);
    setConfirmar(false);
    setResultado(null);
  };

  const nombreEjemplo = (cuenta?.ejemplo ?? p.ejemplo.nombre).split(" ")[0];
  const vars = { nombre: nombreEjemplo, faltan: p.ejemplo.faltan, negocio: p.negocio };

  const enviar = () =>
    start(async () => {
      const r = await mandarCampana(p.slug, { plantilla, titulo, cuerpo, segmento });
      setConfirmar(false);
      setResultado(
        r.ok ? { ok: true, texto: `Aviso enviado a ${r.destinatarios} ${r.destinatarios === 1 ? "cliente" : "clientes"}.` } : { ok: false, texto: r.error },
      );
    });

  const SEGMENTOS: { id: TipoSeg; texto: string }[] = [
    { id: "todos", texto: "Todos" },
    { id: "inactivos", texto: "No han venido" },
    { id: "nivel", texto: "Por nivel" },
    { id: "cumpleaneros", texto: "Cumpleañeros" },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-8">
        <section>
          <h2 className="text-[17px] font-medium text-tinta">1. Elige una plantilla</h2>
          <div
            className="sin-scroll -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-3 md:px-0 xl:grid-cols-5"
            role="radiogroup"
            aria-label="Plantillas"
          >
            {PLANTILLAS_AVISO.map((t) => (
              <button
                key={t.id}
                role="radio"
                aria-checked={plantilla === t.id}
                onClick={() => elegir(t.id)}
                className={`min-h-24 w-44 shrink-0 rounded-2xl border p-4 text-left transition md:w-auto ${plantilla === t.id ? "border-acento bg-acento-tenue" : "border-linea bg-sup hover:border-linea-fuerte"}`}
              >
                <span className="block text-[15px] font-medium text-tinta">{t.nombre}</span>
                <span className="mt-1 block text-[13px] leading-snug text-tinta-2">{t.descripcion}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-[17px] font-medium text-tinta">2. ¿A quién se lo mandas?</h2>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Segmento">
            {SEGMENTOS.map((s) => (
              <button
                key={s.id}
                role="radio"
                aria-checked={tipo === s.id}
                onClick={() => setTipo(s.id)}
                className={`min-h-11 rounded-full border px-5 text-[14.5px] transition ${tipo === s.id ? "border-acento bg-acento text-sobre-acento" : "border-linea text-tinta-2 hover:text-tinta"}`}
              >
                {s.texto}
              </button>
            ))}
          </div>
          {tipo === "inactivos" && (
            <label className="mt-3 flex items-center gap-3 text-[15px] text-tinta-2">
              Sin venir hace
              <select value={dias} onChange={(e) => setDias(Number(e.target.value))} className="campo h-11 w-auto">
                {[7, 14, 21, 30, 60].map((d) => (
                  <option key={d} value={d}>
                    {d} días o más
                  </option>
                ))}
              </select>
            </label>
          )}
          {tipo === "nivel" && (
            <label className="mt-3 flex items-center gap-3 text-[15px] text-tinta-2">
              Nivel
              <select value={nivelId} onChange={(e) => setNivelId(e.target.value)} className="campo h-11 w-auto">
                {p.niveles.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.nombre}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="mt-3 text-[15px] text-tinta" aria-live="polite">
            {cuenta ? (
              <>
                <span className="font-semibold">{cuenta.conAvisos}</span> {cuenta.conAvisos === 1 ? "cliente lo recibirá" : "clientes lo recibirán"}
                {cuenta.total > cuenta.conAvisos && <span className="text-tinta-2"> · {cuenta.total - cuenta.conAvisos} pidieron no recibir avisos</span>}
              </>
            ) : (
              <span className="esqueleto inline-block h-5 w-48 rounded" />
            )}
          </p>
        </section>

        <section>
          <h2 className="text-[17px] font-medium text-tinta">3. Ajusta el mensaje</h2>
          <div className="mt-3 space-y-3">
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={80} aria-label="Título" className="campo text-[16px] font-medium" />
            <textarea
              value={cuerpo}
              onChange={(e) => setCuerpo(e.target.value)}
              maxLength={300}
              rows={3}
              aria-label="Mensaje"
              className="campo resize-none text-[15.5px]"
            />
            <p className="text-[13px] text-tinta-3">
              Se personaliza solo: <code className="text-tinta-2">{"{nombre}"}</code> pone su nombre y <code className="text-tinta-2">{"{faltan}"}</code> los
              sellos que le faltan.
            </p>
          </div>
        </section>

        <AnimatePresence mode="wait">
          {resultado ? (
            <motion.div
              key="r"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-3 rounded-2xl border p-4 ${resultado.ok ? "border-exito/40" : "border-error/40"}`}
              role="status"
            >
              {resultado.ok && <IcCheck className="text-exito" />}
              <p className="flex-1 text-[15.5px] text-tinta">{resultado.texto}</p>
              <button onClick={() => setResultado(null)} className="min-h-11 px-3 text-[14px] text-tinta-2">
                Mandar otro
              </button>
            </motion.div>
          ) : confirmar ? (
            <motion.div key="c" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-linea-fuerte bg-sup p-4">
              <p className="text-[16px] text-tinta">
                ¿Mandar este aviso a {cuenta?.conAvisos ?? 0} {cuenta?.conAvisos === 1 ? "cliente" : "clientes"}? Les llega a la app y por WhatsApp.
              </p>
              <div className="mt-3 flex gap-2">
                <Boton variante="secundario" onClick={() => setConfirmar(false)}>
                  No, espera
                </Boton>
                <Boton onClick={enviar} disabled={enviando}>
                  {enviando ? "Enviando…" : "Sí, mandar"}
                </Boton>
              </div>
            </motion.div>
          ) : (
            <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Boton tam="lg" onClick={() => setConfirmar(true)} disabled={!titulo.trim() || !cuerpo.trim() || !cuenta?.conAvisos}>
                Revisar y mandar
              </Boton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Vista previa: así lo ve el cliente */}
      <aside className="lg:sticky lg:top-8 lg:self-start" aria-label="Vista previa">
        <p className="versalitas mb-3 text-tinta-2">Así lo ve {nombreEjemplo}</p>
        <div className="mx-auto w-full max-w-[300px] rounded-[44px] border border-linea-fuerte bg-[#0b0a09] p-3 shadow-2xl">
          <div className="relative overflow-hidden rounded-[34px] bg-[radial-gradient(120%_80%_at_50%_0%,#3a2c22,#14100d_60%)] px-3 pb-10 pt-12">
            <div className="absolute left-1/2 top-3 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
            <p className="text-center text-[52px] font-light leading-none text-[#f0e7d7]">9:41</p>
            <p className="mt-1 text-center text-[13px] text-[#f0e7d7]/70">martes</p>
            <motion.div
              key={titulo + cuerpo}
              initial={{ opacity: 0.6, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-10 rounded-[22px] bg-[#f6f0e8]/90 p-3.5 text-[#1a1512] backdrop-blur"
            >
              <div className="flex items-center gap-2 text-[11.5px] text-[#5e5248]">
                <span className="grid h-5 w-5 place-items-center rounded-md bg-[#0e0d0c]">
                  <Logo className="w-4 text-[#f0e7d7]" />
                </span>
                <span className="uppercase tracking-wide">{p.negocio}</span>
                <span className="ml-auto">ahora</span>
              </div>
              <p className="mt-1.5 text-[14px] font-semibold leading-snug">{rellenar(titulo, vars) || "Título"}</p>
              <p className="mt-0.5 text-[13.5px] leading-snug">{rellenar(cuerpo, vars) || "Mensaje"}</p>
            </motion.div>
          </div>
        </div>
      </aside>
    </div>
  );
}
