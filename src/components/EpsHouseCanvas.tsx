import { useEffect, useRef } from "react";

type Panel = { x: number; y: number; z: number; w: number; d: number; h: number; delay: number };

// 12 predefined house layouts: wall lengths (in panels), height (rows), window openings
const LAYOUTS = [
  { a: 6, b: 4, rows: 5, holes: [[1, 2], [2, 2], [4, 2], [4, 3]], bHoles: [[1, 2], [2, 2]] },
  { a: 7, b: 5, rows: 6, holes: [[2, 2], [2, 3], [5, 2], [5, 3]], bHoles: [[2, 1], [2, 2], [2, 3]] },
  { a: 5, b: 5, rows: 4, holes: [[1, 1], [3, 1]], bHoles: [[2, 1], [2, 2]] },
  { a: 8, b: 3, rows: 5, holes: [[1, 2], [3, 2], [5, 2], [7, 2]], bHoles: [[1, 2]] },
  { a: 6, b: 6, rows: 7, holes: [[1, 2], [4, 2], [1, 5], [4, 5]], bHoles: [[2, 2], [2, 5]] },
  { a: 4, b: 6, rows: 5, holes: [[1, 0], [1, 1], [1, 2]], bHoles: [[1, 2], [4, 2]] },
  { a: 7, b: 4, rows: 4, holes: [[2, 1], [3, 1], [4, 1]], bHoles: [] },
  { a: 5, b: 3, rows: 6, holes: [[2, 1], [2, 4]], bHoles: [[1, 1], [1, 4]] },
  { a: 9, b: 4, rows: 4, holes: [[1, 1], [2, 1], [6, 1], [7, 1]], bHoles: [[1, 1], [2, 1]] },
  { a: 6, b: 5, rows: 6, holes: [[0, 0], [0, 1], [3, 3], [4, 3]], bHoles: [[3, 2], [3, 3]] },
  { a: 5, b: 7, rows: 5, holes: [[2, 2]], bHoles: [[1, 2], [3, 2], [5, 2]] },
  { a: 8, b: 6, rows: 3, holes: [[3, 1], [4, 1]], bHoles: [[2, 1], [3, 1]] },
];

const PW = 1, PH = 0.5, T = 0.3;
const DROP = 4, FALL = 900, STAGGER = 70, LINES = 1600, HOLD = 3500, FADE = 900;

function build(idx: number): { panels: Panel[]; a: number; b: number; rows: number } {
  const L = LAYOUTS[idx];
  const has = (list: number[][], c: number, r: number) => list.some(([x, y]) => x === c && y === r);
  const panels: Panel[] = [];
  for (let r = 0; r < L.rows; r++) {
    const row: Panel[] = [];
    for (let c = 0; c < L.a; c++)
      if (!has(L.holes, c, r)) row.push({ x: T + c * PW, y: 0, z: r * PH, w: PW, d: T, h: PH, delay: 0 });
    for (let c = 0; c < L.b; c++)
      if (!has(L.bHoles, c, r)) row.push({ x: 0, y: T + c * PW, z: r * PH, w: T, d: PW, h: PH, delay: 0 });
    if (r === 0 || !row.length) row.push({ x: 0, y: 0, z: r * PH, w: T, d: T, h: PH, delay: 0 });
    else row.push({ x: 0, y: 0, z: r * PH, w: T, d: T, h: PH, delay: 0 });
    // random order inside a row = lego feel
    row.sort(() => Math.random() - 0.5);
    panels.push(...row);
  }
  panels.forEach((p, i) => (p.delay = LINES + i * STAGGER));
  return { panels, a: L.a, b: L.b, rows: L.rows };
}

export function EpsHouseCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0;
    let last = -1;
    const pick = () => {
      let i = Math.floor(Math.random() * LAYOUTS.length);
      if (i === last) i = (i + 1) % LAYOUTS.length;
      last = i;
      return build(i);
    };
    let house = pick();
    let start = performance.now();

    const drift = Array.from({ length: 26 }, () => ({
      x: Math.random(), y: Math.random(), len: 0.05 + Math.random() * 0.2, v: 0.00002 + Math.random() * 0.00006,
    }));

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

    const frame = (now: number) => {
      const accent = css("--accent"), fg = css("--foreground"), card = css("--card"), brandSoft = css("--brand-soft");
      const total = house.panels[house.panels.length - 1].delay + FALL;
      let t = reduced ? total : now - start;
      if (t > total + HOLD + FADE) { house = pick(); start = now; t = 0; }
      const alpha = t > total + HOLD ? 1 - (t - total - HOLD) / FADE : 1;

      ctx.clearRect(0, 0, W, H);

      // drifting thin lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.18;
      for (const d of drift) {
        if (!reduced) d.x = (d.x + d.v * 16) % 1.2;
        const x = (d.x - 0.1) * W, y = d.y * H, l = d.len * W;
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + l * 0.866, y - l * 0.5);
        ctx.stroke();
      }

      // isometric projection, fit house to canvas
      const span = house.a + house.b + 1;
      const s = Math.min(W / (span * 0.866 * 1.25), H / ((span * 0.5 + house.rows * PH + DROP * 0.4) * 1.15));
      const ox = W * 0.7 + ((house.b - house.a) * 0.866 * s) / 2;
      const oy = H * 0.5 - ((house.a + house.b) * 0.25 - house.rows * PH * 0.5) * s;
      const P = (x: number, y: number, z: number): [number, number] => [ox + (x - y) * 0.866 * s, oy + (x + y) * 0.5 * s - z * s];

      ctx.globalAlpha = alpha;

      // phase 1: guide lines trace footprint & corner
      const lp = ease(t / LINES);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      const A = house.a * PW + T, B = house.b * PW + T, Z = house.rows * PH;
      const seg = (a: [number, number, number], b: [number, number, number], k: number) => {
        const p = P(...a), q = P(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
        ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q); ctx.stroke();
      };
      seg([0, 0, 0], [A, 0, 0], lp); seg([0, 0, 0], [0, B, 0], lp); seg([0, 0, 0], [0, 0, Z], lp);
      seg([0, 0, Z], [A, 0, Z], lp); seg([0, 0, Z], [0, B, Z], lp);
      seg([A, 0, 0], [A, 0, Z], lp); seg([0, B, 0], [0, B, Z], lp);
      ctx.setLineDash([]);

      // phase 2: panels drop in, painter's order
      const vis = house.panels
        .map((p) => ({ p, k: reduced ? 1 : ease((t - p.delay) / FALL) }))
        .filter((o) => t >= o.p.delay || reduced)
        .sort((m, n) => m.p.z - n.p.z || m.p.x + m.p.y - (n.p.x + n.p.y));

      for (const { p, k } of vis) {
        const z = p.z + (1 - k) * DROP;
        const x0 = p.x, x1 = p.x + p.w, y0 = p.y, y1 = p.y + p.d, z0 = z, z1 = z + p.h;
        ctx.globalAlpha = alpha * (0.25 + 0.75 * k);
        const face = (pts: [number, number, number][], fill: string) => {
          ctx.beginPath();
          pts.forEach((pt, i) => (i ? ctx.lineTo(...P(...pt)) : ctx.moveTo(...P(...pt))));
          ctx.closePath();
          ctx.fillStyle = fill; ctx.fill();
          ctx.strokeStyle = fg; ctx.lineWidth = 0.8; ctx.stroke();
        };
        face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], card); // front-left
        face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], brandSoft); // front-right
        face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], accent); // top
      }
      ctx.globalAlpha = 1;
      if (!reduced) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  return <canvas ref={ref} aria-hidden className={`h-full w-full ${className}`} />;
}
