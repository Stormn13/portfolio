"use client";

import { useEffect, useRef } from "react";

/**
 * Amber-theme wallpaper: a dusk landscape strip along the bottom of the screen
 * (glow over two rows of hills, telegraph poles, track). Every ~27s a steam train
 * crosses left → right with lit carriage windows and a puffing smoke trail.
 *
 * Everything moving is a pure function of time — no particle state — so reduced
 * motion can simply render one frozen moment with the train mid-screen.
 */

const FIRST = 3; // s after load before the first train
const CROSS = 12; // s for one pass
const PERIOD = CROSS + 15; // pass + pause
const PUFF_EVERY = 0.16;
const PUFF_LIFE = 3.2;
const TRAIN_LEN = 748; // locomotive + tender + 4 carriages, in train units

const SILHOUETTE = "#050302";
const METAL = "#4a3412";
const LIT = "#ffb000";
const LIT_DIM = "#b47c00";

export function TrainWallpaper() {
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
    let s = 1; // train scale
    let rail = 0; // y of the rail top
    let scenery: HTMLCanvasElement;

    const build = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      s = Math.max(0.7, Math.min(H / 250, 1.25)) * (W < 768 ? 0.7 : 1);
      rail = H - 16 * s;

      scenery = document.createElement("canvas");
      scenery.width = canvas.width;
      scenery.height = canvas.height;
      const g = scenery.getContext("2d")!;
      g.scale(dpr, dpr);

      // Dusk glow along the hills, fading up into the theme background.
      const glow = g.createLinearGradient(0, 0, 0, H);
      glow.addColorStop(0, "rgba(255,176,0,0)");
      glow.addColorStop(0.55, "rgba(255,150,0,0.10)");
      glow.addColorStop(1, "rgba(255,140,0,0.16)");
      g.fillStyle = glow;
      g.fillRect(0, 0, W, H);

      const hill = (base: number, amp: number, f1: number, f2: number, color: string) => {
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W + 8; x += 8) {
          g.lineTo(x, base - amp * (0.6 * Math.sin(x * f1 + 1.3) + 0.4 * Math.sin(x * f2 + 4.1)));
        }
        g.lineTo(W, H);
        g.fill();
      };
      hill(H * 0.5, H * 0.12, 0.0042, 0.011, "#2a1c09");
      hill(H * 0.74, H * 0.07, 0.0067, 0.017, "#170f05");

      // Telegraph poles with sagging wires, standing behind the track.
      const gap = 170 * s;
      const poleH = 110 * s;
      const top = rail - poleH;
      g.strokeStyle = "#0c0803";
      g.fillStyle = "#0c0803";
      g.lineWidth = Math.max(1, 1.2 * s);
      for (let x = 30 * s; x < W + gap; x += gap) {
        g.fillRect(x - 2 * s, top, 4 * s, poleH);
        g.fillRect(x - 12 * s, top + 8 * s, 24 * s, 3 * s);
        for (const dx of [-9, 9]) {
          g.beginPath();
          g.moveTo(x + dx * s, top + 8 * s);
          g.quadraticCurveTo(x + gap / 2 + dx * s, top + 26 * s, x + gap + dx * s, top + 8 * s);
          g.stroke();
        }
      }

      // Ground, sleepers and rail.
      g.fillStyle = "#070502";
      g.fillRect(0, rail, W, H - rail);
      g.fillStyle = "#1c1306";
      for (let x = 0; x < W; x += 14 * s) g.fillRect(x, rail + 3 * s, 8 * s, 3 * s);
      g.fillStyle = "#2e200b";
      g.fillRect(0, rail, W, 2 * s);
    };

    /** Front-of-train x for the pass `p` seconds old. */
    const frontAt = (p: number) => -20 + (p * (W + TRAIN_LEN * s + 20)) / CROSS;

    /** Seconds into the current pass at absolute time t, or null between passes. */
    const passAge = (t: number) => {
      if (t < FIRST) return null;
      const p = (t - FIRST) % PERIOD;
      return p <= CROSS ? p : null;
    };

    const wheel = (x: number, y: number, r: number, angle: number) => {
      ctx.fillStyle = SILHOUETTE;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = METAL;
      ctx.lineWidth = Math.max(1, r * 0.12);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
      for (let k = 0; k < 4; k++) {
        const a = angle + (k * Math.PI) / 4;
        ctx.moveTo(x - Math.cos(a) * r * 0.8, y - Math.sin(a) * r * 0.8);
        ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
      }
      ctx.stroke();
    };

    const drawTrain = (fx: number) => {
      const y = rail;
      const u = (v: number) => v * s;
      const spin = fx / u(13); // wheel angle follows distance travelled

      // Headlamp beam.
      const beam = ctx.createRadialGradient(fx - u(18), y - u(70), 0, fx - u(18), y - u(70), u(60));
      beam.addColorStop(0, "rgba(255,200,80,0.45)");
      beam.addColorStop(1, "rgba(255,176,0,0)");
      ctx.fillStyle = beam;
      ctx.fillRect(fx - u(80), y - u(130), u(140), u(120));

      ctx.fillStyle = SILHOUETTE;
      // Locomotive: cowcatcher, footplate, boiler, smokebox, stack, dome, cab.
      ctx.beginPath();
      ctx.moveTo(fx + u(4), y - u(2));
      ctx.lineTo(fx - u(16), y - u(2));
      ctx.lineTo(fx - u(16), y - u(22));
      ctx.fill();
      ctx.fillRect(fx - u(150), y - u(30), u(138), u(8));
      ctx.fillRect(fx - u(112), y - u(62), u(96), u(34));
      ctx.beginPath();
      ctx.arc(fx - u(16), y - u(45), u(17), -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - u(39), y - u(60));
      ctx.lineTo(fx - u(29), y - u(60));
      ctx.lineTo(fx - u(25), y - u(86));
      ctx.lineTo(fx - u(43), y - u(86));
      ctx.fill();
      ctx.fillRect(fx - u(45), y - u(90), u(22), u(5));
      ctx.beginPath();
      ctx.arc(fx - u(72), y - u(62), u(9), Math.PI, 0);
      ctx.fill();
      ctx.fillRect(fx - u(150), y - u(88), u(40), u(60));
      ctx.fillRect(fx - u(155), y - u(93), u(50), u(6));
      ctx.fillStyle = LIT;
      ctx.fillRect(fx - u(141), y - u(80), u(20), u(16));
      ctx.fillRect(fx - u(22), y - u(74), u(6), u(7));

      // Tender with a coal heap.
      const tx = fx - u(158);
      ctx.fillStyle = SILHOUETTE;
      ctx.fillRect(tx - u(70), y - u(62), u(70), u(38));
      ctx.beginPath();
      ctx.ellipse(tx - u(35), y - u(62), u(30), u(8), 0, Math.PI, 0);
      ctx.fill();

      // Carriages with lit windows, coupled together.
      for (let i = 0; i < 4; i++) {
        const x0 = fx - u(236) - i * u(128) - u(120);
        ctx.fillStyle = SILHOUETTE;
        ctx.fillRect(x0, y - u(74), u(120), u(50));
        ctx.fillRect(x0 + u(4), y - u(80), u(112), u(7));
        ctx.fillRect(x0 + u(120), y - u(36), u(8), u(3));
        for (let j = 0; j < 6; j++) {
          ctx.fillStyle = (i * 7 + j * 3) % 5 === 0 ? LIT_DIM : LIT;
          ctx.fillRect(x0 + u(10 + j * 18), y - u(66), u(12), u(14));
        }
        for (const wx of [16, 32, 88, 104]) wheel(x0 + u(wx), y - u(8), u(8), spin * 1.6);
      }
      ctx.fillStyle = SILHOUETTE;
      ctx.fillRect(tx, y - u(36), u(8), u(3));

      for (const wx of [18, 52]) wheel(tx - u(wx), y - u(9), u(9), spin * 1.4);
      wheel(fx - u(132), y - u(8), u(8), spin * 1.6);
      const drivers = [95, 67, 39].map((d) => fx - u(d));
      for (const dx of drivers) wheel(dx, y - u(13), u(13), spin);

      // Coupling rod linking the driving wheels' crank pins.
      const px = Math.cos(spin) * u(7);
      const py = Math.sin(spin) * u(7);
      ctx.strokeStyle = METAL;
      ctx.lineWidth = Math.max(1.5, u(2.5));
      ctx.beginPath();
      ctx.moveTo(drivers[0] + px, y - u(13) + py);
      ctx.lineTo(drivers[2] + px, y - u(13) + py);
      ctx.stroke();
    };

    // Smoke puffs emitted from the stack at fixed intervals; each one stays where it
    // was released (the train pulls away from it), rising, swelling and fading.
    const drawSmoke = (t: number) => {
      const first = Math.ceil((t - PUFF_LIFE) / PUFF_EVERY);
      for (let n = first; n * PUFF_EVERY <= t; n++) {
        const te = n * PUFF_EVERY;
        const p = passAge(te);
        if (p === null) continue;
        const a = t - te;
        const sx = frontAt(p) - 34 * s;
        const sy = rail - 88 * s;
        const wobble = Math.sin(n * 1.7) * 6 * s;
        const x = sx - a * 14 * s + wobble * a * 0.3;
        const yy = sy - 46 * s * (1 - Math.exp(-a * 1.1)) - a * 6 * s;
        const r = (6 + a * 15 + (n % 3) * 2) * s;
        const alpha = 0.7 * (1 - a / PUFF_LIFE) ** 1.5;
        const puff = ctx.createRadialGradient(x, yy, 0, x, yy, r);
        puff.addColorStop(0, `rgba(105,78,38,${alpha})`);
        puff.addColorStop(0.6, `rgba(105,78,38,${alpha * 0.7})`);
        puff.addColorStop(1, "rgba(105,78,38,0)");
        ctx.fillStyle = puff;
        ctx.fillRect(x - r, yy - r, r * 2, r * 2);
      }
    };

    const paint = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(scenery, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const p = passAge(time);
      if (p !== null) drawTrain(frontAt(p));
      drawSmoke(time);
    };

    // Reduced motion: freeze the moment the train is centred, smoke trailing behind.
    const frozenTime = () => FIRST + ((W + TRAIN_LEN * s) / 2 + 20) * CROSS / (W + TRAIN_LEN * s + 20);

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < 33) return;
      time += Math.min(t - last, 100) / 1000;
      last = t;
      paint();
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) {
        time = frozenTime();
        paint();
        return;
      }
      paint();
      if (!document.hidden) raf = requestAnimationFrame((t) => ((last = t), frame(t)));
    };

    build();
    start();
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth === W && canvas.clientHeight === H) return;
      build();
      if (reduce.matches) time = frozenTime();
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

  return <canvas ref={ref} className="wallpaper wallpaper-bottom wallpaper-train" aria-hidden="true" />;
}
