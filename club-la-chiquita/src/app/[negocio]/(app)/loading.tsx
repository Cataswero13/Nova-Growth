// Esqueleto mientras carga: nunca una pantalla en blanco.
export default function Cargando() {
  return (
    <div className="pt-4" aria-busy="true" aria-label="Cargando">
      <div className="esqueleto h-4 w-28" />
      <div className="esqueleto mt-3 h-10 w-52" />
      <div className="esqueleto mt-6 aspect-[1.62] w-full rounded-[22px]" />
      <div className="esqueleto mx-auto mt-6 h-7 w-64" />
      <div className="mt-8 grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="esqueleto h-28 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}
