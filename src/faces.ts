// Eyes, mouths and arms, the way they are drawn on Rickety's stains. Anything in the room can wear them.
import { Pen, arc, type P } from './pen.ts';
import type { Mood } from './stage.ts';
const { sin, cos, PI, floor } = Math;

export function eye(p: Pen, m: Mood, x: number, y: number, r: number, { pupil = 0.44, lid = 0, lash = 0, bag = 0 } = {}) {
  if (m.blink || m.awake < 0.5) { p.stroke(arc(x, y - r * 0.15, r, r * 0.55, 0.15, PI - 0.15, 6), { w: 3 }); if (m.awake < 0.5) return p; }
  else {
    p.ring(x, y, r, r * 1.05, { fill: true }); const wide = m.poked ? 0.68 : 1, X = x + m.look[0] * r * 0.46, Y = y + m.look[1] * r * 0.46; p.dot(X, Y, r * pupil * wide); p.dot(X - r * 0.13, Y - r * 0.15, r * 0.12, true);
    if (lid) { const h = y - r + r * 2 * lid, a = Math.asin((y - h) / r), cap = arc(x, y, r, r * 1.05, PI + a, 2 * PI - a, 10); p.stroke(cap, { fill: true, w: 2, close: true, wob: 0.5 }).hatch([cap], 0.1, r * 0.17, 1.6); }
    for (let i = 0; i < lash; i++) { const a = -PI / 2 + (i - (lash - 1) / 2) * 0.42; p.line([x + cos(a) * r, y + sin(a) * r], [x + cos(a - 0.12) * r * 1.42, y + sin(a - 0.12) * r * 1.42]); }
  }
  for (let i = 1; i <= bag; i++) p.stroke(arc(x, y + r * 0.25, r * (0.95 + i * 0.16), r * (0.86 + i * 0.2), 0.7, PI - 0.7, 6), { w: 1.8 });
  return p;
}
/** Two of them, side by side */
export const eyes = (p: Pen, m: Mood, x: number, y: number, r: number, gap = r * 1.25, o = {}) => { eye(p.part(2), m, x - gap, y, r, o); eye(p.part(3), m, x + gap, y, r, o); return p; };

export function mouth(p: Pen, m: Mood, x: number, y: number, w: number, kind: 'smile' | 'flat' | 'sad' | 'grin' | 'oh' = 'smile') {
  p.part(4); if (m.awake < 0.5) return p.ring(x, y + w * 0.15, w * 0.2, w * (0.18 + 0.06 * sin(m.t * 1.6)), { w: 2.4 });
  if (m.poked) return p.ring(x, y + w * 0.2, w * 0.34, w * 0.46, { fill: 'ink' });
  if (m.talk) { const k = [0.5, 0.18, 0.72, 0.32][floor(m.t * 9) % 4]!; return p.stroke([[x - w * 0.62, y], [x, y - w * 0.06], [x + w * 0.62, y], [x + w * 0.36, y + w * k], [x - w * 0.36, y + w * k]], { close: true, fill: 'ink' }); }
  if (kind === 'flat') return p.stroke([[x - w * 0.7, y], [x, y + 1.5], [x + w * 0.7, y - 1]], { w: 3 });
  if (kind === 'sad') return p.stroke(arc(x, y + w * 0.5, w * 0.8, w * 0.42, PI + 0.2, 2 * PI - 0.2, 7), { w: 3 });
  if (kind === 'oh') return p.ring(x, y + 2, w * 0.24, w * 0.3, { w: 2.8 });
  if (kind === 'grin') { const h = w * 0.62, s: P[] = [[x - w, y], [x - w * 0.5, y + 3], [x + w * 0.5, y + 3], [x + w, y], [x + w * 0.8, y + h * 0.7], [x + w * 0.3, y + h], [x - w * 0.3, y + h], [x - w * 0.8, y + h * 0.7]]; p.stroke(s, { close: true, fill: true, wob: 0.6 }); for (const t of [-0.5, -0.17, 0.18, 0.5]) p.stroke([[x + w * t, y + 3], [x + w * t * 0.9, y + h * (1 - t * t * 0.5)]], { w: 1.8 }); return p; }
  return p.stroke(arc(x, y, w, w * 0.5, 0.15, PI - 0.15, 8), { w: 3 });
}
const fingers = (p: Pen, [x, y]: P, a: number, s: number) => { for (const o of [-0.65, 0, 0.6]) p.line([x, y], [x + cos(a + o) * 13 * s, y + sin(a + o) * 13 * s]); };
/** An arm that grows out of anything. It waves when startled. */
export function arm(p: Pen, m: Mood, x: number, y: number, side: -1 | 1, kind: 'wave' | 'hip' | 'down' | 'up' | 'shh', s = 1): Pen {
  p.part(side > 0 ? 30 : 32); if (m.awake < 0.5) kind = 'down'; else if (m.poked) kind = 'up'; const q = (a: number, b: number): P => [x + a * side * s, y + b * s], w = kind === 'wave' || m.poked ? sin(m.t * 9) * 0.35 : 0;
  if (kind === 'wave' || kind === 'up') { const a = 0.35 + w, e = q(30, 4), h: P = [e[0] + side * sin(a) * 46 * s, e[1] - cos(a) * 46 * s]; p.line([x, y], e, h); fingers(p, h, -PI / 2 + side * a, s); return p; }
  if (kind === 'hip') return p.line([x, y], q(34, 14), q(4, 42));
  if (kind === 'shh') { const e = q(26, 34), h = q(-44, 6); p.line([x, y], e, h); p.line(h, [h[0] - side * 3 * s, h[1] - 26 * s]); return p; }
  const h = q(18, 52); p.line([x, y], q(20, 24), h); fingers(p, h, PI / 2, s * 0.8); return p;
}
export function boots(p: Pen, x: number, gap: number, top: number, floorY = 0) {
  for (const d of [-1, 1]) { const X = x + d * gap, q = (a: number, b: number): P => [X + a * d, floorY + b], s = [q(-9, -26), q(-10, 0), q(26, 0), q(28, -8), q(20, -14), q(9, -15), q(7, -26)]; p.line([X, top], [X + d * 3, floorY - 24]); p.stroke(s, { close: true, fill: true, sharp: true }).hatch([s], 0.75 * d, 6, 1.8); p.stroke([q(-12, 1), q(29, 1)], { w: 3.4 }); }
  return p;
}
