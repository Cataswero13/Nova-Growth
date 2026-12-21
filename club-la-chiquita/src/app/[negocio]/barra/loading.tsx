export default function Cargando() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24" aria-busy="true" aria-label="Cargando">
      <div className="esqueleto h-12 w-64" />
      <div className="esqueleto mt-6 h-40 rounded-[28px]" />
      <div className="esqueleto mt-4 h-16 rounded-3xl" />
    </div>
  );
}
