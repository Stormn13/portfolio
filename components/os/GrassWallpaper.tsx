"use client";

import { useEffect, useRef } from "react";

/**
 * Green-theme wallpaper: a strip of grass along the bottom of the screen that sways
 * in rolling gusts of wind, with a few fireflies drifting above it.
 * Blades are generated once per resize; each frame redraws them as one filled path per layer.
 */

type Blade = { x: number; h: number; w: number; lean: number; phase: number; stiff: number };
type Layer = { blades: Blade[]; fill: string; tip: string };
type Fly = { x: number; y: number; vx: number; vy: number; phase: number };

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAYERS = [
  // back → front: shorter/darker behind, taller/brighter in front
  { density: 3.2, minH: 0.35, maxH: 0.6, w: 3, fill: "#0b2412", tip: "#124a20" },
  { density: 3.6, minH: 0.45, maxH: 0.8, w: 4, fill: "#0f3519", tip: "#1d7a35" },
  { density: 4.5, minH: 0.5, maxH: 1, w: 5, fill: "#0a1f0e", tip: "#2fbf58" },
];

export function GrassWallpaper() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let time = 0;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let layers: Layer[] = [];
    let flies: Fly[] = [];

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const r = rng(42);
      const grassH = H * 0.75; // tallest blade height
      layers = LAYERS.map((l) => {
        const blades: Blade[] = [];
        const step = l.density;
        for (let x = -10; x < W + 10; x += step * (0.6 + r() * 0.8)) {
          blades.push({
            x,
            h: grassH * (l.minH + r() * (l.maxH - l.minH)),
            w: l.w * (0.7 + r() * 0.6),
            lean: (r() - 0.5) * 0.5,
            phase: r() * Math.PI * 2,
            stiff: 0.6 + r() * 0.8,
          });
        }
        return { blades, fill: l.fill, tip: l.tip };
      });
      flies = Array.from({ length: Math.round(W / 110) }, () => ({
        x: r() * W,
        y: H * (0.1 + r() * 0.6),
        vx: (r() - 0.5) * 14,
        vy: (r() - 0.5) * 6,
        phase: r() * Math.PI * 2,
      }));
    };

    // Wind: a slow travelling wave plus a gust envelope that rolls across the screen.
    const wind = (x: number, t: number) => {
      const wave = Math.sin(t * 1.1 - x * 0.006) * 0.5 + Math.sin(t * 2.3 - x * 0.015) * 0.18;
      const gustPos = ((t * 120) % (W + 800)) - 400;
      const gust = Math.exp(-(((x - gustPos) / 260) ** 2)) * 0.9;
      return wave + gust;
    };

    const paint = (dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Faint phosphor haze rising off the grass.
      const haze = ctx.createLinearGradient(0, 0, 0, H);
      haze.addColorStop(0, "rgba(51,255,102,0)");
      haze.addColorStop(1, "rgba(51,255,102,0.07)");
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, W, H);

      layers.forEach((l, li) => {
        const depth = 0.55 + li * 0.25;
        const grad = ctx.createLinearGradient(0, H, 0, H - H * 0.75);
        grad.addColorStop(0, l.fill);
        grad.addColorStop(1, l.tip);
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (const b of l.blades) {
          const k = b.lean + (wind(b.x, time) * depth) / b.stiff + Math.sin(time * 1.7 + b.phase) * 0.05;
          const bend = Math.max(-0.6, Math.min(0.6, k * 0.45)) * b.h;
          const tipX = b.x + bend;
          const tipY = H - b.h + Math.abs(bend) * 0.25; // bent blades droop a little
          const cx = b.x + bend * 0.25;
          const cy = H - b.h * 0.55;
          ctx.moveTo(b.x - b.w / 2, H);
          ctx.quadraticCurveTo(cx - b.w * 0.3, cy, tipX, tipY);
          ctx.quadraticCurveTo(cx + b.w * 0.3, cy, b.x + b.w / 2, H);
        }
        ctx.fill();
      });

      for (const f of flies) {
        f.x += (f.vx + Math.sin(time * 0.7 + f.phase) * 8) * dt;
        f.y += (f.vy + Math.cos(time * 0.9 + f.phase) * 5) * dt;
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;
        if (f.y < H * 0.05 || f.y > H * 0.75) f.vy = -f.vy;
        const glow = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.3 + f.phase * 3));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 7);
        g.addColorStop(0, `rgba(170,255,190,${glow})`);
        g.addColorStop(1, "rgba(51,255,102,0)");
        ctx.fillStyle = g;
        ctx.fillRect(f.x - 7, f.y - 7, 14, 14);
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return;
      const dt = Math.min(t - last, 100) / 1000;
      time += dt;
      last = t;
      paint(dt);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      paint(0);
      if (!reduce.matches && !document.hidden) raf = requestAnimationFrame((t) => ((last = t), frame(t)));
    };

    build();
    start();
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth === W && canvas.clientHeight === H) return;
      build();
      paint(0);
    });
    ro.observe(canvas);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="wallpaper wallpaper-bottom" aria-hidden="true" />;
}
