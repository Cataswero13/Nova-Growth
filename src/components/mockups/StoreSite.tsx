/* Sitio de EJEMPLO ficticio: tienda en línea. */
export default function StoreSite({ m = false }: { m?: boolean }) {
  const green = "#1F3D2B";
  const products = [
    ["Café de altura · Chiapas", "$289", "#7a4b2a", "#c58b5a"],
    ["Café de olla molido", "$249", "#5c3420", "#a5653b"],
    ["Prensa francesa 1 L", "$690", "#2d3a33", "#6f8578"],
    ["Taza de barro", "$180", "#9c5a3c", "#d79a76"],
    ["Kit barista", "$1,190", "#3a3226", "#8b7a5c"],
    ["Café en grano · Oaxaca", "$310", "#6b3e22", "#b67a4c"],
  ];
  return (
    <div className="bg-white text-[#1a1a1a]">
      <div className="py-2 text-center text-[13px] text-white" style={{ background: green }}>
        Envío gratis en compras mayores a $799 · Entregas a todo México
      </div>
      <div className={`flex items-center justify-between border-b border-black/5 ${m ? "px-5 py-4" : "px-14 py-5"}`}>
        <span className="font-display text-[22px] font-bold" style={{ color: green }}>
          raíz
        </span>
        {!m && (
          <span className="flex gap-8 text-[15px] text-black/60">
            <span>Café</span>
            <span>Accesorios</span>
            <span>Regalos</span>
            <span>Suscripción</span>
          </span>
        )}
        <span className="relative rounded-full border border-black/10 px-4 py-2 text-[14px]">
          Carrito
          <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: green }}>
            2
          </span>
        </span>
      </div>

      <div className={`${m ? "mx-5 mt-5 p-7" : "mx-14 mt-8 grid grid-cols-2 items-center p-14"} rounded-[28px] bg-[#EFE7DA]`}>
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-black/50">Nueva cosecha</p>
          <div className={`mt-3 font-display font-bold leading-[1] tracking-tight ${m ? "text-[40px]" : "text-[68px]"}`} style={{ color: green }}>
            Café mexicano, directo del productor
          </div>
          <span className="mt-7 inline-block rounded-full px-7 py-4 text-[15px] font-semibold text-white" style={{ background: green }}>
            Comprar ahora
          </span>
        </div>
        <div className={`relative ${m ? "mt-8 h-[200px]" : "h-[340px]"}`}>
          <div className="absolute bottom-0 left-1/2 h-[85%] w-[42%] -translate-x-1/2 rounded-[22px] shadow-2xl" style={{ background: "linear-gradient(160deg,#2e5a40,#1f3d2b)" }}>
            <div className="mx-auto mt-[30%] h-[28%] w-[70%] rounded-lg bg-[#EFE7DA]" />
          </div>
        </div>
      </div>

      <div className={m ? "px-5 py-10" : "px-14 py-16"}>
        <div className="flex items-end justify-between">
          <div className={`font-display font-bold ${m ? "text-[26px]" : "text-[38px]"}`}>Más vendidos</div>
          <span className="text-[14px] text-black/50">Ver todo →</span>
        </div>
        <div className={`mt-6 grid gap-5 ${m ? "grid-cols-2" : "grid-cols-3"}`}>
          {products.map(([n, p, a, b]) => (
            <div key={n}>
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#F4F1EC]">
                <div className="absolute bottom-[12%] left-1/2 h-[62%] w-[46%] -translate-x-1/2 rounded-[14px]" style={{ background: `linear-gradient(160deg, ${b}, ${a})` }} />
              </div>
              <p className="mt-3 text-[15px] font-medium leading-snug">{n}</p>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-[16px] font-bold">{p}</span>
                <span className="rounded-full px-3 py-1.5 text-[12px] font-semibold text-white" style={{ background: green }}>
                  Agregar
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-black/5 px-14 py-8 text-center text-[13px] text-black/40">raíz · Concepto de ejemplo</div>
    </div>
  );
}
