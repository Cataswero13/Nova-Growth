"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState, useTransition } from "react";
import { abrirFicha, buscar, canjear, sumarSello, type FichaCliente } from "@/app/[negocio]/barra/acciones";
import { IconoRegalo } from "@/components/marca/Logo";
import { TarjetaSellos } from "@/components/tarjeta/TarjetaSellos";
import { Boton } from "@/components/ui/Boton";
import { IcAtras, IcBuscar, IcCamara, IcCheck, IcPastel, IcRayo, IcTaza } from "@/components/ui/Iconos";
import { prepararAudio, sonar, vibrar } from "@/lib/sentidos";
import type { Tamano } from "@/lib/tipos";
import { Escaner } from "./Escaner";

export interface ConfigBarra {
  porTarjeta: number;
  premios: string[];
  iconoSello: "monograma" | "taza";
  zonaHoraria: string;
  tamanos: { id: Tamano; nombre: string; suma: boolean }[];
}

type Exito = { cantidad: number; doble: boolean; premios: string[]; nombre: string; enTarjeta: number; porTarjeta: number };

const primer = (n: string) => n.split(" ")[0];

export function PanelSellos({ slug, config, avisar }: { slug: string; config: ConfigBarra; avisar: (t: string) => void }) {
  const [texto, setTexto] = useState("");
  const [camara, setCamara] = useState(false);
  const [ficha, setFicha] = useState<FichaCliente | null>(null);
  const [lista, setLista] = useState<{ id: string; nombre: string; telefono: string }[]>([]);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [tamano, setTamano] = useState<Tamano>(config.tamanos.find((t) => t.suma)?.id ?? "mediano");
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const [exito, setExito] = useState<Exito | null>(null);
  const [pendiente, start] = useTransition();
  const turno = useRef(0);
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  const campo = useRef<HTMLInputElement>(null);
  const reducir = useReducedMotion();

  const reiniciar = () => {
    setFicha(null);
    setLista([]);
    setMensaje(null);
    setTexto("");
    setExito(null);
    setConfirmar(null);
    setTamano(config.tamanos.find((t) => t.suma)?.id ?? "mediano");
    requestAnimationFrame(() => campo.current?.focus());
  };

  const consultar = (valor: string, desdeCamara = false) => {
    const t = ++turno.current;
    start(async () => {
      const r = await buscar(slug, valor);
      if (t !== turno.current) return;
      setMensaje(null);
      setLista([]);
      if (r.tipo === "ficha") {
        setFicha(r.ficha);
        setCamara(false);
        if (desdeCamara) {
          vibrar(18);
          sonar("pedido");
        }
      } else if (r.tipo === "lista") setLista(r.miembros);
      else if (r.tipo === "vencido") setMensaje("Ese código ya venció. Pide que abra otra vez «Mi código».");
      else if (r.tipo === "error") setMensaje(r.error);
      else setMensaje(desdeCamara ? "Ese código no es de un miembro del club." : "No encontramos a nadie con eso. Prueba con su WhatsApp.");
    });
  };

  const alEscribir = (v: string) => {
    setTexto(v);
    if (espera.current) clearTimeout(espera.current);
    if (v.trim().length >= 3) espera.current = setTimeout(() => consultar(v), 350);
    else {
      setLista([]);
      setMensaje(null);
    }
  };

  const abrir = (id: string) =>
    start(async () => {
      const f = await abrirFicha(slug, id);
      if (f) setFicha(f);
    });

  const sellar = () => {
    if (!ficha) return;
    prepararAudio();
    start(async () => {
      const r = await sumarSello(slug, ficha.id, tamano);
      if (r.ficha) setFicha(r.ficha);
      if (!r.ok) {
        vibrar([40, 40, 40]);
        sonar("error");
        setMensaje(r.motivo === "ya-hoy" ? null : r.motivo === "tamano" ? "Ese tamaño no suma sello." : "No encontramos a este cliente.");
        return;
      }
      const completo = r.premiosNuevos.length > 0;
      vibrar(completo ? [20, 60, 30, 60, 80] : [12, 40, 28]);
      sonar(completo ? "premio" : "sello");
      setExito({
        cantidad: r.cantidad,
        doble: r.doble,
        premios: r.premiosNuevos,
        nombre: primer(ficha.nombre),
        enTarjeta: r.ficha?.enTarjeta ?? 0,
        porTarjeta: r.ficha?.porTarjeta ?? config.porTarjeta,
      });
    });
  };

  const entregar = (premioId: string, nombre: string) =>
    start(async () => {
      if (!ficha) return;
      const r = await canjear(slug, premioId, ficha.id);
      setConfirmar(null);
      if (r.ficha) setFicha(r.ficha);
      if (r.ok) {
        sonar("premio");
        vibrar([20, 50, 30]);
        avisar(`Entregaste: ${nombre}`);
      } else avisar("Ese premio ya se había canjeado.");
    });

  // ───────────── Vista: éxito ─────────────
  if (exito)
    return (
      <motion.section
        key="exito"
        initial={reducir ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[70dvh] flex-col items-center justify-center text-center"
        role="status"
      >
        <motion.div
          initial={reducir ? false : { scale: 0.4, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 16 }}
          className="grid h-40 w-40 place-items-center rounded-full border-2 border-acento bg-acento-tenue text-acento"
        >
          {exito.premios.length ? <IconoRegalo className="h-20 w-20" /> : <IcCheck className="h-20 w-20" strokeWidth={1.6} />}
        </motion.div>
        <h2 className="titulo mt-8 text-[56px] leading-none text-tinta">
          {exito.premios.length ? "Tarjeta completa" : exito.cantidad > 1 ? "2 sellos sumados" : "Sello sumado"}
        </h2>
        <p className="mt-4 max-w-md text-[22px] text-tinta-2">
          {exito.premios.length ? (
            <>
              {exito.nombre} ganó <span className="text-acento">{exito.premios.join(" y ")}</span>. Puede canjearlo hoy o cuando quiera.
            </>
          ) : (
            <>
              {exito.nombre} lleva <span className="cifras text-tinta">{exito.enTarjeta}</span> de {exito.porTarjeta}.{exito.doble && " Hoy es día doble."}
            </>
          )}
        </p>
        <div className="mt-10 flex w-full max-w-md flex-col gap-3">
          <Boton tam="xl" onClick={reiniciar} autoFocus>
            Siguiente cliente
          </Boton>
          <Boton variante="secundario" tam="lg" onClick={() => setExito(null)}>
            Ver tarjeta de {exito.nombre}
          </Boton>
        </div>
      </motion.section>
    );

  // ───────────── Vista: ficha del cliente ─────────────
  if (ficha) {
    const elegido = config.tamanos.find((t) => t.id === tamano);
    const nombre = primer(ficha.nombre);
    return (
      <motion.section key={`ficha-${ficha.id}`} initial={reducir ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
        <button onClick={reiniciar} className="-ml-2 flex min-h-12 items-center gap-2 rounded-full px-3 text-[16px] text-tinta-2 hover:text-tinta">
          <IcAtras /> Otro cliente
        </button>

        <div className="mt-2 grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-start">
          <div>
            <p className="versalitas text-acento">Nivel {ficha.nivel}</p>
            <h2 className="titulo mt-1 text-[52px] leading-[0.95] text-tinta">{ficha.nombre}</h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-[15px]">
              <Dato titulo="Visitas" valor={String(ficha.visitas)} />
              <Dato titulo="En el club" valor={ficha.desde.replace("hace ", "")} />
              {ficha.bebidaFavorita && <Dato titulo="Suele pedir" valor={ficha.bebidaFavorita} ancho />}
            </dl>
            {ficha.cumpleEstaSemana && (
              <p className="mt-4 flex items-center gap-2 rounded-2xl border border-linea-fuerte bg-acento-tenue px-4 py-3 text-[16px] text-tinta">
                <IcPastel className="text-acento" /> Es su semana de cumpleaños. ¡Felicítalo!
              </p>
            )}
          </div>
          <TarjetaSellos
            nombre={ficha.nombre}
            nivel={ficha.nivel}
            porTarjeta={ficha.porTarjeta}
            enTarjeta={ficha.enTarjeta}
            tarjetasCompletas={ficha.tarjetasCompletas}
            sellos={ficha.sellos}
            premios={config.premios}
            iconoSello={config.iconoSello}
            zonaHoraria={config.zonaHoraria}
            estatica
          />
        </div>

        {ficha.premios.length > 0 && (
          <div className="mt-8">
            <h3 className="versalitas text-tinta-2">Premios para entregar</h3>
            <ul className="mt-3 space-y-3">
              {ficha.premios.map((p) => (
                <li key={p.id} className="rounded-3xl border border-linea-fuerte bg-sup p-4">
                  <div className="flex items-center gap-4">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-acento-tenue text-acento">
                      <IconoRegalo className="h-7 w-7" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[20px] font-medium text-tinta">{p.nombre}</p>
                      <p className="text-[14.5px] text-tinta-2">{p.descripcion}</p>
                    </div>
                    {confirmar !== p.id && (
                      <Boton tam="lg" onClick={() => setConfirmar(p.id)} disabled={pendiente}>
                        Canjear
                      </Boton>
                    )}
                  </div>
                  <AnimatePresence>
                    {confirmar === p.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-linea pt-4">
                          <p className="flex-1 text-[17px] text-tinta">
                            ¿Entregas {p.nombre.toLowerCase()} a {nombre}?
                          </p>
                          <Boton variante="secundario" tam="lg" onClick={() => setConfirmar(null)}>
                            No
                          </Boton>
                          <Boton tam="lg" onClick={() => entregar(p.id, p.nombre)} disabled={pendiente}>
                            Sí, entregar
                          </Boton>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 rounded-[28px] border border-linea bg-sup p-5 md:p-6">
          {ficha.yaSelloHoy ? (
            <div className="flex items-start gap-4" role="status">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-alerta/50 text-alerta">
                <IcCheck />
              </span>
              <div>
                <p className="text-[22px] font-medium text-tinta">{nombre} ya recibió su sello de hoy</p>
                <p className="mt-1 text-[16px] text-tinta-2">La regla es un sello por día por persona. Mañana suma el siguiente. Puedes atenderlo normal.</p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[18px] text-tinta">¿De qué tamaño es su café?</p>
              <div className="mt-3 grid grid-cols-3 gap-3" role="radiogroup" aria-label="Tamaño">
                {config.tamanos.map((t) => (
                  <button
                    key={t.id}
                    role="radio"
                    aria-checked={tamano === t.id}
                    onClick={() => setTamano(t.id)}
                    className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-3xl border-2 transition active:scale-[0.97] ${
                      tamano === t.id ? "border-acento bg-acento-tenue text-tinta" : "border-linea text-tinta-2 hover:border-linea-fuerte"
                    }`}
                  >
                    <span className="flex h-8 items-end">
                      <IcTaza className={t.id === "chico" ? "h-6 w-6" : t.id === "mediano" ? "h-7 w-7" : "h-8 w-8"} />
                    </span>
                    <span className="text-[19px] font-medium">{t.nombre}</span>
                    <span className={`text-[13px] ${t.suma ? "text-acento" : "text-tinta-3"}`}>{t.suma ? "Suma sello" : "No suma"}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={sellar}
                disabled={pendiente || !elegido?.suma}
                className="mt-5 flex min-h-24 w-full items-center justify-center gap-3 rounded-[28px] bg-acento text-[28px] font-medium text-sobre-acento shadow-[0_18px_40px_-18px_var(--c-acento)] transition active:scale-[0.98] disabled:opacity-40"
              >
                {!elegido?.suma ? (
                  "El chico no suma sello"
                ) : ficha.dobleHoy ? (
                  <>
                    <IcRayo className="h-7 w-7" /> Sumar 2 sellos · día doble
                  </>
                ) : (
                  "Sumar sello"
                )}
              </button>
              {mensaje && <p className="mt-3 text-center text-[16px] text-error">{mensaje}</p>}
            </>
          )}
        </div>
      </motion.section>
    );
  }

  // ───────────── Vista: buscar o escanear ─────────────
  return (
    <section className="mx-auto max-w-2xl">
      <h2 className="titulo text-[44px] leading-none text-tinta">¿Quién sigue?</h2>
      <p className="mt-2 text-[17px] text-tinta-2">Escanea su código o búscalo por nombre o WhatsApp.</p>

      <div className="mt-6">
        {camara ? (
          <Escaner alLeer={(t) => consultar(t, true)} alCerrar={() => setCamara(false)} />
        ) : (
          <button
            onClick={() => {
              prepararAudio();
              setMensaje(null);
              setCamara(true);
            }}
            className="group flex min-h-40 w-full flex-col items-center justify-center gap-3 rounded-[28px] border border-linea-fuerte bg-sup text-tinta transition hover:bg-acento-tenue active:scale-[0.99]"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-acento text-sobre-acento">
              <IcCamara className="h-8 w-8" />
            </span>
            <span className="text-[24px] font-medium">Escanear código</span>
          </button>
        )}
      </div>

      <form
        className="relative mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (texto.trim()) consultar(texto);
        }}
      >
        <IcBuscar className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-tinta-3" />
        <input
          ref={campo}
          value={texto}
          onChange={(e) => alEscribir(e.target.value)}
          placeholder="Nombre, WhatsApp o código"
          aria-label="Buscar cliente"
          autoComplete="off"
          enterKeyHint="search"
          className="campo h-16 w-full rounded-3xl pl-14 text-[20px]"
        />
        {pendiente && (
          <span className="absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin rounded-full border-2 border-acento border-t-transparent" />
        )}
      </form>

      {mensaje && (
        <p className="mt-4 rounded-2xl border border-linea bg-sup px-5 py-4 text-[17px] text-tinta" role="status">
          {mensaje}
        </p>
      )}

      {lista.length > 0 && (
        <ul className="mt-4 divide-y divide-linea overflow-hidden rounded-3xl border border-linea bg-sup">
          {lista.map((m) => (
            <li key={m.id}>
              <button onClick={() => abrir(m.id)} className="flex min-h-16 w-full items-center justify-between gap-4 px-5 text-left hover:bg-acento-tenue">
                <span className="text-[19px] text-tinta">{m.nombre}</span>
                <span className="cifras text-[15px] text-tinta-3">{m.telefono}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Dato({ titulo, valor, ancho }: { titulo: string; valor: string; ancho?: boolean }) {
  return (
    <div className={`rounded-2xl border border-linea px-4 py-3 ${ancho ? "col-span-2" : ""}`}>
      <dt className="text-[12.5px] uppercase tracking-[0.14em] text-tinta-3">{titulo}</dt>
      <dd className="mt-0.5 text-[18px] text-tinta">{valor}</dd>
    </div>
  );
}
