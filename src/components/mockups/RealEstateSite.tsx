/* Sitio de EJEMPLO ficticio: inmobiliaria / renta vacacional. */
export default function RealEstateSite({ m = false }: { m?: boolean }) {
  const sea = "#0E4C5A";
  const props = [
    ["Casa Marea", "4 recámaras · Vista al mar", "$4,800 / noche", ["#f2b66d", "#e0785a", "#2d7f8f"]],
    ["Loft Coral", "2 recámaras · Alberca", "$2,350 / noche", ["#f6cf91", "#e89a6b", "#3a8c94"]],
    ["Villa Palma", "6 recámaras · Jardín", "$7,900 / noche", ["#ffd59a", "#d9745b", "#1f6c7b"]],
  ] as const;
  const scene = (c: readonly string[]) => (
    <>
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 48%, ${c[2]} 49%, #0c3a45 100%)` }} />
      <div className="absolute left-[62%] top-[30%] h-[18%] w-[18%] rounded-full bg-[#fff2c9]/90 blur-[2px]" />
      <div className="absolute bottom-0 left-0 h-[34%] w-[55%] rounded-tr-[60px] bg-[#f5efe6]" />
      <div className="absolute bottom-[34%] left-[8%] h-[20%] w-[36%] bg-[#e9e1d4]" />
      <div className="absolute bottom-[38%] left-[12%] h-[10%] w-[10%] bg-[#7fb4bf]/80" />
      <div className="absolute bottom-[38%] left-[26%] h-[10%] w-[10%] bg-[#7fb4bf]/80" />
    </>
  );
  return (
    <div className="bg-white text-[#10232a]">
      <div className={`flex items-center justify-between ${m ? "px-5 py-4" : "px-14 py-6"}`}>
        <span className="font-display text-[22px] font-bold" style={{ color: sea }}>
          Bahía<span className="font-normal">Rentas</span>
        </span>
        {!m && (
          <span className="flex gap-8 text-[15px] text-black/60">
            <span>Propiedades</span>
            <span>Recorridos</span>
            <span>Propietarios</span>
            <span>Contacto</span>
          </span>
        )}
        <span className="rounded-full px-5 py-2.5 text-[14px] font-semibold text-white" style={{ background: sea }}>
          Reservar
        </span>
      </div>

      <div className={`relative overflow-hidden ${m ? "mx-5 h-[420px] rounded-[28px]" : "mx-14 h-[520px] rounded-[36px]"}`}>
        {scene(["#ffcf8a", "#e98a64", "#2a7d8c"])}
        <div className={`absolute ${m ? "inset-x-5 bottom-5" : "bottom-10 left-10 right-10"}`}>
          <div className={`font-display font-bold leading-[1] text-white drop-shadow ${m ? "text-[40px]" : "text-[72px]"}`}>Tu escape frente al mar</div>
          <div className={`mt-6 flex rounded-2xl bg-white p-2 shadow-2xl ${m ? "flex-col gap-2" : "max-w-[760px] items-center gap-2"}`}>
            {["Destino", "Llegada", "Huéspedes"].map((x) => (
              <span key={x} className="flex-1 rounded-xl px-4 py-3 text-[14px] text-black/50">
                {x}
              </span>
            ))}
            <span className="rounded-xl px-6 py-3.5 text-center text-[15px] font-semibold text-white" style={{ background: sea }}>
              Buscar
            </span>
          </div>
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className={`font-display font-bold ${m ? "text-[26px]" : "text-[38px]"}`}>Propiedades destacadas</div>
        <div className={`mt-6 grid gap-5 ${m ? "" : "grid-cols-3"}`}>
          {props.map(([n, d, p, c]) => (
            <div key={n} className="overflow-hidden rounded-3xl border border-black/5 shadow-[0_20px_40px_-25px_rgba(0,0,0,.3)]">
              <div className="relative h-[200px] overflow-hidden">{scene(c)}</div>
              <div className="p-5">
                <p className="text-[18px] font-semibold">{n}</p>
                <p className="text-[14px] text-black/55">{d}</p>
                <p className="mt-3 text-[16px] font-bold" style={{ color: sea }}>
                  {p}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={m ? "px-5 pb-12" : "px-14 pb-20"}>
        <div className={`relative overflow-hidden rounded-[28px] ${m ? "h-[240px]" : "h-[380px]"}`}>
          {scene(["#bfe3e8", "#8cc6cf", "#1f6c7b"])}
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="text-center text-white">
              <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-white/90 text-[28px]" style={{ color: sea }}>
                ▶
              </span>
              <p className="mt-4 font-display text-[22px] font-semibold">Recorrido narrado en video</p>
              <p className="text-[14px] text-white/80">Conoce Casa Marea antes de llegar</p>
            </div>
          </div>
        </div>
      </div>
      <div className="px-14 py-8 text-center text-[13px] text-black/40">Bahía Rentas · Concepto de ejemplo</div>
    </div>
  );
}
