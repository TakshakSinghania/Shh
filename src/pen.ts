// The ballpoint from Rickety. It wanders, changes weight and overshoots its corners in the same way,
// but here it writes triangles instead of pixels, so a whole room can shimmer at once.
export type P = [x: number, y: number];
export type Wash = [paint: Paint, strength?: number];
export const PAINTS = {
  tea: [0.42, 0.86, 1.55], leaf: [0.78, 0.4, 1.65], pink: [0.14, 1.5, 0.72], violet: [0.72, 1.12, 0.3], sun: [0.05, 0.44, 1.9],
  skin: [0.22, 0.62, 1.05], sky: [1.35, 0.55, 0.12], red: [0.12, 1.55, 1.6], ink: [1.7, 1.45, 0.62], wood: [0.2, 0.58, 1.3],
} as const;
export type Paint = keyof typeof PAINTS;
const ORDER = Object.keys(PAINTS) as Paint[];
type Opts = { w?: number; close?: boolean; sharp?: boolean; fill?: boolean | 'ink'; tone?: number; wob?: number; wash?: Wash };

export const STRIDE = 13; // place 2, push 2, across 2, width, along, seed, wobble, kind, when, extra
export const LINE = 0, PAPER = 1, INK = 2, WASH = 3, TYPE = 4;
const { sin, cos, PI, floor, hypot, max, min, abs } = Math;

export const hash = (n: number) => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); };
/** Smooth noise from -1 to 1 */
export const wave = (x: number, seed = 0) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f), s = seed * 57.31; return (hash(i + s) * (1 - u) + hash(i + 1 + s) * u) * 2 - 1; };
export const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 14): P[] => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + cos(a) * rx, cy + sin(a) * ry]; });
export const rect = (x: number, y: number, w: number, h: number, lean = 0): P[] => [[x + lean, y], [x + w + lean, y], [x + w, y + h], [x, y + h]];

function dense(pts: P[], close: boolean, sharp: boolean, step: number) {
  const n = pts.length, out: P[] = [], corner: number[] = [], get = (i: number) => (close ? pts[(i + n) % n] : pts[min(n - 1, max(0, i))])!;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)] as [P, P, P, P], steps = max(1, Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / step)); corner.push(out.length);
    for (let k = 0; k < steps; k++) {
      const t = k / steps, u = t * t, v = u * t, at = (q: 0 | 1) => (sharp ? b[q] + (c[q] - b[q]) * t : 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * v));
      out.push([at(0), at(1)]);
    }
  }
  corner.push(out.length); out.push([...get(close ? 0 : n - 1)] as P); return { line: out, corner };
}

/** Cuts a shape into triangles, one ear at a time */
export function ears(p: P[]): number[] {
  const out: number[] = [], left = p.map((_, i) => i); let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]!; area += a[0] * b[1] - b[0] * a[1]; }); if (area < 0) left.reverse();
  const side = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let spare = left.length * 2;
  for (let i = 0; left.length > 2 && spare-- > 0; ) {
    const n = left.length, [ia, ib, ic] = [left[i % n]!, left[(i + 1) % n]!, left[(i + 2) % n]!], a = p[ia]!, b = p[ib]!, c = p[ic]!;
    if (side(a, b, c) > 0 && !left.some((j) => { if (j === ia || j === ib || j === ic) return false; const q = p[j]!; return side(a, b, q) >= 0 && side(b, c, q) >= 0 && side(c, a, q) >= 0; })) { out.push(ia, ib, ic); left.splice((i + 1) % n, 1); spare = left.length * 2; } else i = (i + 1) % n;
  }
  return out;
}

export type Tile = { u: number; v: number; s: number };
/** Where painted shapes and lettering are kept: filled in by the stage */
export const store: { wash?: (shape: P[], box: [number, number, number, number]) => Tile; type?: (text: string, weight: number) => { u: number; v: number; du: number; dv: number; wide: number; tall: number } } = {};

export class Pen {
  v: number[] = []; i: number[] = []; id = 0; used = 0; step: number; rough: number; private m = [1, 0, 0, 1, 0, 0];
  /** step: how finely curves are cut. rough: how much the hand shakes. */
  constructor(step = 8, rough = 1.55) { this.step = step; this.rough = rough; }
  /** Start a new part, so that a blink in one place never disturbs the lines after it */
  part(n: number) { this.id = n * 40; return this; }
  /** Draw something moved, turned and resized */
  at(x: number, y: number, turn: number, size: number | P, draw: () => void) {
    const o = this.m, [sx, sy] = typeof size === 'number' ? [size, size] : size, c = cos(turn), s = sin(turn), n = [c * sx, s * sx, -s * sy, c * sy, x, y] as const, [a, b, d, e, f, g] = o as [number, number, number, number, number, number];
    this.m = [a * n[0] + d * n[1], b * n[0] + e * n[1], a * n[2] + d * n[3], b * n[2] + e * n[3], a * x + d * y + f, b * x + e * y + g]; draw(); this.m = o; return this;
  }
  private to = ([x, y]: P): P => { const [a, b, c, d, e, f] = this.m as [number, number, number, number, number, number]; return [a * x + c * y + e, b * x + d * y + f]; };
  private vert(x: number, y: number, ox: number, oy: number, u: number, v: number, w: number, s: number, seed: number, amp: number, kind: number, extra = 0) { this.v.push(x, y, ox, oy, u, v, w, s, seed, amp, kind, this.used, extra); return this.v.length / STRIDE - 1; }

  stroke(pts: P[], { w = 2.6, close = false, sharp = false, fill, tone = 0, wob = 1, wash }: Opts = {}) {
    if (pts.length < 2) return this;
    const seed = ++this.id % 997, { line, corner } = dense(pts.map(this.to), close, sharp, this.step), R = this.rough, amp = 1.25 * wob * R;
    const along: number[] = [0]; for (let i = 1; i < line.length; i++) along.push(along[i - 1]! + hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]));
    const len = along[along.length - 1]!, fade = (s: number) => (close ? min(1, s / 14, (len - s) / 14) : 1);
    const p = line.map(([a, b], i) => { const s = along[i]! / R, k = (q: number) => (wave(s / 34, seed + q) * 0.75 + wave(s / 10, seed + q + 5) * 0.25) * amp * fade(along[i]!); return [a + k(0), b + k(31)] as P; });
    this.used += len;
    if (fill) {
      const ring = close ? p.slice(0, -1) : p, thin = ring.length > 90 ? ring.filter((_, i) => i % 2 === 0 || corner.includes(i)) : ring, from = thin.map((q) => { const i = p.indexOf(q); return this.vert(q[0], q[1], 0, 0, 0, 0, 0, along[i]!, seed, amp * fade(along[i]!), fill === 'ink' ? INK : PAPER, tone); });
      for (const t of ears(thin)) this.i.push(from[t]!);
    }
    if (wash) this.wet(p, wash, seed);
    if (w <= 0) return this;
    // Sharp corners are separate strokes that run slightly past each other
    const cuts = sharp ? corner.filter((c, i) => { if (i === 0 || i === corner.length - 1) return true; const a = line[c - 1]!, b = line[c]!, d = line[c + 1]!; return abs(Math.atan2((b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]), (b[0] - a[0]) * (d[0] - b[0]) + (b[1] - a[1]) * (d[1] - b[1]))) > 0.5; }) : [0, p.length - 1];
    const start = this.used - len;
    for (let c = 0; c + 1 < cuts.length; c++) {
      const a = cuts[c]!, b = cuts[c + 1]!; let last: [number, number] | null = null;
      for (let k = a; k <= b; k++) {
        const q = p[k]!, f = p[max(a, k - 1)]!, g = p[min(b, k + 1)]!, l = hypot(g[0] - f[0], g[1] - f[1]) || 1, tx = (g[0] - f[0]) / l, ty = (g[1] - f[1]) / l, wide = w * (0.86 + 0.26 * wave(k / 7, seed + 60)); this.used = start + along[k]!;
        const pair = (end: number) => { const A = this.vert(q[0], q[1], -ty + tx * end, tx + ty * end, 1, end, wide, along[k]!, seed, amp * fade(along[k]!), LINE), B = this.vert(q[0], q[1], ty + tx * end, -tx + ty * end, -1, end, wide, along[k]!, seed, amp * fade(along[k]!), LINE); if (last) this.i.push(last[0], last[1], A, last[1], B, A); last = [A, B]; };
        if (k === a) pair(-1); pair(0); if (k === b) pair(1);
      }
    }
    this.used = start + len; return this;
  }
  /** Watercolour, put on loosely: it does not quite keep inside the lines */
  wet(shape: P[], [paint, strength = 1]: Wash, seed = ++this.id) {
    if (!store.wash) return; const every = max(1, Math.ceil(shape.length / 64)), q = shape.filter((_, i) => i % every === 0), xs = q.map((a) => a[0]), ys = q.map((a) => a[1]), pad = 16, box: [number, number, number, number] = [min(...xs) - pad, min(...ys) - pad, max(...xs) + pad, max(...ys) + pad], t = store.wash(q, box);
    const dx = wave(seed * 1.7, 3) * 3, dy = wave(seed * 2.3, 9) * 3, c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => this.vert((a ? box[2] : box[0]) + dx, (b ? box[3] : box[1]) + dy, 0, 0, t.u + a! * t.s, t.v + b! * t.s, strength, 0, seed, 0, WASH, ORDER.indexOf(paint))); this.i.push(c[0]!, c[1]!, c[2]!, c[0]!, c[2]!, c[3]!);
  }
  wash(shape: P[], paint: Paint, strength = 1) { this.wet(dense(shape.map(this.to), true, false, this.step * 2).line, [paint, strength]); return this; }
  line(...pts: P[]) { return this.stroke(pts); }
  thin(...pts: P[]) { return this.stroke(pts, { w: 1.8 }); }
  /** A circle the way people draw them: it overshoots where it started */
  ring(cx: number, cy: number, rx: number, ry = rx, o: Opts = {}) { const a = -1.9 + hash(this.id) * 1.2; return this.stroke(arc(cx, cy, rx, ry, a, a + 6.75, 16).map(([x, y], i) => [x + (i > 13 ? rx * 0.04 : 0), y] as P), o); }
  dot(cx: number, cy: number, r: number, fill: boolean | 'ink' = 'ink') { return this.stroke(arc(cx, cy, r, r, 0, 5.8, 9), { fill, w: fill === 'ink' ? 1 : 0, close: true, wob: 0.4 }); }
  box(x: number, y: number, w: number, h: number, o: Opts = {}) { return this.stroke(rect(x, y, w, h), { sharp: true, close: true, fill: true, ...o }); }
  text(text: string, x: number, y: number, size: number, { weight = 700, align = 0.5, turn = 0, cut = false } = {}) {
    if (!store.type) return this; const t = store.type(text, weight), w = t.wide * size, h = t.tall * size;
    this.at(x, y, turn, 1, () => { const seed = ++this.id, c = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const q = this.to([(a! - align) * w, (b! - 0.5) * h]); return this.vert(q[0], q[1], 0, 0, t.u + a! * t.du, t.v + b! * t.dv, 0, a! * 60 + b! * 33, seed, 0.9, TYPE, cut ? 1 : 0); }); this.i.push(c[0]!, c[1]!, c[2]!, c[0]!, c[2]!, c[3]!); }); return this;
  }
  /** Colours a shape in with zigzags. Shapes inside shapes are left as holes. */
  hatch(polys: P[][], angle = -0.9, gap = 9, w = 2.1) {
    const c = cos(-angle), s = sin(-angle), turn = ([x, y]: P): P => [x * c - y * s, x * s + y * c], back = ([x, y]: P): P => [x * c + y * s, -x * s + y * c], T = polys.map((q) => q.map(turn)), ys = T.flat().map((q) => q[1]); let run: P[] = [], flip = false;
    const flush = () => { if (run.length > 1) this.stroke(run.map(back), { w, sharp: true, wob: 0.7 }); run = []; };
    for (let y = min(...ys) + gap * 0.6; y < max(...ys); y += gap) {
      const hits: number[] = []; for (const q of T) q.forEach((a, i) => { const b = q[(i + 1) % q.length]!; if (a[1] <= y !== b[1] <= y) hits.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
      hits.sort((a, b) => a - b); flip = !flip;
      for (let i = 0; i + 1 < hits.length; i += 2) {
        const seg: P[] = flip ? [[hits[i]!, y], [hits[i + 1]!, y]] : [[hits[i + 1]!, y], [hits[i]!, y]], tail = run[run.length - 1];
        if (tail && hypot(seg[0]![0] - tail[0], seg[0]![1] - tail[1]) > gap * 3) flush(); run.push(...seg);
      }
    }
    flush(); return this;
  }
}
/** Distance to the edge of a shape: negative inside */
export function edge(shape: P[], x: number, y: number) {
  let d = 1e9, inside = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, ay] = shape[i]!, [bx, by] = shape[j]!, ex = bx - ax, ey = by - ay, t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); d = min(d, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2);
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
  }
  return Math.sqrt(d) * (inside ? -1 : 1);
}
export const TURN = PI * 2;
