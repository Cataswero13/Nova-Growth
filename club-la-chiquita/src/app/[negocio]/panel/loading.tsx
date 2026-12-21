export default function Cargando() {
  return (
    <div aria-busy="true" aria-label="Cargando">
      <div className="esqueleto h-4 w-24" />
      <div className="esqueleto mt-3 h-12 w-80 max-w-full" />
      <div className="mt-8 grid gap-3 md:grid-cols-4">
        <div className="esqueleto h-72 rounded-[26px] md:col-span-2 md:row-span-2" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="esqueleto h-32 rounded-[26px]" />
        ))}
      </div>
    </div>
  );
}
