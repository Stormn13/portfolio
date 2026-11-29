"use client";

import { useEffect, useRef } from "react";

/**
 * Green-theme wallpaper: a night meadow seen through tall grass.
 * Background: horizon glow, two rows of rolling hills, a lone tree (pre-rendered once).
 * Foreground: close-up blades, tall at the screen edges and low in the middle so they
 * frame the hills. One wind function bends the blades and rolls faint bright bands
 * across the hills, so a gust visibly sweeps through the whole scene.
 */

type Blade = { x: number; h: number; w: number; lean: number; phase: number; stiff: number };
type Layer = { blades: Blade[]; fill: string; tip: string; depth: number };
type Fly = { x: number; y: number; vx: number; vy: number; phase: number };

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Foreground rows, back → front. Near-black bodies with bright tips; depth scales the sway.
const ROWS = [
  { density: 3.4, scale: 0.85, w: 3.5, fill: "#051108", tip: "#1d7a35", depth: 0.7 },
  { density: 4.2, scale: 1, w: 5, fill: "#020803", tip: "#2fbf58", depth: 1 },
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
    let scenery: HTMLCanvasElement;
    let hills: Path2D[] = [];
    let layers: Layer[] = [];
    let flies: Fly[] = [];
    let near = (x: number) => x;
    let hs = 1; // horse scale

    const hillY = (x: number, base: number, amp: number, f1: number, f2: number) =>
      base - amp * (0.6 * Math.sin(x * f1 + 2.2) + 0.4 * Math.sin(x * f2 + 0.7));

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const r = rng(42);

      scenery = document.createElement("canvas");
      scenery.width = canvas.width;
      scenery.height = canvas.height;
      const g = scenery.getContext("2d")!;
      g.scale(dpr, dpr);

      const glow = g.createLinearGradient(0, 0, 0, H);
      glow.addColorStop(0, "rgba(51,255,102,0)");
      glow.addColorStop(0.5, "rgba(51,255,102,0.06)");
      glow.addColorStop(1, "rgba(51,255,102,0.14)");
      g.fillStyle = glow;
      g.fillRect(0, 0, W, H);

      const far = (x: number) => hillY(x, H * 0.42, H * 0.1, 0.0038, 0.0093);
      near = (x: number) => hillY(x, H * 0.62, H * 0.07, 0.0061, 0.015);
      hs = Math.max(0.6, Math.min(H / 250, 1.2)) * (W < 768 ? 0.75 : 1);
      hills = [far, near].map((fn) => {
        const p = new Path2D();
        p.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) p.lineTo(x, fn(x));
        p.lineTo(W, H);
        p.closePath();
        return p;
      });

      g.fillStyle = "#1b4727";
      g.fill(hills[0]);

      // Trees on the far ridge (trunk + clustered canopy): a main one with a smaller
      // companion, and a third further right.
      const base = Math.max(0.7, Math.min(H / 250, 1.2));
      g.fillStyle = "#06140a";
      for (const [at, size] of [
        [0.36, 1.3],
        [0.41, 0.8],
        [0.83, 1],
      ]) {
        const tx = W * at;
        const ty = far(tx) + 2;
        const ts = base * size;
        g.fillRect(tx - 2 * ts, ty - 30 * ts, 4 * ts, 30 * ts);
        for (const [dx, dy, rad] of [
          [0, -40, 15],
          [-13, -32, 11],
          [13, -33, 12],
          [-6, -50, 10],
          [8, -48, 10],
        ]) {
          g.beginPath();
          g.arc(tx + dx * ts, ty + dy * ts, rad * ts, 0, Math.PI * 2);
          g.fill();
        }
      }

      g.fillStyle = "#11311b";
      g.fill(hills[1]);

      // Grass height profile: tall at both edges, dipping to ~25% in the middle.
      const profile = (x: number) => {
        const d = Math.min(1, Math.abs(x / W - 0.5) * 2);
        return 0.25 + 0.45 * d * d;
      };
      layers = ROWS.map((row) => {
        const blades: Blade[] = [];
        for (let x = -10; x < W + 10; x += row.density * (0.6 + r() * 0.8)) {
          blades.push({
            x,
            h: H * profile(x) * row.scale * (0.65 + r() * 0.35),
            w: row.w * (0.7 + r() * 0.6),
            lean: (r() - 0.5) * 0.5,
            phase: r() * Math.PI * 2,
            stiff: 0.6 + r() * 0.8,
          });
        }
        return { blades, fill: row.fill, tip: row.tip, depth: row.depth };
      });

      flies = Array.from({ length: Math.round(W / 40) }, () => ({
        x: r() * W,
        y: H * (0.3 + r() * 0.55),
        vx: (r() - 0.5) * 10,
        vy: (r() - 0.5) * 4,
        phase: r() * Math.PI * 2,
      }));
    };

    const gustX = (t: number) => ((t * 120) % (W + 800)) - 400;

    // Horses: a small herd gallops along the near ridge every PERIOD seconds, like the trains.
    const FIRST = 4;
    const CROSS = 10;
    const PERIOD = CROSS + 18;
    const HERD = [
      { dx: 0, dy: 0, phase: 0 },
      { dx: -52, dy: 3, phase: 1.9 },
      { dx: -108, dy: -2, phase: 4.1 },
    ];
    const herdLen = () => 150 * hs;
    const leadAt = (p: number) => -20 + (p * (W + herdLen() + 20)) / CROSS;
    const herdAge = (t: number) => {
      if (t < FIRST) return null;
      const p = (t - FIRST) % PERIOD;
      return p <= CROSS ? p : null;
    };
    const frozenTime = () => FIRST + ((W + herdLen()) / 2 + 20) * CROSS / (W + herdLen() + 20);

    const drawHorse = (x: number, ground: number, phi: number) => {
      const u = (v: number) => v * hs;
      const y = ground - Math.abs(Math.sin(phi)) * u(2.5); // gallop bob
      ctx.fillStyle = "#030a05";
      ctx.strokeStyle = "#030a05";
      ctx.lineCap = "round";

      // Legs: two segments each; front knees fold back, hind hocks fold forward.
      const L = u(9.5);
      ctx.lineWidth = u(2.6);
      ctx.beginPath();
      for (const [hx, off, front] of [
        [-10, 0, false],
        [-8, 0.45, false],
        [10, 1.6, true],
        [12, 2.05, true],
      ] as const) {
        const a = 0.65 * Math.sin(phi + off);
        const bend = Math.max(0, Math.cos(phi + off)) * 1.1;
        const kx = x + u(hx) + Math.sin(a) * L;
        const ky = y - u(20) + Math.cos(a) * L;
        const b = front ? a - bend : a + bend * 0.7;
        ctx.moveTo(x + u(hx), y - u(20));
        ctx.lineTo(kx, ky);
        ctx.lineTo(kx + Math.sin(b) * L, ky + Math.cos(b) * L);
      }
      ctx.stroke();

      // Body, neck, head, ears.
      ctx.beginPath();
      ctx.ellipse(x, y - u(24), u(15), u(7), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + u(8), y - u(28));
      ctx.lineTo(x + u(17), y - u(42));
      ctx.lineTo(x + u(22), y - u(39));
      ctx.lineTo(x + u(15), y - u(21));
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x + u(23), y - u(37), u(7), u(3.4), 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x + u(17), y - u(41));
      ctx.lineTo(x + u(18), y - u(46));
      ctx.lineTo(x + u(20), y - u(41));
      ctx.fill();

      // Tail streaming behind.
      ctx.lineWidth = u(3);
      ctx.beginPath();
      ctx.moveTo(x - u(14), y - u(27));
      ctx.quadraticCurveTo(x - u(24), y - u(30) + Math.sin(phi * 2) * u(2), x - u(29), y - u(20) + Math.sin(phi * 2 + 1) * u(3));
      ctx.stroke();
    };

    const drawHerd = () => {
      const p = herdAge(time);
      if (p === null) return;
      const lead = leadAt(p);
      for (const h of HERD) {
        const x = lead + h.dx * hs;
        drawHorse(x, near(x) + 3 * hs + h.dy * hs, x / (11 * hs) + h.phase);
      }
    };

    // Wind: slow travelling wave plus a gust rolling left → right.
    const wind = (x: number, t: number) => {
      const wave = Math.sin(t * 1.1 - x * 0.006) * 0.5 + Math.sin(t * 2.3 - x * 0.015) * 0.18;
      const gust = Math.exp(-(((x - gustX(t)) / 260) ** 2)) * 0.9;
      return wave + gust;
    };

    const paint = (dt: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(scenery, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // The gust brushing over the hills as a soft bright band.
      const gx = gustX(time);
      const band = ctx.createLinearGradient(gx - 300, 0, gx + 300, 0);
      band.addColorStop(0, "rgba(90,255,140,0)");
      band.addColorStop(0.5, "rgba(90,255,140,0.09)");
      band.addColorStop(1, "rgba(90,255,140,0)");
      ctx.fillStyle = band;
      for (const p of hills) {
        ctx.save();
        ctx.clip(p);
        ctx.fillRect(gx - 300, 0, 600, H);
        ctx.restore();
      }

      drawHerd();

      for (const f of flies) {
        f.x += (f.vx + Math.sin(time * 0.7 + f.phase) * 6) * dt;
        f.y += (f.vy + Math.cos(time * 0.9 + f.phase) * 3) * dt;
        if (f.x < -6) f.x = W + 6;
        if (f.x > W + 6) f.x = -6;
        if (f.y < H * 0.25 || f.y > H * 0.9) f.vy = -f.vy;
        const glow = 0.3 + 0.7 * Math.max(0, Math.sin(time * 1.3 + f.phase * 3));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 3);
        g.addColorStop(0, `rgba(190,255,205,${glow})`);
        g.addColorStop(1, "rgba(51,255,102,0)");
        ctx.fillStyle = g;
        ctx.fillRect(f.x - 3, f.y - 3, 6, 6);
      }

      const tallest = H * 0.7;
      for (const l of layers) {
        const grad = ctx.createLinearGradient(0, H, 0, H - tallest);
        grad.addColorStop(0, l.fill);
        grad.addColorStop(0.4, l.fill);
        grad.addColorStop(1, l.tip);
        ctx.fillStyle = grad;
        ctx.beginPath();
        for (const b of l.blades) {
          const k = b.lean + (wind(b.x, time) * l.depth) / b.stiff + Math.sin(time * 1.7 + b.phase) * 0.05;
          const bend = Math.max(-0.6, Math.min(0.6, k * 0.45)) * b.h;
          const tipX = b.x + bend;
          const tipY = H - b.h + Math.abs(bend) * 0.25;
          const cx = b.x + bend * 0.25;
          const cy = H - b.h * 0.55;
          ctx.moveTo(b.x - b.w / 2, H);
          ctx.quadraticCurveTo(cx - b.w * 0.3, cy, tipX, tipY);
          ctx.quadraticCurveTo(cx + b.w * 0.3, cy, b.x + b.w / 2, H);
        }
        ctx.fill();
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
      if (reduce.matches) {
        time = frozenTime(); // herd frozen mid-screen
        paint(0);
        return;
      }
      paint(0);
      if (!document.hidden) raf = requestAnimationFrame((t) => ((last = t), frame(t)));
    };

    build();
    start();
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth === W && canvas.clientHeight === H) return;
      build();
      if (reduce.matches) time = frozenTime();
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

  return <canvas ref={ref} className="wallpaper wallpaper-bottom wallpaper-meadow" aria-hidden="true" />;
}
