/** Contador que sube al entrar en pantalla (animado por ClientEffects). Sin JS muestra el valor final. */
export default function Counter({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  return (
    <span className="tabular-nums" data-count={to} data-prefix={prefix} data-suffix={suffix}>
      {prefix}
      {to}
      {suffix}
    </span>
  );
}
