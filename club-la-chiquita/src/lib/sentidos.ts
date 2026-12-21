// Vibración háptica y sonidos sintetizados con Web Audio (sin archivos).
// Respetan "reducir movimiento" (sin vibración) y fallan en silencio si el navegador no los permite.

export function vibrar(patron: number | number[]) {
  try {
    if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    // Solo después de que la persona tocó la pantalla (el navegador lo exige) y sin "reducir movimiento".
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) navigator.vibrate(patron);
  } catch {}
}

let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tono(frecuencia: number, inicio: number, duracion: number, volumen = 0.16, tipo: OscillatorType = "sine") {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + inicio;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(frecuencia, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  osc.connect(g).connect(a.destination);
  osc.start(t);
  osc.stop(t + duracion + 0.05);
}

/** Desbloquea el audio en iOS: llamar en el primer toque del usuario. */
export const prepararAudio = () => void audio();

export function sonar(tipo: "sello" | "pedido" | "error" | "premio") {
  if (tipo === "sello") {
    tono(880, 0, 0.35);
    tono(1318.5, 0.09, 0.5, 0.12);
  } else if (tipo === "premio") {
    [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => tono(f, i * 0.09, 0.6, 0.1));
  } else if (tipo === "pedido") {
    tono(1046.5, 0, 0.25, 0.18, "triangle");
    tono(1046.5, 0.32, 0.4, 0.18, "triangle");
  } else {
    tono(220, 0, 0.3, 0.14, "triangle");
  }
}
