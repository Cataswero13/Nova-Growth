/**
 * Recorrido por la recepción. La cámara avanza al deslizar: la página dibuja en un
 * lienzo la secuencia de imágenes de public/recorrido. Mientras llegan (o si el
 * visitante pidió menos movimiento o ahorro de datos) se usan solo las fotos fijas.
 */
import { porTramo, corrimiento } from './recorrido.json';

type Cuadro = { k: number; img: HTMLImageElement };

const suave = (u: number) => u * u * (3 - 2 * u);
const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function iniciarRecorrido() {
  const raiz = document.querySelector<HTMLElement>('[data-recorrido]');
  const marco = raiz?.querySelector<HTMLElement>('[data-marco]');
  const lienzo = raiz?.querySelector('canvas');
  const contexto = lienzo?.getContext('2d');
  if (!raiz || !marco || !lienzo || !contexto) return;
  const ctx: CanvasRenderingContext2D = contexto;

  const portada = marco.querySelector('img')!;
  const escenas = [...raiz.querySelectorAll<HTMLElement>('[data-escena]')];
  const textos = escenas.map((e) => e.querySelector<HTMLElement>('[data-texto]')!);
  const senal = raiz.querySelector<HTMLElement>('[data-senal]');
  const pestanas = [...raiz.querySelectorAll<HTMLAnchorElement>('[data-pestana]')];
  const vertical = matchMedia('(max-aspect-ratio: 1/1)');
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conexion = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const soloFijas = sinMovimiento || conexion?.saveData === true;
  const total = (escenas.length - 1) * porTramo;

  let cuadros: (HTMLImageElement | undefined)[] = [];
  let fijas: (HTMLImageElement | undefined)[] = [];
  let pasos: number[] = [];
  let version = 0;
  let inicios: number[] = [];
  let alto = 1;
  let meta = 0;
  let actual = -1;
  const raton = { x: 0, y: 0, mx: 0, my: 0 };
  let animando = 0;
  let antes = 0;

  // ---------- Carga ----------
  const traer = (src: string) =>
    new Promise<HTMLImageElement | undefined>((listo) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => listo(img);
      img.onerror = () => listo(undefined);
      img.src = src;
    });

  const direcciones = () => (raiz.dataset[vertical.matches ? 'fijasV' : 'fijasH'] ?? '').split(' ');

  async function traerFija(i: number) {
    const v = version;
    if (i < 1 || i >= escenas.length || fijas[i]) return;
    const img = await traer(direcciones()[i]!);
    if (v === version && img) {
      fijas[i] = img;
      pedir(true);
    }
  }

  /** Trae primero pocos cuadros repartidos y luego los intermedios. */
  async function traerCuadros(saltos: number[]) {
    const v = version;
    const carpeta = `${raiz!.dataset.base}${vertical.matches ? 'v' : 'h'}/`;
    const cola: number[] = [];
    for (const salto of saltos) {
      for (let k = 0; k <= total; k += salto) if (!cuadros[k] && !cola.includes(k)) cola.push(k);
    }
    const obrero = async () => {
      for (let k = cola.shift(); k !== undefined && v === version; k = cola.shift()) {
        if (cuadros[k]) continue;
        const img = await traer(`${carpeta}${String(k).padStart(3, '0')}.webp`);
        if (v === version && img) {
          cuadros[k] = img;
          pedir(true);
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, obrero));
  }

  // ---------- Dibujo ----------
  /** Foto fija de una parada; la primera es la imagen de portada que ya trae la página. */
  const foto = (i: number) => (i > 0 ? fijas[i] : portada.complete && portada.naturalWidth ? portada : undefined);

  function buscar(desde: number, direccion: 1 | -1): Cuadro | undefined {
    for (let k = desde; k >= 0 && k <= total; k += direccion) {
      const img = cuadros[k] ?? (k % porTramo === 0 ? foto(k / porTramo) : undefined);
      if (img) return { k, img };
    }
    return undefined;
  }

  const poner = (img: HTMLImageElement, corrido: number, opacidad: number) => {
    ctx.globalAlpha = opacidad;
    ctx.drawImage(img, corrido * lienzo.width, 0, lienzo.width, lienzo.height);
  };

  /** Cuánto se mueve la escena, en anchos de pantalla, entre dos momentos. */
  function avance(a: number, b: number) {
    let s = 0;
    for (let k = Math.floor(a); k < b; k++) s += (pasos[k] ?? 0) * (Math.min(b, k + 1) - Math.max(a, k));
    return s;
  }

  function pintar() {
    const x = entre(actual * porTramo, 0, total);
    const cerca = Math.round(actual);
    const fija = foto(cerca);
    const lejos = Math.abs(x - cerca * porTramo);
    if (fija && lejos < 0.02) return poner(fija, 0, 1);

    const a = buscar(Math.floor(x), -1);
    const b = buscar(Math.ceil(x), 1);
    if (a && b && a.k !== b.k) {
      const parte = (x - a.k) / (b.k - a.k);
      // Los dos cuadros se acomodan al mismo punto antes de mezclarse, para que no se vean dobles.
      const junto = b.k - a.k <= 8;
      const da = junto ? avance(a.k, x) : 0;
      const db = junto ? -avance(x, b.k) : 0;
      poner(b.img, db, 1);
      poner(a.img, da, 1);
      poner(b.img, db, parte);
    } else if (a || b) poner((a ?? b)!.img, 0, 1);

    // Al detenerse entra la foto fija, que tiene más detalle.
    if (fija && lejos < 1.5) {
      const lado = x > cerca * porTramo ? avance(cerca * porTramo, x) : -avance(x, cerca * porTramo);
      poner(fija, lado, 1 - lejos / 1.5);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Posición ----------
  function medir() {
    alto = innerHeight;
    inicios = escenas.map((e) => e.getBoundingClientRect().top + scrollY);
    const caja = marco!.getBoundingClientRect();
    const escala = Math.min(devicePixelRatio || 1, (vertical.matches ? 1080 : 1920) / marco!.offsetWidth);
    const w = Math.round(marco!.offsetWidth * escala);
    const h = Math.round(marco!.offsetHeight * escala);
    if (caja.width && (lienzo!.width !== w || lienzo!.height !== h)) {
      lienzo!.width = w;
      lienzo!.height = h;
      ctx.imageSmoothingQuality = 'high';
    }
    pedir(true);
  }

  /** 0 en la primera escena, 1 en la segunda… Se queda fijo mientras se lee cada texto. */
  function posicion() {
    for (let i = escenas.length - 1; i > 0; i--) {
      const u = 1 - (inicios[i]! - scrollY) / alto;
      if (u >= 1) return i;
      if (u > 0) return i - 1 + u;
    }
    return 0;
  }

  let activa = -1;
  function textosEn(p: number) {
    if (!sinMovimiento) {
      textos.forEach((t, i) => {
        t.style.opacity = String(entre(1.2 - Math.abs(p - i) * 2.9, 0, 1));
      });
      if (senal) senal.style.opacity = String(entre(1 - p * 7, 0, 1));
    }
    const nueva = Math.round(p);
    if (nueva === activa) return;
    activa = nueva;
    pestanas.forEach((t) => {
      if (Number(t.dataset.pestana) === activa) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
    void traerFija(activa);
    void traerFija(activa + 1);
    void traerFija(activa - 1);
  }

  // ---------- Animación ----------
  let sucio = false;
  function pedir(redibujar = false) {
    sucio ||= redibujar;
    if (!animando) {
      antes = performance.now();
      animando = requestAnimationFrame(cuadro);
    }
  }

  function cuadro(ahora: number) {
    animando = 0;
    const dt = entre((ahora - antes) / 1000, 0.001, 0.05);
    antes = ahora;
    const p = posicion();
    textosEn(p);
    // El destino siempre es un cuadro completo: al detenerse, la imagen queda nítida.
    meta = sinMovimiento ? Math.round(p) : Math.round((Math.floor(p) + suave(p % 1)) * porTramo) / porTramo;
    const previo = actual;
    if (actual < 0) actual = meta;
    else actual += (meta - actual) * (1 - Math.exp(-dt * (sinMovimiento ? 7 : 10)));
    if (Math.abs(meta - actual) < 0.0004) actual = meta;
    const visible = scrollY < raiz!.offsetTop + raiz!.offsetHeight;
    if (visible && (sucio || actual !== previo)) pintar();
    if (visible) sucio = false;

    raton.x += (raton.mx - raton.x) * (1 - Math.exp(-dt * 5));
    raton.y += (raton.my - raton.y) * (1 - Math.exp(-dt * 5));
    const mueve = Math.abs(raton.mx - raton.x) + Math.abs(raton.my - raton.y) > 0.002;
    if (raton.x || raton.y) marco!.style.transform = `translate3d(${(-raton.x * 0.9).toFixed(3)}%, ${(-raton.y * 0.7).toFixed(3)}%, 0) scale(1.02)`;
    if (visible && (actual !== meta || mueve)) pedir();
  }

  function comenzar() {
    version++;
    cuadros = [];
    fijas = [];
    pasos = soloFijas ? [] : corrimiento[vertical.matches ? 'v' : 'h'];
    activa = -1;
    medir();
  }

  comenzar();
  addEventListener('scroll', () => pedir(), { passive: true });
  addEventListener('resize', medir);
  addEventListener('load', medir);
  portada.addEventListener('load', () => pedir(true));
  vertical.addEventListener('change', () => {
    comenzar();
    if (!soloFijas) void traerCuadros([16, 8, 4, 2, 1]);
  });
  if (!sinMovimiento && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener(
      'pointermove',
      (e) => {
        raton.mx = (e.clientX / innerWidth) * 2 - 1;
        raton.my = (e.clientY / innerHeight) * 2 - 1;
        if (scrollY < raiz.offsetTop + raiz.offsetHeight) pedir();
      },
      { passive: true },
    );
  }

  if (soloFijas) return;
  // Pocos cuadros al terminar de abrir la página; el resto, cuando el visitante empieza a moverse.
  const ligeros = () => void traerCuadros([16, 8]);
  const todos = () => {
    señales.forEach((s) => removeEventListener(s, todos));
    void traerCuadros([16, 8, 4, 2, 1]);
  };
  const señales = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown', 'wheel'];
  const alTerminar = () => setTimeout(ligeros, 300);
  if (document.readyState === 'complete') alTerminar();
  else addEventListener('load', alTerminar, { once: true });
  señales.forEach((s) => addEventListener(s, todos, { passive: true }));
}
