/* Sitio de EJEMPLO ficticio: empresa / corporativo B2B. */
export default function CompanySite({ m = false }: { m?: boolean }) {
  const ink = "#0F2A43";
  const teal = "#14B8A6";
  const services = [
    ["Transporte nacional", "Rutas programadas y seguimiento en tiempo real."],
    ["Almacenaje", "Centros de distribución en puntos clave del país."],
    ["Última milla", "Entregas a tus clientes con evidencia digital."],
    ["Comercio exterior", "Gestión aduanal y carga internacional."],
  ];
  const steps = ["Cotiza en línea", "Asignamos tu ruta", "Rastreas tu envío", "Recibes evidencia"];
  return (
    <div className="bg-white text-[#0F2A43]">
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-6"}`}>
        <span className="flex items-center gap-2 font-display text-[22px] font-bold">
          <span className="h-6 w-6 rotate-45 rounded-md" style={{ background: teal }} />
          vértice
        </span>
        {!m && (
          <span className="flex gap-9 text-[15px] text-black/60">
            <span>Servicios</span>
            <span>Industrias</span>
            <span>Nosotros</span>
            <span>Vacantes</span>
          </span>
        )}
        <span className="rounded-lg px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: ink }}>
          Cotizar
        </span>
      </div>

      <div className={`relative overflow-hidden ${m ? "px-5 pb-12 pt-6" : "px-14 pb-20 pt-10"}`} style={{ background: `linear-gradient(135deg, ${ink} 0%, #123b5c 100%)` }}>
        <div className="absolute -right-20 -top-20 h-[420px] w-[420px] rounded-full opacity-30" style={{ background: `radial-gradient(circle, ${teal}, transparent 70%)` }} />
        <div className={m ? "relative" : "relative grid grid-cols-[1.15fr_0.85fr] items-center gap-12"}>
          <div className="text-white">
            <p className="text-[13px] font-semibold uppercase tracking-[0.25em]" style={{ color: teal }}>
              Logística para empresas
            </p>
            <div className={`mt-5 font-display font-bold leading-[1.02] tracking-tight ${m ? "text-[42px]" : "text-[70px]"}`}>
              Tu operación, en movimiento y bajo control.
            </div>
            <p className="mt-6 max-w-lg text-[17px] text-white/70">Soluciones de transporte y almacenaje para empresas que necesitan cumplir a tiempo, siempre.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="rounded-lg px-7 py-4 text-[15px] font-semibold text-[#0F2A43]" style={{ background: teal }}>
                Solicitar cotización
              </span>
              <span className="rounded-lg border border-white/30 px-7 py-4 text-[15px] font-semibold text-white">Hablar con ventas</span>
            </div>
          </div>
          <div className={`rounded-2xl bg-white p-7 shadow-2xl ${m ? "mt-10" : ""}`}>
            <p className="font-display text-[22px] font-bold">Cotiza en 2 minutos</p>
            {["Empresa", "Origen", "Destino", "Tipo de carga"].map((f) => (
              <div key={f} className="mt-3 rounded-lg border border-black/10 px-4 py-3 text-[14px] text-black/45">
                {f}
              </div>
            ))}
            <span className="mt-5 block rounded-lg py-3.5 text-center text-[15px] font-semibold text-white" style={{ background: ink }}>
              Recibir propuesta
            </span>
          </div>
        </div>
      </div>

      <div className={`border-b border-black/5 ${m ? "px-5 py-6" : "px-14 py-8"}`}>
        <p className="text-center text-[12px] font-semibold uppercase tracking-[0.2em] text-black/40">Empresas que confían en nosotros</p>
        <div className={`mt-5 grid gap-4 ${m ? "grid-cols-3" : "grid-cols-6"}`}>
          {Array.from({ length: m ? 6 : 6 }).map((_, i) => (
            <div key={i} className="mx-auto h-7 w-[80%] rounded bg-black/[0.07]" />
          ))}
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className={`font-display font-bold ${m ? "text-[28px]" : "text-[40px]"}`}>Servicios</div>
        <div className={`mt-6 grid gap-5 ${m ? "" : "grid-cols-4"}`}>
          {services.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-black/[0.07] p-6 shadow-[0_20px_40px_-30px_rgba(0,0,0,.35)]">
              <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${teal}22` }}>
                <div className="h-5 w-5 rounded-md" style={{ background: teal }} />
              </div>
              <p className="mt-5 text-[18px] font-semibold">{t}</p>
              <p className="mt-2 text-[14px] text-black/55">{d}</p>
            </div>
          ))}
        </div>
      </div>

      <div className={m ? "px-5 pb-12" : "px-14 pb-20"}>
        <div className="rounded-3xl p-8 text-white" style={{ background: ink }}>
          <div className={`font-display font-bold ${m ? "text-[26px]" : "text-[34px]"}`}>Así trabajamos</div>
          <div className={`mt-6 grid gap-4 ${m ? "" : "grid-cols-4"}`}>
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-4 rounded-xl bg-white/[0.06] p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold text-[#0F2A43]" style={{ background: teal }}>
                  {i + 1}
                </span>
                <span className="text-[15px]">{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="px-14 py-8 text-center text-[13px] text-black/40">Vértice Logística · Concepto de ejemplo</div>
    </div>
  );
}
