"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition } from "react";
import { completarRegistro, confirmarAcceso, pedirCodigo } from "@/app/[negocio]/acciones";
import { Boton } from "@/components/ui/Boton";
import { IcAtras, IcWhatsApp } from "@/components/ui/Iconos";
import { MESES } from "@/lib/reglas";

type Modo = "unirme" | "entrar" | "completar";

export function FormularioAcceso({ slug, modo, invita }: { slug: string; modo: Modo; invita?: string | null }) {
  const router = useRouter();
  const [paso, setPaso] = useState<"datos" | "codigo">("datos");
  const [error, setError] = useState<string | null>(null);
  const [pendiente, start] = useTransition();
  const [telefono, setTelefono] = useState("");
  const [e164, setE164] = useState("");
  const [nombre, setNombre] = useState("");
  const [dia, setDia] = useState("");
  const [mes, setMes] = useState("");
  const [codigoInv, setCodigoInv] = useState(invita ?? "");
  const [verInvita, setVerInvita] = useState(Boolean(invita));
  const [acepta, setAcepta] = useState(false);
  const [codigoDemo, setCodigoDemo] = useState<string | null>(null);
  const cumple = dia && mes ? `${mes}-${dia}` : null;

  const enviarDatos = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    start(async () => {
      if (modo === "completar") {
        const r = await completarRegistro(slug, { nombre, cumple, invita: codigoInv || null, acepta });
        if (!r.ok) return setError(r.error);
        router.replace(r.destino);
        return;
      }
      const r = await pedirCodigo(slug, modo === "unirme" ? { telefono, nombre, cumple, invita: codigoInv || null, acepta } : { telefono });
      if (!r.ok) return setError(r.error);
      setE164(r.telefono);
      setCodigoDemo(r.codigoDemo);
      setPaso("codigo");
    });
  };

  const verificar = (codigo: string) => {
    setError(null);
    start(async () => {
      const r = await confirmarAcceso(slug, e164, { codigo });
      if (!r.ok) return setError(r.error);
      router.replace(r.destino);
    });
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {paso === "datos" ? (
        <motion.form
          key="datos"
          onSubmit={enviarDatos}
          className="space-y-5"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
        >
          {modo !== "entrar" && (
            <Campo etiqueta="¿Cómo te llamas?">
              {(id) => (
                <input
                  id={id}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  autoComplete="given-name"
                  placeholder="Tu nombre"
                  required
                  minLength={2}
                  maxLength={80}
                  className="campo"
                />
              )}
            </Campo>
          )}
          {modo !== "completar" && (
            <Campo etiqueta="Tu WhatsApp" ayuda="Ahí te llega un código para entrar. Sin contraseñas.">
              {(id) => (
                <div className="flex items-center rounded-2xl border border-linea-fuerte bg-sup transition focus-within:border-acento">
                  <span className="flex items-center gap-1.5 pl-4 pr-2 text-tinta-2">
                    <IcWhatsApp tam={18} /> +52
                  </span>
                  <input
                    id={id}
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value.replace(/[^\d\s]/g, ""))}
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="55 1234 5678"
                    required
                    className="h-14 w-full bg-transparent pr-4 text-lg tracking-wide text-tinta outline-none placeholder:text-tinta-3"
                  />
                </div>
              )}
            </Campo>
          )}
          {modo !== "entrar" && (
            <Campo etiqueta="Tu cumpleaños" ayuda="Para regalarte tu bebida favorita esa semana. Opcional.">
              {(id) => (
                <div className="grid grid-cols-[1fr_1.6fr] gap-3">
                  <select id={id} value={dia} onChange={(e) => setDia(e.target.value)} className="campo" aria-label="Día">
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
              )}
            </Campo>
          )}
          {modo !== "entrar" &&
            (verInvita ? (
              <Campo etiqueta="Código de quien te invitó" ayuda="Los dos ganan un sello.">
                {(id) => (
                  <input
                    id={id}
                    value={codigoInv}
                    onChange={(e) => setCodigoInv(e.target.value.toUpperCase())}
                    placeholder="SOFIA-7Q"
                    className="campo uppercase tracking-widest"
                    maxLength={20}
                  />
                )}
              </Campo>
            ) : (
              <button
                type="button"
                onClick={() => setVerInvita(true)}
                className="min-h-11 text-[15px] text-acento underline decoration-linea-fuerte underline-offset-4"
              >
                ¿Te invitó alguien? Escribe su código
              </button>
            ))}
          {modo !== "entrar" && (
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-linea p-4 text-[14px] leading-snug text-tinta-2">
              <input
                type="checkbox"
                checked={acepta}
                onChange={(e) => setAcepta(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--c-acento)]"
              />
              <span>
                Acepto el{" "}
                <Link href={`/${slug}/privacidad`} className="text-acento underline underline-offset-2" target="_blank">
                  aviso de privacidad
                </Link>{" "}
                y recibir avisos del club por WhatsApp. Puedes darte de baja cuando quieras.
              </span>
            </label>
          )}
          <Error mensaje={error} />
          <Boton type="submit" tam="lg" className="w-full" disabled={pendiente}>
            {pendiente
              ? "Un momento…"
              : modo === "entrar"
                ? "Mandarme mi código"
                : modo === "completar"
                  ? "Crear mi tarjeta"
                  : "Unirme y ganar mi primer sello"}
          </Boton>
        </motion.form>
      ) : (
        <motion.div key="codigo" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
          <button onClick={() => setPaso("datos")} className="-ml-2 mb-4 flex min-h-11 items-center gap-1 pr-3 text-tinta-2">
            <IcAtras tam={20} /> Cambiar número
          </button>
          <p className="text-[17px] text-tinta">
            Te mandamos un código de 6 dígitos a tu WhatsApp <span className="cifras whitespace-nowrap text-acento">{telefono}</span>.
          </p>
          {codigoDemo && (
            <p className="mt-3 rounded-2xl border border-dashed border-linea-fuerte px-4 py-3 text-[14px] text-tinta-2">
              Modo demo: el mensaje se imprime en la terminal. Tu código es <b className="cifras tracking-[0.2em] text-acento">{codigoDemo}</b>
            </p>
          )}
          <EntradaCodigo onCompleto={verificar} deshabilitado={pendiente} />
          <Error mensaje={error} />
          <p className="mt-6 text-sm text-tinta-3">También puedes tocar el enlace que viene en el mensaje.</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Campo({ etiqueta, ayuda, children }: { etiqueta: string; ayuda?: string; children: (id: string) => React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-medium text-tinta">
        {etiqueta}
      </label>
      {children(id)}
      {ayuda && <p className="mt-1.5 text-[13.5px] text-tinta-3">{ayuda}</p>}
    </div>
  );
}

function Error({ mensaje }: { mensaje: string | null }) {
  return (
    <AnimatePresence>
      {mensaje && (
        <motion.p
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-3 text-[15px] text-error"
        >
          {mensaje}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/** 6 casillas grandes; acepta pegar el código y autocompletar desde el mensaje (one-time-code). */
function EntradaCodigo({ onCompleto, deshabilitado }: { onCompleto: (c: string) => void; deshabilitado: boolean }) {
  const [valor, setValor] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="relative mt-6" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        value={valor}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 6);
          setValor(v);
          if (v.length === 6) onCompleto(v);
        }}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        disabled={deshabilitado}
        aria-label="Código de 6 dígitos"
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      <div className="grid grid-cols-6 gap-2" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className={`cifras grid h-16 place-items-center rounded-2xl border text-2xl font-medium transition ${
              i === valor.length ? "border-acento bg-acento-tenue" : valor[i] ? "border-linea-fuerte bg-sup text-tinta" : "border-linea bg-sup"
            }`}
          >
            {valor[i] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
