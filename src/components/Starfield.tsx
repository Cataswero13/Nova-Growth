"use client";

import { useEffect, useRef } from "react";

type Star = { tx: number; ty: number; x: number; y: number; vx: number; vy: number; z: number; r: number; ph: number };

/**
 * Constelación de partículas doradas.
 * - Explota desde el centro al cargar (efecto "nova").
 * - Reacciona al mouse y al giro del celular.
 * - Se detiene fuera de pantalla y con la pestaña oculta.
 * - Con prefers-reduced-motion o equipos lentos: dibuja un solo cuadro estático.
 */
export default function Starfield({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const lowEnd = (nav.hardwareConcurrency ?? 4) <= 2 || nav.connection?.saveData === true || (nav.deviceMemory ?? 4) < 2;
    const isStatic = reduced || lowEnd;

    let w = 0,
      h = 0,
      dpr = 1;
    let stars: Star[] = [];
    let raf = 0;
    let running = false;
    let ready = false;
    let visible = true;
    const BURST = 1700;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, Math.max(40, (w * h) / (w < 640 ? 13000 : 9000))));
      const cx = w * 0.5,
        cy = h * 0.38;
      stars = Array.from({ length: count }, () => {
        const tx = Math.random() * w;
        const ty = Math.random() * h;
        return {
          tx,
          ty,
          x: cx,
          y: cy,
          vx: (Math.random() - 0.5) * 0.12,
          vy: (Math.random() - 0.5) * 0.12,
          z: 0.35 + Math.random() * 0.65,
          r: 0.5 + Math.random() * 1.4,
          ph: Math.random() * Math.PI * 2,
        };
      });
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 4);

    const draw = (now: number) => {
      const t = isStatic ? 1 : Math.min(1, (now - start) / BURST);
      const k = ease(t);
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5,
        cy = h * 0.38;
      const linkDist = Math.min(130, w * 0.14);
      const link2 = linkDist * linkDist;

      // posiciones
      for (const s of stars) {
        if (!isStatic && t >= 1) {
          s.tx += s.vx;
          s.ty += s.vy;
          if (s.tx < -20) s.tx = w + 20;
          if (s.tx > w + 20) s.tx = -20;
          if (s.ty < -20) s.ty = h + 20;
          if (s.ty > h + 20) s.ty = -20;
        }
        const bx = cx + (s.tx - cx) * k;
        const by = cy + (s.ty - cy) * k;
        s.x = bx + pointer.x * 28 * s.z;
        s.y = by + pointer.y * 28 * s.z;
      }

      // líneas de constelación (agrupadas por nivel de opacidad: pocas llamadas a stroke)
      const BUCKETS = 5;
      const paths: Path2D[] = Array.from({ length: BUCKETS }, () => new Path2D());
      const used = new Array(BUCKETS).fill(false);
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x,
            dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < link2) {
            const bk = Math.min(BUCKETS - 1, Math.floor((1 - d2 / link2) * BUCKETS));
            paths[bk].moveTo(a.x, a.y);
            paths[bk].lineTo(b.x, b.y);
            used[bk] = true;
          }
        }
      }
      ctx.lineWidth = 0.6;
      for (let bk = 0; bk < BUCKETS; bk++) {
        if (!used[bk]) continue;
        ctx.strokeStyle = `rgba(212,175,55,${(((bk + 0.5) / BUCKETS) * 0.22 * k).toFixed(3)})`;
        ctx.stroke(paths[bk]);
      }

      // enlace al cursor
      if (pointer.active) {
        const r = 170 * 170;
        ctx.strokeStyle = "rgba(236,210,122,0.28)";
        const pp = new Path2D();
        for (const a of stars) {
          const dx = a.x - pointer.px,
            dy = a.y - pointer.py;
          if (dx * dx + dy * dy < r) {
            pp.moveTo(a.x, a.y);
            pp.lineTo(pointer.px, pointer.py);
          }
        }
        ctx.stroke(pp);
      }

      // estrellas (agrupadas por brillo)
      const LEVELS = 4;
      const gold: Path2D[] = Array.from({ length: LEVELS }, () => new Path2D());
      const white: Path2D[] = Array.from({ length: LEVELS }, () => new Path2D());
      const glow = new Path2D();
      for (const s of stars) {
        const tw = isStatic ? 0.8 : 0.55 + 0.45 * Math.sin(now * 0.0016 + s.ph);
        const alpha = (0.35 + 0.65 * s.z) * tw;
        const lv = Math.min(LEVELS - 1, Math.floor(alpha * LEVELS));
        const rad = s.r * s.z * 1.3;
        const target = s.z > 0.85 ? white[lv] : gold[lv];
        target.moveTo(s.x + rad, s.y);
        target.arc(s.x, s.y, rad, 0, Math.PI * 2);
        if (s.z > 0.92) {
          glow.moveTo(s.x + s.r * 5, s.y);
          glow.arc(s.x, s.y, s.r * 5, 0, Math.PI * 2);
        }
      }
      for (let lv = 0; lv < LEVELS; lv++) {
        const al = ((lv + 0.5) / LEVELS).toFixed(2);
        ctx.fillStyle = `rgba(212,175,55,${al})`;
        ctx.fill(gold[lv]);
        ctx.fillStyle = `rgba(255,240,200,${al})`;
        ctx.fill(white[lv]);
      }
      ctx.fillStyle = "rgba(212,175,55,0.08)";
      ctx.fill(glow);
    };

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let last = 0;
    const loop = (now: number) => {
      if (!coarse || now - last > 32) {
        last = now;
        draw(now);
      }
      if (running) raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (isStatic || !ready || running || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    build();
    let start = performance.now();
    let idleId = 0;
    if (isStatic) draw(start);
    else {
      // Arranca cuando el navegador está libre, para no competir con la carga inicial
      const begin = () => {
        start = performance.now();
        ready = true;
        play();
      };
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(begin, { timeout: 1500 });
      else idleId = window.setTimeout(begin, 400);
    }

    const onResize = () => {
      build();
      if (isStatic) draw(performance.now());
    };
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / rect.width - 0.5;
      pointer.ty = (e.clientY - rect.top) / rect.height - 0.5;
      pointer.px = e.clientX - rect.left;
      pointer.py = e.clientY - rect.top;
      pointer.active = e.pointerType === "mouse" && pointer.py >= 0 && pointer.py <= rect.height;
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      pointer.tx = Math.max(-0.5, Math.min(0.5, e.gamma / 60));
      pointer.ty = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
    };
    const onVis = () => (document.hidden ? pause() : play());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(canvas);

    window.addEventListener("resize", onResize, { passive: true });
    if (!isStatic) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("deviceorientation", onOrient, { passive: true });
    }
    document.addEventListener("visibilitychange", onVis);

    return () => {
      pause();
      const w = window as Window & { cancelIdleCallback?: (id: number) => void };
      w.cancelIdleCallback?.(idleId);
      clearTimeout(idleId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrient);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
