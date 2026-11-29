"use client";

import { useEffect, useRef } from "react";

/**
 * Mono-theme wallpaper: a night city drawn procedurally — grainy charcoal sky,
 * three parallax rows of silhouetted blocks with lit windows, drifting left → right.
 * Each row is pre-rendered once into a seamless tile; frames only blit the tiles.
 */

type Layer = { tile: HTMLCanvasElement; speed: number; y: number };

const TILE_W = 1600;

// Deterministic PRNG so the skyline is the same on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSky(w: number, h: number, dpr: number) {
  const c = document.createElement("canvas");
  c.width = w * dpr;
  c.height = h * dpr;
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#1b1b1c");
  grad.addColorStop(0.6, "#2a2a2b");
  grad.addColorStop(1, "#202021");
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  // Paper grain + faint scratches, like the printed-poster texture of the reference.
  const r = rng(7);
  for (let i = 0; i < (w * h) / 90; i++) {
    g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.12)";
    g.fillRect(r() * w, r() * h, 1, 1);
  }
  g.strokeStyle = "rgba(255,255,255,0.025)";
  g.lineWidth = 1;
  for (let i = 0; i < 70; i++) {
    const x = r() * w;
    const y = r() * h;
    const a = r() * Math.PI;
    const len = 30 + r() * 140;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  return c;
}

type RowSpec = {
  seed: number;
  height: number; // tile height in CSS px
  minH: number;
  maxH: number;
  minW: number;
  maxW: number;
  body: string;
  edge: string;
  lit: number; // chance a window is lit
  win: number; // window size
  tower?: boolean;
};

function makeRow(spec: RowSpec, dpr: number) {
  const { height: H } = spec;
  const c = document.createElement("canvas");
  c.width = TILE_W * dpr;
  c.height = H * dpr;
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  const r = rng(spec.seed);

  // Draw each building at x and x±TILE_W so anything crossing the seam wraps cleanly.
  const draw = (fn: (ox: number) => void) => [-TILE_W, 0, TILE_W].forEach(fn);

  let x = -20;
  while (x < TILE_W) {
    const w = spec.minW + r() * (spec.maxW - spec.minW);
    const h = spec.minH + r() * (spec.maxH - spec.minH);
    const top = H - h;
    const stepped = r() < 0.35;
    const antenna = r() < 0.18;
    const wr = r(); // window rows/cols pattern seed
    const wins: [number, number, number, number][] = [];
    const ws = spec.win;
    const gapX = ws * (wr < 0.5 ? 1.6 : 2.4);
    const gapY = ws * (wr < 0.5 ? 2.2 : 1.6);
    const wide = wr > 0.75; // horizontal strip windows
    for (let wy = top + ws * 2; wy < H - ws; wy += gapY) {
      for (let wx = x + ws * 1.5; wx < x + w - ws * 1.5; wx += gapX) {
        if (r() < spec.lit) wins.push([wx, wy, wide ? ws * 2.2 : ws * 0.8, ws]);
      }
    }
    draw((ox) => {
      g.fillStyle = spec.body;
      g.fillRect(x + ox, top, w, h);
      if (stepped) g.fillRect(x + ox + w * 0.2, top - h * 0.12, w * 0.6, h * 0.12 + 1);
      if (antenna) g.fillRect(x + ox + w * 0.5 - 1, top - h * 0.25, 2, h * 0.25);
      g.fillStyle = spec.edge;
      g.fillRect(x + ox, top, w, 2);
      g.fillRect(x + ox, top, 2, h);
      for (const [wx, wy, ww, wh] of wins) {
        g.fillStyle = r() < 0.15 ? "#b9b9b9" : "#f2f2f2";
        g.fillRect(wx + ox, wy, ww, wh);
      }
    });
    x += w + (r() < 0.2 ? r() * 10 : -2);
  }

  if (spec.tower) {
    // A lattice broadcast tower poking out of the back row.
    const tx = TILE_W * 0.72;
    const tb = H;
    const th = spec.maxH * 1.9;
    draw((ox) => {
      g.strokeStyle = spec.body;
      g.fillStyle = spec.body;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(tx + ox - 26, tb);
      g.lineTo(tx + ox - 3, tb - th);
      g.lineTo(tx + ox + 3, tb - th);
      g.lineTo(tx + ox + 26, tb);
      g.closePath();
      g.fill();
      g.fillRect(tx + ox - 1, tb - th - 40, 2, 40);
      g.fillRect(tx + ox - 12, tb - th * 0.55, 24, 6);
      g.fillStyle = "#f2f2f2";
      g.fillRect(tx + ox - 1, tb - th - 42, 2, 2);
    });
  }
  return c;
}

export function CityWallpaper() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = 0;
    let offset = 0;
    let sky: HTMLCanvasElement;
    let layers: Layer[] = [];
    let W = 0;
    let H = 0;
    let dpr = 1;

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sky = makeSky(W, H, dpr);
      const s = Math.max(0.6, Math.min(H / 900, 1.3)); // scale skyline with screen height
      const rows: (RowSpec & { speed: number })[] = [
        { seed: 11, height: 260 * s, minH: 90 * s, maxH: 230 * s, minW: 40 * s, maxW: 90 * s, body: "#3a3a3b", edge: "#454546", lit: 0.12, win: 3 * s, speed: 4, tower: true },
        { seed: 23, height: 230 * s, minH: 70 * s, maxH: 200 * s, minW: 55 * s, maxW: 120 * s, body: "#1d1d1e", edge: "#2c2c2d", lit: 0.2, win: 4 * s, speed: 9 },
        { seed: 37, height: 170 * s, minH: 50 * s, maxH: 150 * s, minW: 80 * s, maxW: 170 * s, body: "#0b0b0b", edge: "#1a1a1a", lit: 0.16, win: 5 * s, speed: 16 },
      ];
      layers = rows.map((row) => ({ tile: makeRow(row, dpr), speed: row.speed, y: H - row.height }));
    };

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(sky, 0, 0);
      for (const l of layers) {
        const tw = TILE_W * dpr;
        // Positive offset moves the city to the right.
        let x = ((offset * l.speed * dpr) % tw) - tw;
        for (; x < canvas.width; x += tw) ctx.drawImage(l.tile, Math.round(x), Math.round(l.y * dpr));
      }
    };

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return; // ~30fps is plenty for a slow drift
      offset += Math.min(t - last, 100) / 1000;
      last = t;
      paint();
    };

    const start = () => {
      cancelAnimationFrame(raf);
      paint();
      if (!reduce.matches && !document.hidden) raf = requestAnimationFrame((t) => ((last = t), frame(t)));
    };

    build();
    start();
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth === W && canvas.clientHeight === H) return;
      build();
      paint();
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

  return <canvas ref={ref} className="wallpaper" aria-hidden="true" />;
}
