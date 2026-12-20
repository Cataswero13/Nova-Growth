"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { guardarConfiguracion } from "@/app/[negocio]/panel/acciones";
import { Interruptor } from "@/components/cliente/Perfil";
import { Ilustracion } from "@/components/marca/Ilustracion";
import { Logo, Monograma, IconoTaza } from "@/components/marca/Logo";
import { Boton } from "@/components/ui/Boton";
import { IcMas, IcX } from "@/components/ui/Iconos";
import { DIAS } from "@/lib/reglas";
import type { Categoria, ConfigNegocio, Ilustracion as TipoIlustracion, Producto, Tamano } from "@/lib/tipos";

const TAMANOS: { id: Tamano; texto: string }[] = [
  { id: "chico", texto: "Chico" },
  { id: "mediano", texto: "Mediano" },
  { id: "jumbo", texto: "Jumbo" },
];
const CATEGORIAS: { id: Categoria; texto: string }[] = [
  { id: "calientes", texto: "Calientes" },
  { id: "frios", texto: "Fríos" },
  { id: "panaderia", texto: "Panadería" },
];
const ILUSTRACIONES: TipoIlustracion[] = [
  "espresso",
  "americano",
  "latte",
  "capuchino",
  "mocha",
  "chai",
  "frio",
  "frappe",
  "matcha",
  "concha",
  "croissant",
  "galleta",
  "pan",
];
const ORDEN_DIAS = [1, 2, 3, 4, 5, 6, 0];

export const SECCIONES_CONFIG = [
  { id: "sellos", texto: "Sellos y premios" },
  { id: "sellos-dobles", texto: "Sellos dobles" },
  { id: "niveles", texto: "Niveles" },
  { id: "menu", texto: "Menú y precios" },
  { id: "horarios", texto: "Horarios" },
  { id: "marca", texto: "Marca" },
];

export function EditorConfig({ slug, inicial }: { slug: string; inicial: ConfigNegocio }) {
  const router = useRouter();
  const [c, setC] = useState(inicial);
  const [base, setBase] = useState(inicial);
  const [estado, setEstado] = useState<{ ok: boolean; texto: string } | null>(null);
  const [guardando, start] = useTransition();
  const sucio = JSON.stringify(c) !== JSON.stringify(base);

  /** Actualiza una copia profunda: cambiar(x => { x.sellos.porTarjeta = 12 }) */
  const cambiar = (f: (x: ConfigNegocio) => void) => {
    setEstado(null);
    setC((prev) => {
      const x = structuredClone(prev);
      f(x);
      return x;
    });
  };

  const guardar = () =>
    start(async () => {
      const r = await guardarConfiguracion(slug, c);
      if (r.ok) {
        setBase(c);
        setEstado({ ok: true, texto: "Cambios guardados. Ya se ven en la app." });
        router.refresh();
      } else setEstado({ ok: false, texto: r.error });
    });

  return (
    <div className="pb-28">
      <nav className="sin-scroll -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0" aria-label="Secciones de configuración">
        {SECCIONES_CONFIG.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-linea px-4 text-[14px] text-tinta-2 hover:text-tinta"
          >
            {s.texto}
          </a>
        ))}
      </nav>

      <div className="space-y-6">
        {/* ───────── Sellos y premios ───────── */}
        <Seccion id="sellos" titulo="Sellos y premios" sub="Las reglas de la tarjeta. El cambio aplica desde el siguiente sello.">
          <Fila titulo="Sellos para completar la tarjeta" ayuda="Número par: la tarjeta se dibuja en dos filas. Hoy son 10.">
            <Contador
              valor={c.sellos.porTarjeta}
              min={4}
              max={20}
              paso={2}
              alCambiar={(v) => cambiar((x) => void (x.sellos.porTarjeta = v))}
              etiqueta="Sellos por tarjeta"
            />
          </Fila>
          <Fila titulo="Tamaños que suman sello">
            <div className="flex flex-wrap gap-2">
              {TAMANOS.map((t) => {
                const activo = c.sellos.tamanosQueSuman.includes(t.id);
                return (
                  <Chip
                    key={t.id}
                    activo={activo}
                    onClick={() =>
                      cambiar(
                        (x) =>
                          void (x.sellos.tamanosQueSuman = activo ? x.sellos.tamanosQueSuman.filter((z) => z !== t.id) : [...x.sellos.tamanosQueSuman, t.id]),
                      )
                    }
                  >
                    {t.texto}
                  </Chip>
                );
              })}
            </div>
          </Fila>
          <Fila titulo="Un sello por día por persona" ayuda="Si lo apagas, las visitas extra del mismo día suman como bono.">
            <Interruptor etiqueta="Un sello por día" activo={c.sellos.unoPorDia} onCambio={(v) => cambiar((x) => void (x.sellos.unoPorDia = v))} />
          </Fila>
          <Fila titulo="Sello de bienvenida al registrarse">
            <Interruptor
              etiqueta="Sello de bienvenida"
              activo={c.sellos.selloDeBienvenida}
              onCambio={(v) => cambiar((x) => void (x.sellos.selloDeBienvenida = v))}
            />
          </Fila>
          <Fila titulo="Sello por invitar a un amigo" ayuda="Los dos reciben un sello cuando el amigo se registra.">
            <Interruptor etiqueta="Sello por invitar" activo={c.sellos.selloPorInvitar} onCambio={(v) => cambiar((x) => void (x.sellos.selloPorInvitar = v))} />
          </Fila>
          <div className="pt-2">
            <p className="text-[15px] font-medium text-tinta">Premios al completar la tarjeta</p>
            <p className="text-[13.5px] text-tinta-2">Se ganan todos los activos al llenar la tarjeta. Ocupan los espacios de regalo.</p>
            <div className="mt-3 space-y-3">
              {c.premios.map((p, i) => (
                <div key={p.id} className="grid gap-2 rounded-2xl border border-linea p-3 md:grid-cols-[1fr_1.6fr_auto] md:items-center">
                  <input
                    value={p.nombre}
                    onChange={(e) => cambiar((x) => void (x.premios[i].nombre = e.target.value))}
                    className="campo h-12"
                    aria-label={`Nombre del premio ${i + 1}`}
                    placeholder="Nombre del premio"
                    maxLength={40}
                  />
                  <input
                    value={p.descripcion}
                    onChange={(e) => cambiar((x) => void (x.premios[i].descripcion = e.target.value))}
                    className="campo h-12"
                    aria-label={`Descripción del premio ${i + 1}`}
                    placeholder="Qué incluye"
                    maxLength={120}
                  />
                  <div className="flex items-center justify-end gap-3">
                    <Interruptor etiqueta={`Premio ${p.nombre} activo`} activo={p.activo} onCambio={(v) => cambiar((x) => void (x.premios[i].activo = v))} />
                    {c.premios.length > 1 && (
                      <button
                        onClick={() => cambiar((x) => void x.premios.splice(i, 1))}
                        className="grid h-11 w-11 place-items-center rounded-full text-tinta-3 hover:text-error"
                        aria-label={`Quitar ${p.nombre}`}
                      >
                        <IcX className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {c.premios.length < 3 && (
                <button
                  onClick={() => cambiar((x) => void x.premios.push({ id: `premio-${Date.now().toString(36)}`, nombre: "", descripcion: "", activo: true }))}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[14.5px] text-acento hover:bg-acento-tenue"
                >
                  <IcMas className="h-5 w-5" /> Agregar premio
                </button>
              )}
            </div>
          </div>
          <Fila titulo="Regalo de cumpleaños" ayuda="Aparece solo en su tarjeta la semana de su cumpleaños.">
            <Interruptor etiqueta="Regalo de cumpleaños" activo={c.cumpleanos.activo} onCambio={(v) => cambiar((x) => void (x.cumpleanos.activo = v))} />
          </Fila>
        </Seccion>

        {/* ───────── Sellos dobles ───────── */}
        <Seccion id="sellos-dobles" titulo="Sellos dobles" sub="Llena los días flojos: ese día la visita vale dos sellos (para los niveles que lo incluyen).">
          <Fila titulo="Activar sellos dobles">
            <Interruptor etiqueta="Sellos dobles" activo={c.sellosDobles.activo} onCambio={(v) => cambiar((x) => void (x.sellosDobles.activo = v))} />
          </Fila>
          <div className={`flex flex-wrap gap-2 ${c.sellosDobles.activo ? "" : "pointer-events-none opacity-40"}`}>
            {ORDEN_DIAS.map((d) => {
              const activo = c.sellosDobles.dias.includes(d);
              return (
                <Chip
                  key={d}
                  activo={activo}
                  onClick={() => cambiar((x) => void (x.sellosDobles.dias = activo ? x.sellosDobles.dias.filter((z) => z !== d) : [...x.sellosDobles.dias, d]))}
                >
                  <span className="capitalize">{DIAS[d]}</span>
                </Chip>
              );
            })}
          </div>
          <p className="text-[13.5px] text-tinta-2">
            Reciben sellos dobles:{" "}
            {c.niveles
              .filter((n) => n.sellosDobles)
              .map((n) => n.nombre)
              .join(", ") || "ningún nivel (actívalo en Niveles)"}
            .
          </p>
        </Seccion>

        {/* ───────── Niveles ───────── */}
        <Seccion id="niveles" titulo="Niveles" sub="Suben según sus visitas de los últimos 12 meses.">
          <div className="grid gap-3 md:grid-cols-3">
            {c.niveles.map((n, i) => (
              <div key={n.id} className="space-y-3 rounded-2xl border border-linea p-4">
                <input
                  value={n.nombre}
                  onChange={(e) => cambiar((x) => void (x.niveles[i].nombre = e.target.value))}
                  className="campo h-12 font-medium"
                  aria-label={`Nombre del nivel ${i + 1}`}
                  maxLength={24}
                />
                <label className="flex items-center justify-between gap-3 text-[14px] text-tinta-2">
                  Desde (visitas)
                  {i === 0 ? (
                    <span className="text-tinta">0</span>
                  ) : (
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={n.visitasMinimas}
                      onChange={(e) => cambiar((x) => void (x.niveles[i].visitasMinimas = Math.max(1, Number(e.target.value) || 1)))}
                      className="campo h-11 w-24 text-right"
                    />
                  )}
                </label>
                <label className="block text-[14px] text-tinta-2">
                  Beneficios (uno por línea)
                  <textarea
                    value={n.beneficios.join("\n")}
                    onChange={(e) => cambiar((x) => void (x.niveles[i].beneficios = e.target.value.split("\n").slice(0, 6)))}
                    rows={4}
                    className="campo mt-1 resize-none text-[14px]"
                  />
                </label>
                <div className="flex items-center justify-between gap-3 text-[14px] text-tinta-2">
                  Sellos dobles
                  <Interruptor
                    etiqueta={`Sellos dobles para ${n.nombre}`}
                    activo={n.sellosDobles}
                    onCambio={(v) => cambiar((x) => void (x.niveles[i].sellosDobles = v))}
                  />
                </div>
              </div>
            ))}
          </div>
        </Seccion>

        {/* ───────── Menú ───────── */}
        <Seccion id="menu" titulo="Menú y precios" sub="Precios en pesos. Lo que apagues deja de verse en la app al instante.">
          {CATEGORIAS.map((cat) => (
            <div key={cat.id}>
              <p className="versalitas mb-2 text-tinta-2">{cat.texto}</p>
              <ul className="divide-y divide-linea rounded-2xl border border-linea">
                {c.menu.map((p, i) =>
                  p.categoria === cat.id ? (
                    <Producto key={p.id} p={p} alCambiar={(f) => cambiar((x) => f(x.menu[i]))} alQuitar={() => cambiar((x) => void x.menu.splice(i, 1))} />
                  ) : null,
                )}
              </ul>
              <button
                onClick={() =>
                  cambiar(
                    (x) =>
                      void x.menu.push({
                        id: `p-${Date.now().toString(36)}`,
                        nombre: "",
                        descripcion: "",
                        categoria: cat.id,
                        ilustracion: cat.id === "panaderia" ? "pan" : cat.id === "frios" ? "frio" : "latte",
                        precios: cat.id === "panaderia" ? { unico: 0 } : { chico: 0, mediano: 0, jumbo: 0 },
                        esCafe: cat.id !== "panaderia",
                        disponible: true,
                      }),
                  )
                }
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[14.5px] text-acento hover:bg-acento-tenue"
              >
                <IcMas className="h-5 w-5" /> Agregar a {cat.texto.toLowerCase()}
              </button>
            </div>
          ))}
        </Seccion>

        {/* ───────── Horarios ───────── */}
        <Seccion id="horarios" titulo="Horarios" sub="Fuera de horario no se pueden hacer pedidos desde la app.">
          <ul className="divide-y divide-linea rounded-2xl border border-linea">
            {ORDEN_DIAS.map((d) => {
              const i = c.horarios.findIndex((h) => h.dia === d);
              const h = c.horarios[i];
              if (!h) return null;
              return (
                <li key={d} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="w-24 capitalize text-tinta">{DIAS[d]}</span>
                  <div className={`flex items-center gap-2 ${h.cerrado ? "opacity-40" : ""}`}>
                    <input
                      type="time"
                      value={h.abre}
                      disabled={h.cerrado}
                      onChange={(e) => cambiar((x) => void (x.horarios[i].abre = e.target.value))}
                      className="campo h-11 w-36"
                      aria-label={`${DIAS[d]} abre`}
                    />
                    <span className="text-tinta-3">a</span>
                    <input
                      type="time"
                      value={h.cierra}
                      disabled={h.cerrado}
                      onChange={(e) => cambiar((x) => void (x.horarios[i].cierra = e.target.value))}
                      className="campo h-11 w-36"
                      aria-label={`${DIAS[d]} cierra`}
                    />
                  </div>
                  <label className="ml-auto flex items-center gap-3 text-[14px] text-tinta-2">
                    Abierto
                    <Interruptor etiqueta={`Abierto el ${DIAS[d]}`} activo={!h.cerrado} onCambio={(v) => cambiar((x) => void (x.horarios[i].cerrado = !v))} />
                  </label>
                </li>
              );
            })}
          </ul>
          <Fila titulo="Pedidos desde la app" ayuda="Apágalo en días de mucho trabajo; la tarjeta sigue funcionando.">
            <Interruptor etiqueta="Pedidos desde la app" activo={c.pedidos.activo} onCambio={(v) => cambiar((x) => void (x.pedidos.activo = v))} />
          </Fila>
        </Seccion>

        {/* ───────── Marca ───────── */}
        <Seccion id="marca" titulo="Marca" sub="Logo, colores y datos de contacto.">
          <div className="grid gap-3 md:grid-cols-2">
            <Campo etiqueta="Nombre del negocio" valor={c.nombre} alCambiar={(v) => cambiar((x) => void (x.nombre = v))} />
            <Campo etiqueta="Nombre del club" valor={c.nombreClub} alCambiar={(v) => cambiar((x) => void (x.nombreClub = v))} />
            <Campo etiqueta="WhatsApp del negocio" valor={c.whatsappNegocio} alCambiar={(v) => cambiar((x) => void (x.whatsappNegocio = v))} tipo="tel" />
            <Campo etiqueta="Ciudad" valor={c.ciudad} alCambiar={(v) => cambiar((x) => void (x.ciudad = v))} />
            <div className="md:col-span-2">
              <Campo etiqueta="Dirección" valor={c.direccion} alCambiar={(v) => cambiar((x) => void (x.direccion = v))} />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-[15px] font-medium text-tinta">Logo</p>
              <p className="text-[13.5px] text-tinta-2">PNG o SVG con fondo transparente, en claro. Si no subes uno, usamos el logotipo recreado.</p>
              <div className="mt-3 flex items-center gap-4">
                <div className="grid h-20 w-36 place-items-center rounded-2xl border border-linea bg-[#0e0d0c] p-3">
                  {c.marca.logoUrl ? (
                    <img src={c.marca.logoUrl} alt="Logo actual" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <Logo className="w-full text-[#f0e7d7]" />
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-linea-fuerte px-4 text-[14px] text-tinta hover:bg-acento-tenue">
                    Subir logo
                    <input
                      type="file"
                      accept="image/png,image/svg+xml,image/webp,image/jpeg"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await leerLogo(f);
                        if (url) cambiar((x) => void (x.marca.logoUrl = url));
                        else setEstado({ ok: false, texto: "Esa imagen pesa demasiado. Prueba con una de menos de 300 KB." });
                      }}
                    />
                  </label>
                  {c.marca.logoUrl && (
                    <button
                      onClick={() => cambiar((x) => void (x.marca.logoUrl = null))}
                      className="min-h-10 text-left text-[13.5px] text-tinta-2 hover:text-tinta"
                    >
                      Usar el logotipo recreado
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-6 text-[15px] font-medium text-tinta">Ícono dentro del sello</p>
              <div className="mt-2 flex gap-2">
                {(
                  [
                    ["monograma", "Monograma LC"],
                    ["taza", "Taza"],
                  ] as const
                ).map(([id, t]) => (
                  <button
                    key={id}
                    onClick={() => cambiar((x) => void (x.marca.iconoSello = id))}
                    aria-pressed={c.marca.iconoSello === id}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 text-[14px] ${c.marca.iconoSello === id ? "border-acento bg-acento-tenue text-tinta" : "border-linea text-tinta-2"}`}
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-full border border-acento text-acento">
                      {id === "monograma" ? <Monograma className="h-5 w-5" /> : <IconoTaza className="h-5 w-5" />}
                    </span>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[15px] font-medium text-tinta">Colores (modo oscuro)</p>
              <p className="text-[13.5px] text-tinta-2">Salen de tu tarjeta física. Cámbialos solo si cambia tu marca.</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {(
                  [
                    ["fondo", "Fondo"],
                    ["superficie", "Superficie"],
                    ["cobre", "Cobre (acento)"],
                    ["crema", "Crema (texto)"],
                  ] as const
                ).map(([k, t]) => (
                  <label key={k} className="flex items-center gap-3 rounded-2xl border border-linea p-2.5 text-[13.5px] text-tinta-2">
                    <input
                      type="color"
                      value={c.marca.colores[k]}
                      onChange={(e) => cambiar((x) => void (x.marca.colores[k] = e.target.value))}
                      className="h-10 w-10 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <span>
                      {t}
                      <span className="block font-mono text-[12px] text-tinta-3">{c.marca.colores[k]}</span>
                    </span>
                  </label>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-2xl p-4" style={{ background: c.marca.colores.fondo, color: c.marca.colores.crema }}>
                <span
                  className="grid h-10 w-10 place-items-center rounded-full border-2"
                  style={{ borderColor: c.marca.colores.cobre, color: c.marca.colores.cobre }}
                >
                  <Monograma className="h-5 w-5" />
                </span>
                <span className="text-[14px]">Vista previa</span>
                <span
                  className="ml-auto rounded-full px-4 py-2 text-[13px] font-medium"
                  style={{ background: c.marca.colores.cobre, color: c.marca.colores.fondo }}
                >
                  Botón
                </span>
              </div>
            </div>
          </div>
        </Seccion>
      </div>

      {/* Barra para guardar */}
      <AnimatePresence>
        {(sucio || estado) && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-2xl flex-wrap items-center gap-3 rounded-3xl border border-linea-fuerte bg-sup-2 p-3 pl-5 shadow-2xl lg:bottom-6 lg:left-64"
            role="status"
          >
            <p className={`flex-1 text-[14.5px] ${estado ? (estado.ok ? "text-exito" : "text-error") : "text-tinta"}`}>
              {estado?.texto ?? "Tienes cambios sin guardar"}
            </p>
            {sucio && (
              <>
                <Boton variante="fantasma" onClick={() => (setC(base), setEstado(null))}>
                  Descartar
                </Boton>
                <Boton onClick={guardar} disabled={guardando}>
                  {guardando ? "Guardando…" : "Guardar"}
                </Boton>
              </>
            )}
            {!sucio && estado && (
              <Boton variante="fantasma" onClick={() => setEstado(null)}>
                Cerrar
              </Boton>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Producto({ p, alCambiar, alQuitar }: { p: Producto; alCambiar: (f: (x: Producto) => void) => void; alQuitar: () => void }) {
  const [abierto, setAbierto] = useState(!p.nombre);
  const tamanos = (["chico", "mediano", "jumbo", "unico"] as const).filter((t) => p.precios[t] !== undefined);
  return (
    <li className="px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="h-11 w-11 shrink-0 text-acento">
          <Ilustracion tipo={p.ilustracion} className="h-full w-full" />
        </span>
        <button onClick={() => setAbierto((a) => !a)} className="min-w-0 flex-1 text-left" aria-expanded={abierto}>
          <span className={`block truncate text-[15.5px] ${p.disponible ? "text-tinta" : "text-tinta-3 line-through"}`}>{p.nombre || "Nuevo producto"}</span>
          <span className="block text-[13px] text-tinta-2">
            {tamanos.map((t) => `$${p.precios[t]}`).join(" · ")}
            {p.temporada && " · temporada"}
          </span>
        </button>
        <Interruptor etiqueta={`${p.nombre} disponible`} activo={p.disponible} onCambio={(v) => alCambiar((x) => void (x.disponible = v))} />
      </div>
      {abierto && (
        <div className="mt-3 grid gap-3 border-t border-linea pt-3 md:grid-cols-2">
          <input
            value={p.nombre}
            onChange={(e) => alCambiar((x) => void (x.nombre = e.target.value))}
            placeholder="Nombre"
            className="campo h-12"
            aria-label="Nombre"
            maxLength={40}
          />
          <input
            value={p.descripcion}
            onChange={(e) => alCambiar((x) => void (x.descripcion = e.target.value))}
            placeholder="Descripción corta"
            className="campo h-12"
            aria-label="Descripción"
            maxLength={120}
          />
          <div className="flex flex-wrap gap-2 md:col-span-2">
            {tamanos.map((t) => (
              <label key={t} className="flex items-center gap-2 text-[13.5px] capitalize text-tinta-2">
                {t === "unico" ? "Precio" : t}
                <span className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-tinta-3">$</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={p.precios[t]}
                    onChange={(e) => alCambiar((x) => void (x.precios[t] = Math.max(0, Number(e.target.value) || 0)))}
                    className="campo h-11 w-24 pl-7"
                  />
                </span>
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-[13.5px] text-tinta-2">
            Ilustración
            <select
              value={p.ilustracion}
              onChange={(e) => alCambiar((x) => void (x.ilustracion = e.target.value as TipoIlustracion))}
              className="campo h-11 w-auto capitalize"
            >
              {ILUSTRACIONES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center justify-between gap-3 md:justify-end">
            <label className="flex items-center gap-2 text-[13.5px] text-tinta-2">
              Temporada
              <Interruptor etiqueta="De temporada" activo={!!p.temporada} onCambio={(v) => alCambiar((x) => void (x.temporada = v))} />
            </label>
            <button onClick={alQuitar} className="min-h-11 rounded-full px-3 text-[13.5px] text-error hover:bg-error/10">
              Quitar del menú
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

async function leerLogo(f: File): Promise<string | null> {
  if (f.type === "image/svg+xml") {
    if (f.size > 280_000) return null;
    const texto = await f.text();
    if (/<script|on\w+=|javascript:/i.test(texto)) return null;
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(texto)))}`;
  }
  // Reduce a máx. 600 px de ancho y lo guarda como PNG.
  const img = await createImageBitmap(f);
  const escala = Math.min(1, 600 / img.width);
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(img.width * escala);
  lienzo.height = Math.round(img.height * escala);
  lienzo.getContext("2d")!.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  const url = lienzo.toDataURL("image/png");
  return url.length > 400_000 ? null : url;
}

function Seccion({ id, titulo, sub, children }: { id: string; titulo: string; sub: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-[26px] border border-linea bg-sup p-5 md:p-7">
      <h2 className="titulo text-[30px] leading-none text-tinta">{titulo}</h2>
      <p className="mt-1.5 text-[14px] text-tinta-2">{sub}</p>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

function Fila({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-[15px] text-tinta">{titulo}</p>
        {ayuda && <p className="text-[13.5px] text-tinta-2">{ayuda}</p>}
      </div>
      {children}
    </div>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={activo}
      className={`min-h-11 rounded-full border px-4 text-[14px] transition ${activo ? "border-acento bg-acento text-sobre-acento" : "border-linea text-tinta-2 hover:text-tinta"}`}
    >
      {children}
    </button>
  );
}

function Contador({
  valor,
  min,
  max,
  paso,
  alCambiar,
  etiqueta,
}: {
  valor: number;
  min: number;
  max: number;
  paso: number;
  alCambiar: (v: number) => void;
  etiqueta: string;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-linea p-1" role="group" aria-label={etiqueta}>
      <button
        onClick={() => alCambiar(Math.max(min, valor - paso))}
        disabled={valor <= min}
        className="grid h-11 w-11 place-items-center rounded-full text-[22px] text-tinta hover:bg-acento-tenue disabled:opacity-30"
        aria-label="Menos"
      >
        −
      </button>
      <span className="w-10 text-center text-[20px] font-semibold tabular-nums text-tinta" aria-live="polite">
        {valor}
      </span>
      <button
        onClick={() => alCambiar(Math.min(max, valor + paso))}
        disabled={valor >= max}
        className="grid h-11 w-11 place-items-center rounded-full text-[22px] text-tinta hover:bg-acento-tenue disabled:opacity-30"
        aria-label="Más"
      >
        +
      </button>
    </div>
  );
}

function Campo({ etiqueta, valor, alCambiar, tipo = "text" }: { etiqueta: string; valor: string; alCambiar: (v: string) => void; tipo?: string }) {
  return (
    <label className="block text-[13.5px] text-tinta-2">
      {etiqueta}
      <input type={tipo} value={valor} onChange={(e) => alCambiar(e.target.value)} className="campo mt-1 h-12 text-[15px]" maxLength={120} />
    </label>
  );
}
