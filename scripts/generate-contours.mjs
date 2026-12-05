// Generates public/patterns/contours.svg: a topographic contour-line texture.
// The SVG is used as a CSS mask so the lines can take any brand colour or gradient.
// Run: node scripts/generate-contours.mjs [seed]
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const seed = Number(process.argv[2] ?? 20261205);
const W = 1600;
const H = 1000;
const COLS = 160;
const ROWS = 100;
const LEVELS = 13;

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(seed);
const LATTICE = 64;
const lattice = Array.from({ length: LATTICE * LATTICE }, () => rand());
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

function valueNoise(x, y) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const at = (i, j) => lattice[((j % LATTICE) + LATTICE) % LATTICE * LATTICE + (((i % LATTICE) + LATTICE) % LATTICE)];
  return lerp(lerp(at(xi, yi), at(xi + 1, yi), xf), lerp(at(xi, yi + 1), at(xi + 1, yi + 1), xf), yf);
}

function fbm(x, y) {
  let total = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < 3; o++) {
    total += valueNoise(x * freq, y * freq) * amp;
    norm += amp;
    amp *= 0.38;
    freq *= 2.03;
  }
  return total / norm;
}

const field = [];
for (let j = 0; j <= ROWS; j++) {
  const row = [];
  for (let i = 0; i <= COLS; i++) row.push(fbm(i / 38, j / 38));
  field.push(row);
}

let min = Infinity;
let max = -Infinity;
for (const row of field) for (const v of row) { min = Math.min(min, v); max = Math.max(max, v); }

const cw = W / COLS;
const ch = H / ROWS;
const paths = [];

for (let l = 1; l <= LEVELS; l++) {
  const t = min + ((max - min) * l) / (LEVELS + 1);
  const segs = [];
  const interp = (x1, y1, v1, x2, y2, v2) => {
    const k = (t - v1) / (v2 - v1 || 1e-9);
    return [x1 + (x2 - x1) * k, y1 + (y2 - y1) * k];
  };
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const a = field[j][i];
      const b = field[j][i + 1];
      const c = field[j + 1][i + 1];
      const d = field[j + 1][i];
      const x = i * cw;
      const y = j * ch;
      const top = () => interp(x, y, a, x + cw, y, b);
      const right = () => interp(x + cw, y, b, x + cw, y + ch, c);
      const bottom = () => interp(x, y + ch, d, x + cw, y + ch, c);
      const left = () => interp(x, y, a, x, y + ch, d);
      const idx = (a > t ? 8 : 0) | (b > t ? 4 : 0) | (c > t ? 2 : 0) | (d > t ? 1 : 0);
      const centre = (a + b + c + d) / 4 > t;
      switch (idx) {
        case 1: case 14: segs.push([left(), bottom()]); break;
        case 2: case 13: segs.push([bottom(), right()]); break;
        case 3: case 12: segs.push([left(), right()]); break;
        case 4: case 11: segs.push([top(), right()]); break;
        case 6: case 9: segs.push([top(), bottom()]); break;
        case 7: case 8: segs.push([left(), top()]); break;
        case 5:
          if (centre) { segs.push([left(), top()]); segs.push([bottom(), right()]); }
          else { segs.push([left(), bottom()]); segs.push([top(), right()]); }
          break;
        case 10:
          if (centre) { segs.push([left(), bottom()]); segs.push([top(), right()]); }
          else { segs.push([left(), top()]); segs.push([bottom(), right()]); }
          break;
        default: break;
      }
    }
  }

  // Chain segments into polylines so the file stays small.
  const key = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const byPoint = new Map();
  segs.forEach((s, n) => {
    for (const p of s) {
      const k = key(p);
      if (!byPoint.has(k)) byPoint.set(k, []);
      byPoint.get(k).push(n);
    }
  });
  const used = new Uint8Array(segs.length);
  const nextFrom = (p) => (byPoint.get(key(p)) ?? []).find((n) => !used[n]);
  for (let n = 0; n < segs.length; n++) {
    if (used[n]) continue;
    used[n] = 1;
    let line = [segs[n][0], segs[n][1]];
    for (const dir of [1, -1]) {
      for (;;) {
        const end = dir === 1 ? line[line.length - 1] : line[0];
        const m = nextFrom(end);
        if (m === undefined) break;
        used[m] = 1;
        const [p, q] = segs[m];
        const other = key(p) === key(end) ? q : p;
        if (dir === 1) line.push(other);
        else line.unshift(other);
      }
    }
    if (line.length < 10) continue;
    // Catmull-Rom to cubic Bezier for soft, hand-drawn-looking curves.
    const r = (v) => Math.round(v);
    let d = `M${r(line[0][0])} ${r(line[0][1])}`;
    for (let k = 0; k < line.length - 1; k++) {
      const p0 = line[k - 1] ?? line[k];
      const p1 = line[k];
      const p2 = line[k + 1];
      const p3 = line[k + 2] ?? p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
    }
    paths.push(d);
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path fill="none" stroke="#000" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" d="${paths.join("")}"/></svg>\n`;
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "patterns", "contours.svg");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, svg);
console.log(`wrote ${out} (${(svg.length / 1024).toFixed(1)} KB, ${paths.length} lines)`);
