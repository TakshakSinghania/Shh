// The corner with the bed: three letters, a window, a quilt, and Takshak.
import { Pen, arc, hash, rect, type P, type Paint } from './pen.ts';
import { Thing } from './stage.ts';
import { eyes, mouth } from './faces.ts';
const { sin, cos, PI, max, min, floor } = Math;

/* ---- the letters are made of planks, which matters later ---- */
const ribbon = (mid: P[], r: number): P[] => { const pts: P[] = []; for (let i = 0; i < mid.length - 1; i++) { const g = (k: number) => mid[max(0, min(mid.length - 1, k))]!, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < 4; k++) { const t = k / 4, u = t * t, v = u * t; pts.push([0, 1].map((q) => 0.5 * (2 * b[q]! + (c[q]! - a[q]!) * t + (2 * a[q]! - 5 * b[q]! + 4 * c[q]! - d[q]!) * u + (3 * b[q]! - a[q]! - 3 * c[q]! + d[q]!) * v)) as P); } } pts.push(mid[mid.length - 1]!);
  const off = (s: number) => pts.map((q, i) => { const a = pts[max(0, i - 1)]!, b = pts[min(pts.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - ((b[1] - a[1]) / l) * r * s, q[1] + ((b[0] - a[0]) / l) * r * s] as P; }); return [...off(1), ...off(-1).reverse()]; };
const S = ribbon([[80, 37], [68, 19], [46, 14], [24, 22], [16, 42], [28, 60], [50, 70], [72, 82], [81, 102], [70, 120], [46, 126], [22, 119], [10, 100]], 14), POST = rect(0, 0, 28, 140), HOOK: P[] = [[28, 56], [66, 56], [66, 0], [94, 0], [94, 140], [66, 140], [66, 83], [28, 83]];
const plank = (shape: P[], k: P, slant: number, paint: Paint) => (p: Pen) => { const q = shape.map(([x, y]) => [x * k[0], (y - 140) * k[1]] as P); p.stroke(q, { sharp: true, close: true, fill: true, w: 0, wash: [paint, 0.7] }); p.hatch([q], slant, 13, 3.6); p.stroke(q, { sharp: true, close: true, w: 4.4 }).stroke(q, { sharp: true, close: true, w: 1.8, wob: 2.2 }); };
export function letters(x: number, y: number, k: P, gap: number) {
  const w = 94 * k[0], a = x + 94 * k[0] + gap, b = a + w + gap;
  return [new Thing('line', x + 8, y, { still: (p) => (k[0] < 4 ? ['Takshak’s asleep,', 'so his room is doing', 'the portfolio.'] : ['Takshak’s asleep, so his', 'room is doing the portfolio.']).forEach((l, i) => p.text(l, 0, 74 + i * 62, 57, { weight: 700, align: 0 })), springy: false }), new Thing('S', x, y, { still: plank(S, k, -0.72, 'red'), pivot: [47 * k[0], 0] }), new Thing('H1', a, y, { still: plank(POST, k, -0.9, 'sun'), pivot: [14 * k[0], 0] }), new Thing('H2', a, y, { still: plank(HOOK, k, -0.66, 'sun'), pivot: [60 * k[0], 0] }), new Thing('H4', b, y, { still: plank(HOOK, k, -0.95, 'pink'), pivot: [80 * k[0], 0] }), new Thing('H3', b, y, { still: plank(POST, k, -0.6, 'pink'), pivot: [14 * k[0], 0] })];
}

/* ---- Takshak, upright, about 290 across. Every outline is measured off his own avatar, then redrawn with this pen. ---- */
const FRINGE = [[-66, -28, 11], [-45, -36, 11], [-24, -38, 10], [-2, -28, 13], [20, -38, 10], [40, -43, 11], [61, -36, 11], [82, -28, 12]].flatMap(([x, y, r]) => [[-1, 0.8], [-0.6, 0.2], [0, 0], [0.6, 0.2], [1, 0.8]].map(([a, b]) => [x! + a! * r!, y! - b! * r!] as P));
const HAIR: P[] = [[-82, 62], [-91, 51], [-90, 41], [-97, 24], [-97, 8], [-95, -4], [-106, -14], [-113, -26], [-104, -36], [-115, -46], [-114, -60], [-104, -71], [-116, -82], [-117, -95], [-108, -106], [-90, -113], [-95, -127], [-91, -138], [-81, -145], [-86, -132], [-76, -126], [-70, -138], [-58, -150], [-44, -162], [-28, -163], [-18, -169], [-3, -172], [10, -162], [24, -173], [40, -176], [56, -170], [66, -164], [78, -170], [92, -164], [103, -151], [118, -146], [128, -138], [127, -121], [142, -117], [153, -104], [148, -91], [162, -78], [168, -66], [163, -53], [172, -40], [170, -26], [163, -18], [164, -2], [157, 14], [156, 32], [148, 52], [161, 47], [161, 59], [146, 74], [151, 84], [146, 97], [130, 104], [112, 100], [102, 78], [105, 24], [102, 0], [98, -20], ...FRINGE.reverse(), [-80, -18], [-81, 20]];
const BEARD: P[] = [[-84, 40], [-88, 58], [-83, 75], [-76, 89], [-67, 101], [-59, 115], [-46, 131], [-30, 145], [-14, 152], [4, 155], [24, 152], [45, 147], [63, 138], [80, 125], [91, 113], [101, 94], [108, 72], [112, 48], [107, 18], [103, 24], [98, 46], [90, 62], [78, 74], [62, 85], [44, 95], [26, 107], [4, 112], [-20, 110], [-38, 98], [-56, 84], [-70, 68], [-78, 50], [-80, 16]];
const FACE: P[] = [[-82, -70], [-86, 20], [-80, 62], [-60, 102], [-30, 130], [4, 138], [40, 130], [76, 105], [97, 70], [106, 20], [104, -70]];
const LENSES: P[][] = [[[-58, -19], [-25, -17], [-17, -12], [-15, -6], [-17, 6], [-23, 19], [-29, 26], [-44, 28], [-62, 27], [-70, 22], [-75, 8], [-77, -8], [-73, -16]], [[46, -21], [76, -17], [84, -11], [83, 6], [77, 22], [69, 27], [52, 29], [32, 28], [22, 23], [15, 8], [13, -10], [18, -17], [31, -20]]];
const EYES: P[] = [[-38, 1], [49, 0]], BROWS: P[][] = [[[-69, -22], [-62, -32], [-45, -39], [-24, -37], [-15, -28], [-18, -21], [-31, -25], [-52, -26]], [[17, -21], [16, -30], [21, -37], [45, -40], [66, -38], [78, -30], [83, -21], [66, -26], [45, -28]]];
const TACHE: P[][] = [[[-5, 58], [-17, 56], [-33, 62], [-47, 71], [-52, 86], [-44, 82], [-33, 76], [-17, 74], [-5, 71]], [[-3, 58], [6, 55], [22, 60], [41, 69], [52, 85], [47, 87], [37, 78], [21, 75], [-3, 71]]];
/** Where the light catches a curl: place, length, how fat, and which way it opens */
const SHINE = [[121, -135, 20, 8, 165], [-58, -67, 37, 15, -39], [143, -107, 23, 7, 139], [62, -79, 25, 11, 0], [44, -74, 14, 7, 3], [5, -101, 24, 11, -60], [-42, -53, 13, 7, -95], [151, -73, 13, 6, 171], [60, -160, 9, 8, 107], [81, -155, 17, 5, 128], [-42, -130, 18, 6, -62], [23, -58, 9, 6, 57], [161, -36, 14, 5, -174], [160, -65, 17, 5, -171], [-67, -47, 13, 5, -23], [37, -138, 21, 6, 74], [120, -62, 17, 5, -103], [-98, -97, 10, 5, 3], [-49, -148, 14, 4, 13], [-84, -90, 19, 6, -57], [-24, -85, 22, 6, -32], [-50, -102, 17, 4, -75], [-103, -52, 14, 4, 13], [3, -48, 14, 4, -99], [8, -143, 19, 4, 100], [112, -137, 10, 4, 148], [37, -168, 18, 4, 86], [117, -72, 15, 4, -102], [-18, -109, 15, 4, 8], [-13, -138, 14, 3, 63], [93, -100, 13, 4, -64], [-12, -92, 15, 4, -40], [96, -88, 15, 4, -96], [85, -112, 12, 3, 121], [55, -112, 12, 3, 116], [-58, -126, 13, 3, 97], [-83, -58, 12, 3, -31], [144, 87, 14, 5, -150], [130, 91, 8, 5, 154], [137, -92, 11, 4, 159]];
const shine = (p: Pen, x: number, y: number, long: number, fat: number, turn: number) => { p.at(x, y, (turn * PI) / 180, 1, () => { const q = (out: number) => [-1, -0.75, -0.4, 0, 0.4, 0.75, 1].map((t) => [fat * (t * t - 0.5) - out * (1 - t * t), t * long * 0.62] as P); p.stroke([...q(max(2.8, fat * 0.62)), ...q(0).slice(1, -1).reverse()], { close: true, sharp: true, fill: true, w: 0, wob: 0.2 }); }); };
const head = (p: Pen) => {
  p.stroke(FACE, { close: true, fill: true, wash: ['skin', 0.6], w: 0 });
  for (const [x, y, k] of [[-95, -18, 15], [-103, -52, 17], [-102, -92, 18], [-80, -126, 17], [-46, -146, 19], [-6, -154, 19], [36, -158, 20], [76, -151, 19], [108, -131, 19], [136, -101, 19], [152, -64, 18], [155, -26, 17], [146, 8, 15], [148, 60, 13], [135, 90, 15]] as const) p.stroke(arc(x, y, k, k * 0.94, 0, 5.9, 11), { close: true, fill: true, wash: ['ink', 2.6], w: 3 }); // curls that stick out
  for (const q of [BEARD, HAIR]) p.stroke(q, { close: true, fill: true, wash: ['ink', 1.3], w: 3 }).wash(q, 'ink', 1.1).wash(q, 'ink', 0.7); // three coats, or the middle dries pale
  for (const [x, y, k, a] of [[-78, -84, 17, 0.4], [-40, -80, 20, 2.6], [-28, -122, 18, 4], [16, -96, 21, 0.9], [22, -140, 17, 3.4], [58, -124, 19, 5.2], [52, -72, 17, 2.2], [94, -112, 20, 0.2], [96, -70, 18, 3.8], [136, -66, 19, 1.4], [128, -20, 16, 4.6], [-66, -118, 15, 1.8]] as const) p.stroke(arc(x, y, k, k * 0.9, a, a + 4.4, 9), { w: 2.2 });
  for (const [x, y, long, fat, turn] of SHINE) shine(p, x!, y!, long!, fat!, turn!);
  for (const [r, n, off] of [[1.05, 13, 0], [1.2, 12, 0.12]] as const) for (let i = 0; i < n; i++) { const a = 0.18 + off + (i / 12) * (PI - 0.36), x = 11 + cos(a) * 83 * r, y = 44 + sin(a) * 82 * r; shine(p, x, y, 9, 3.4, x > 8 ? 190 - i * 4 : 24 - i * 2); }
  for (let i = 0; i < 46; i++) { const a = 0.1 + (i / 45) * (PI - 0.26), x = 11 + cos(a) * 89, y = 34 + sin(a) * 78, k = 0.95 - hash(i + 7) * 0.12; p.stroke([[x, y], [11 + (x - 11) * k + hash(i) * 4 - 2, 34 + (y - 34) * k]], { w: 2.6, wob: 0.4 }); } // the beard grows in at the edge
  p.stroke([[133, -1], [142, 2], [149, 14], [149, 32], [144, 46], [134, 59], [122, 64], [112, 62], [110, 52], [113, 40], [114, 26], [120, 9], [127, 1]], { close: true, fill: true, wash: ['skin', 0.75], w: 2.8 }).stroke([[140, 13], [129, 18], [122, 31], [131, 34], [130, 44], [122, 49]], { w: 3.2 });
  for (const q of LENSES) p.stroke(q, { close: true, fill: true, wash: ['skin', 0.28], w: 4.6 }); p.stroke([[-15, -8], [-4, -12], [6, -12], [13, -9]], { w: 5 }).stroke([[-77, -12], [-87, -11]], { w: 6 }).stroke([[84, -10], [97, -8]], { w: 6.4 }).stroke([[97, -8], [116, 2]], { w: 3 });
  for (const [x, y] of EYES) p.stroke([[x - 19, y - 7], [x - 8, y - 14], [x + 6, y - 14], [x + 18, y - 7]], { w: 2.2 }); p.stroke([[-37, 18], [-23, 12]], { w: 2 }).stroke([[29, 12], [44, 18]], { w: 2 });
  p.stroke([[-12, 5], [-15, 17], [-25, 34], [-26, 44], [-20, 51], [-7, 53], [8, 49]], { w: 4 });
  for (const q of [...TACHE, [[-15, 97], [-8, 95], [2, 95], [11, 97], [6, 106], [-1, 111], [-9, 106]] as P[]]) p.stroke(q, { close: true, fill: 'ink', w: 2, wob: 0.6 });
};
/** A checked shirt: bands both ways, cut to the shape */
const checked = (p: Pen, shape: P[], turn: number, gap: number) => { for (const d of [turn, turn + PI / 2]) {
  const c = cos(d), s = sin(d), T = shape.map(([x, y]) => [x * c + y * s, y * c - x * s] as P), ys = T.map((q) => q[1]), back = ([x, y]: P): P => [x * c - y * s, x * s + y * c];
  const cut = (y: number) => { const xs = T.flatMap((a, i) => { const b = T[(i + 1) % T.length]!; return a[1] <= y !== b[1] <= y ? [a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])] : []; }); return [back([min(...xs) + 3, y]), back([max(...xs) - 3, y])] as const; };
  for (let y = min(...ys) + gap * 0.55; y < max(...ys) - 11; y += gap) { const [a, b] = cut(y), [e, f] = cut(y + 11); p.wash([a, b, f, e], 'ink', 0.42).thin(a, b).thin(e, f); }
} };

/* ---- the quilt ---- */
const COLOURS: (Paint | null)[] = ['pink', 'sun', 'violet', 'leaf', null, 'sky', 'red', 'tea'];
const fall = (line: P[], x: number) => { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i]!, line[i + 1]!]; if (x <= a[0] && x >= b[0]) { const t = (a[0] - x) / (a[0] - b[0] || 1), u = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * u; } } return line[x > line[0]![0] ? 0 : line.length - 1]![1]; };
const quilt = (top: P[], cols: number) => (p: Pen) => {
  const x0 = top[0]![0], x1 = top[top.length - 1]![0], hem = (x: number) => -84 + sin(x / 62) * 13 + sin(x / 23) * 4, sew: Sew = (u, v) => { const x = x0 + (x1 - x0) * u + sin(v * PI) * sin(u * 9) * 16, y = fall(top, x); return [x, y + (hem(x) - y) * v]; }; patches(p, sew, cols);
};
type Sew = (u: number, v: number) => P;
/** The end of the quilt, pulled right over his head */
const hood: Sew = (u, v) => { const a = -0.3 + (PI - 0.06) * u, x = 584 + cos(a) * 136, y = -398 - sin(a) * (146 + sin(a * 3) * 6), slack = sin(v * PI) * 10; return [x + (704 - 262 * u - x) * v + slack * cos(u * 7), y + (-84 + sin(u * 6) * 7 - y) * v + sin(u * PI) * slack]; };
const patches = (p: Pen, at: Sew, cols: number, from = 0) => {
  const rows = [0, 0.27, 0.52, 0.77, 1], whole = cols > 5, sewn = whole ? 46 : 12, side = (f: (t: number) => P) => Array.from({ length: 31 }, (_, i) => f(i / 30)), edgeOf = whole ? [...side((t) => at(t, 0)), ...side((t) => at(1 - t, 1))] : [...side((t) => at(1 - t, 1)), ...side((t) => at(0, 1 - t)).slice(1, -1), ...side((t) => at(t, 0))];
  p.stroke(edgeOf, { close: true, fill: true, w: 0 }); let last = -1;
  for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
    const n = r * 13 + c * 7 + from, [u0, u1, v0, v1] = [c / cols, (c + 1) / cols, rows[r]!, rows[r + 1]!], mid = (u0 + u1) / 2, q: P[] = [at(u0, v0), at(mid, v0), at(u1, v0), at(u1, (v0 + v1) / 2), at(u1, v1), at(mid, v1), at(u0, v1), at(u0, (v0 + v1) / 2)]; let k = floor(hash(n + 3) * 8); if (k === last) k = (k + 3) % 8; last = k; const paint = COLOURS[k]; if (paint) p.wash(q, paint, 0.75 + hash(n) * 0.4);
    const kind = floor(hash(n + 40) * 6), [cx, cy] = at(mid, (v0 + v1) / 2), w = Math.abs(q[0]![0] - q[2]![0]), h = Math.abs(q[2]![1] - q[4]![1]);
    if (kind === 0) for (let i = 1; i < 6; i++) p.thin(at(u0 + ((u1 - u0) * i) / 6, v0 + 0.02), at(u0 + ((u1 - u0) * i) / 6, v1 - 0.02));
    else if (kind === 1) for (let i = 0; i < 6; i++) p.dot(cx + ((i % 3) - 1) * w * 0.28, cy + (i < 3 ? -1 : 1) * h * 0.2, 4.4);
    else if (kind === 2) for (let i = 0; i < 4; i++) { const X = cx + (i % 2 ? 1 : -1) * w * 0.22, Y = cy + (i < 2 ? -1 : 1) * h * 0.2; p.thin([X - 8, Y - 8], [X + 8, Y + 8]).thin([X + 8, Y - 8], [X - 8, Y + 8]); }
    else if (kind === 3) { for (let i = 0; i < 5; i++) { const a = i * 1.257 - 1.5; p.ring(cx + cos(a) * 15, cy + sin(a) * 13, 9, 9, { w: 1.9 }); } p.dot(cx, cy, 5); }
    else if (kind === 4) p.hatch([q], 0.5 + hash(n) * 0.5, 13, 1.8);
  }
  for (let c = 1; c < cols + (whole ? 0 : 1); c++) p.stroke([0, 0.27, 0.52, 0.77, 1].map((v) => at(c / cols, v)), { w: 2.4 }); for (const v of rows.slice(1, 4)) p.stroke(Array.from({ length: 21 }, (_, i) => at(i / 20, v)), { w: 2.4 });
  for (const v of [0.05, 0.95]) for (let i = 0; i < sewn; i++) p.stroke([at((i + 0.15) / sewn, v), at((i + 0.65) / sewn, v)], { w: 1.7 });
  p.stroke(edgeOf, { close: whole, w: 3.6 }); // the end over his head carries on into the rest, so that side stays open
};
const LYING: P[] = [[508, -356], [452, -452], [340, -486], [210, -450], [70, -404], [-70, -430], [-190, -446], [-330, -392], [-480, -346], [-600, -338], [-680, -398], [-742, -388], [-782, -286]];
const SITTING: P[] = [[716, -300], [650, -372], [540, -396], [420, -372], [250, -398], [70, -404], [-70, -430], [-190, -446], [-330, -392], [-480, -346], [-600, -338], [-680, -398], [-742, -388], [-782, -286]];

const zed = (p: Pen, x: number, y: number, s: number) => p.stroke([[x, y], [x + s, y - 2], [x + 2, y + s], [x + s + 3, y + s - 1]], { sharp: true, w: 3.4 });
const SAT = [-14, -14, 0, 1] as const;
const SLEEVES: P[][] = [[[500, -546], [466, -520], [440, -458], [416, -396], [424, -368], [454, -356], [486, -372], [494, -412], [512, -460], [522, -512]], [[-34, -12], [-8, -22], [26, -4], [54, 16], [84, 10], [116, 26], [112, 62], [82, 84], [44, 76], [4, 54], [-26, 34]]];
const cushion: P[] = [[448, -258], [470, -330], [560, -362], [690, -368], [800, -388], [842, -330], [838, -262], [760, -244], [600, -240]];

export function bed(): Thing[] {
  const bunny = (x: number, y: number, r: number, n: number) => new Thing('dust' + n, x, y, { still: (p) => { p.stroke(Array.from({ length: 26 }, (_, i) => { const a = i * 1.17, k = r * (0.72 + hash(i + n * 9) * 0.42); return [cos(a) * k, sin(a) * k * 0.86] as P; }), { w: 1.7 }); for (let i = 0; i < 9; i++) { const a = -PI + (i / 8) * PI + 0.1; p.thin([cos(a) * r * 0.9, sin(a) * r * 0.8], [cos(a) * r * 1.3, sin(a) * r * 1.2]); } }, live: (p, m) => { if (m.awake > 0.5) eyes(p, m, 0, -4, r * 0.3, r * 0.36); }, face: [0, 0], pivot: [0, r] });
  return [
    new Thing('window', 1130, -900, { still: (p) => {
      p.box(-232, -300, 464, 560, { w: 3.4, wash: ['sky', 0.34] }); // the view
      const roofs: P[] = [[-222, 150], [-170, 152], [-168, 96], [-96, 94], [-94, 130], [-60, 130], [-60, 60], [-8, 58], [-6, 120], [40, 118], [42, 84], [58, 84], [58, 40], [104, 38], [104, 84], [140, 86], [140, 132], [222, 130], [222, 250], [-222, 250]]; p.stroke(roofs, { sharp: true, close: true, fill: true, wash: ['violet', 0.5] });
      p.stroke([[60, 40], [64, 8], [98, 8], [102, 38]], { fill: true, wash: ['ink', 0.4] }); for (const [x, y] of [[-150, 116], [-126, 116], [-44, 82], [-26, 82], [-44, 106], [70, 60], [84, 60], [160, 156], [184, 156], [-190, 176], [10, 146]] as P[]) p.box(x, y, 12, 14, { w: 1.7, wash: ['sun', 1] }); p.line([-134, 94], [-134, 60]).thin([-148, 64], [-120, 64]).thin([-144, 72], [-124, 72]);
    } }),
    new Thing('moon', 1160, -1100, { still: (p) => { p.ring(0, 0, 44, 44, { fill: true, wash: ['sun', 0.8], w: 3.2 }); p.ring(-14, -8, 9, 7, { w: 1.7 }).ring(12, 14, 12, 9, { w: 1.7 }).ring(16, -18, 5, 4, { w: 1.6 }); for (const [x, y] of [[-150, -30], [-90, 60], [110, -40], [150, 60], [-180, 110]] as P[]) { p.thin([x - 7, y], [x + 7, y]).thin([x, y - 7], [x, y + 7]); } } }),
    new Thing('sun', 1130, -950, { hidden: true, still: (p) => { p.ring(0, 0, 74, 74, { fill: true, wash: ['sun', 1.5], w: 3.4 }); for (let i = 0; i < 14; i++) { const a = i * 0.449; p.stroke([[cos(a) * 92, sin(a) * 92], [cos(a) * (118 + (i % 2) * 16), sin(a) * (118 + (i % 2) * 16)]], { w: 3.2 }); } } }),
    new Thing('grille', 1130, -900, { still: (p) => {
      for (const x of [-116, 0, 116]) p.stroke([[x, -298], [x + 1, 256]], { w: x ? 3 : 4 }); for (const y of [-190, -80, 30, 140]) p.stroke([[-230, y], [230, y + 1]], { w: 3 });
      p.stroke(rect(-232, -300, 464, 560), { sharp: true, close: true, w: 4 }).stroke(rect(-250, -318, 500, 596), { sharp: true, close: true, w: 3 }); p.box(-276, 266, 552, 30, { w: 3.4, wash: ['wood', 0.6] });
      p.stroke([[-330, -352], [330, -356]], { w: 5 }); p.dot(-334, -352, 11); p.dot(334, -356, 11);
      for (const s of [-1, 1]) { const c: P[] = [[s * 306, -350], [s * 316, -100], [s * 300, 150], [s * 312, 330], [s * 262, 320], [s * 218, 334], [s * 206, 140], [s * 178, -60], [s * 150, -220], [s * 146, -350]]; p.stroke(c, { close: true, fill: true, wash: ['violet', 0.8], w: 3 }); for (const t of [0.25, 0.5, 0.75]) p.line([s * (146 + 160 * t), -344], [s * (178 + 136 * t), -60], [s * (206 + 98 * t), 150], [s * (218 + 92 * t), 316]); }
    }, live: (p, m) => { p.at(20, 262, 0, 1, () => { const g = m.awake > 0.5; p.stroke([[-34, 0], [-52, -26], [-38, -62], [-10, -82], [14, -76], [22, -52], [48, -30], [78, -14], [44, -4], [20, 0]], { close: true, fill: true, w: 3 }); p.thin([-8, -34], [20, -22], [46, -20]).thin([-6, -22], [18, -12]); if (g) eyes(p, m, -8, -58, 8, 9); else p.stroke(arc(-14, -60, 7, 4, 0.2, PI - 0.2, 5), { w: 2.4 }); p.stroke([[-34, -58], [-50, -52], [-32, -48]], { close: true, fill: 'ink', w: 1.4 }); }); }, face: [16, 200] }),
    new Thing('under', 0, 0, { still: (p) => {
      p.box(-560, -118, 300, 118, { wash: ['tea', 0.9] }); p.stroke([[-450, -118], [-446, -138], [-376, -138], [-372, -118]], { w: 3 }); for (const x of [-520, -300]) p.box(x - 12, -118, 24, 118, { wash: ['wood', 1] }).box(x - 14, -74, 28, 20); p.text('BHOPAL', -410, -60, 40, { turn: -0.04, weight: 800 });
      p.ring(60, -48, 46, 46, { fill: true, w: 3 }); p.stroke([[60, -72], [82, -56], [74, -30], [46, -30], [38, -56]], { sharp: true, close: true, fill: 'ink' }); for (const [a, b] of [[[60, -72], [60, -94]], [[82, -56], [104, -62]], [[74, -30], [86, -10]], [[46, -30], [34, -12]], [[38, -56], [16, -62]]] as P[][]) p.line(a!, b!);
      p.hatch([rect(-740, -66, 150, 60)], 0.4, 12, 1.7); p.box(-744, -34, 160, 32, { wash: ['sky', 0.6] }).box(-736, -62, 146, 28, { wash: ['pink', 0.6] });
    } }),
    bunny(-190, -26, 28, 1), bunny(230, -22, 23, 2), bunny(330, -30, 30, 3),
    new Thing('frame', 0, 0, { still: (p) => {
      p.stroke([[846, 0], [842, -420], [850, -540], [884, -566], [916, -536], [918, 0]], { fill: true, wash: ['wood', 1.1], w: 3.4 }); p.line([866, -20], [864, -420], [872, -520]).line([898, -30], [896, -300]).ring(882, -478, 11, 15);
      p.box(-790, -252, 1640, 122, { w: 3 }); for (let x = -740; x < 830; x += 62) p.stroke([[x, -242], [x + 10, -190], [x, -138]], { w: 1.6 });
      p.box(-800, -136, 1650, 60, { wash: ['wood', 1], w: 3.4 }); p.thin([-780, -116], [-300, -112], [60, -120]).thin([200, -100], [520, -104], [830, -98]).ring(420, -108, 13, 6, { w: 1.7 });
      p.stroke([[-852, 0], [-850, -330], [-838, -372], [-812, -374], [-798, -330], [-796, 0]], { fill: true, wash: ['wood', 1.1], w: 3.4 }); p.thin([-836, -20], [-834, -200], [-826, -320]).thin([-814, -60], [-812, -260]);
    } }),
    new Thing('pillow', 0, 0, { still: (p) => { p.stroke(cushion, { close: true, fill: true, wash: ['sky', 0.55], w: 3.4 }); for (const t of [0.14, 0.86]) p.thin([470 + 350 * t, -345 - 26 * t], [480 + 350 * t, -300], [474 + 350 * t, -254]); }, live: (p, m) => { eyes(p, m, 778, -328, 17, 21); mouth(p, m, 778, -294, 15, 'flat'); }, face: [778, -328], pivot: [640, -250] }),
    new Thing('up', 0, 0, { hidden: true, still: (p) => {
      const shirt: P[] = [[452, -300], [464, -420], [478, -500], [506, -546], [556, -570], [600, -576], [644, -570], [694, -546], [722, -500], [736, -420], [748, -300]]; p.stroke(shirt, { fill: true, wash: ['red', 0.85], w: 3.4 }); checked(p, shirt, 0, 58);
      p.stroke([[536, -612], [540, -566], [562, -526], [592, -496], [626, -524], [654, -562], [664, -626]], { fill: true, wash: ['skin', 0.7], w: 3 });
      for (const q of [[[538, -592], [514, -572], [520, -524], [552, -484], [592, -492], [560, -532]], [[662, -602], [690, -574], [688, -520], [652, -474], [592, -492], [632, -536]]] as P[][]) { p.stroke(q, { close: true, fill: true, wash: ['red', 1.05], w: 3 }); checked(p, q, 0.5, 34); }
      p.line([592, -490], [597, -392], [595, -300]); for (const y of [-440, -396, -352]) p.ring(607, y, 5, 5, { fill: true, w: 2 });
    }, pivot: [600, -300] }),
    new Thing('uphead', 600, -700, { hidden: true, still: (p) => p.at(...SAT, () => head(p)), live: (p, m) => p.at(...SAT, () => {
      EYES.forEach(([x, y], i) => { p.part(31 + i); if (m.blink && !m.poked) return void p.stroke([[x - 20, y + 1], [x, y + 7], [x + 20, y + 1]], { w: 4 }); const k = m.poked ? 1.45 : 1, X = x + m.look[0] * 7, Y = y + m.look[1] * 3; p.stroke([[x - 21, y + 4], [x - 12, y - 7 * k], [x, y - 10 * k], [x + 12, y - 7 * k], [x + 21, y + 3], [x + 10, y + 8 * k], [x, y + 10 * k], [x - 10, y + 8 * k]], { close: true, fill: true, w: 2.8, wob: 0.5 }).dot(X, Y, m.poked ? 7 : 8.6).dot(X + 3, Y - 3, 2.6, true); });
      const lift = m.poked ? 9 : m.talk ? 6 : 2; BROWS.forEach((q, i) => p.part(35 + i).stroke(q.map(([x, y]) => [x, y - lift] as P), { close: true, fill: 'ink', w: 1.6, wob: 0.4 }));
      const wide = m.poked ? 13 : [10, 3, 14, 6][floor(m.t * 9) % 4]!; p.part(39); if (m.talk || m.poked) p.stroke([[-22, 77], [0, 79], [24, 77], [14, 78 + wide], [0, 81 + wide], [-12, 78 + wide]], { close: true, fill: true, w: 2.8 }); else p.stroke([[-41, 71], [-32, 82], [-16, 88], [1, 89], [18, 88], [35, 82], [44, 70]], { w: 3.4, wob: 0.6 });
    }), face: [0, 0], pivot: [0, 100] }),
    new Thing('hand', 0, 0, { still: (p) => { p.stroke([[388, -238], [396, -176], [390, -112], [384, -72], [412, -66], [428, -112], [440, -180], [452, -238]], { fill: true, wash: ['skin', 0.6], w: 3 }); p.stroke([[386, -78], [368, -60], [358, -40], [364, -30], [376, -40], [379, -28], [378, -10], [387, -4], [394, -12], [396, -26], [401, -8], [411, -5], [416, -16], [412, -30], [420, -20], [430, -22], [430, -34], [422, -56], [412, -72]], { fill: true, wash: ['skin', 0.6], w: 2.8 }); }, pivot: [420, -238] }),
    new Thing('quilt', 0, 0, { still: quilt(LYING, 11), pivot: [0, -90], springy: false }),
    new Thing('quilt2', 0, 0, { hidden: true, still: quilt(SITTING, 12), pivot: [0, -90], springy: false }),
    new Thing('him', 0, 0, { still: (p) => {
      patches(p, hood, 3, 5); for (const v of [0.16, 0.26, 0.36, 0.45]) { const [x, y] = hood(0, v); p.at(x - 6, y, 0.2 - v * 0.7, 1, () => p.stroke([[16, -10], [0, -12], [-18, -10], [-26, 0], [-18, 10], [0, 12], [16, 10]], { close: true, fill: true, wash: ['skin', 0.75], w: 2.8 })); }
    }, live: (p, m) => { if (!m.poked) for (let i = 0; i < 3; i++) { const t = (m.t * 0.22 + i / 3) % 1; if (t > 0.06 && t < 0.94) zed(p.part(8 + i), 540 - t * 90 + sin(t * 7 + i) * 14, -590 - t * 210, 16 + t * 34); } }, face: [600, -440], pivot: [560, -90] }),
    new Thing('rub', 0, 0, { hidden: true, still: (p) => {
      p.stroke([[430, -392], [446, -362], [510, -346], [570, -356], [574, -388], [510, -386], [470, -404]], { fill: true, wash: ['skin', 0.6], w: 3 }); p.stroke([[568, -392], [592, -404], [622, -398], [636, -384], [626, -372], [632, -360], [618, -350], [592, -346], [568, -354]], { fill: true, wash: ['skin', 0.6], w: 3 }).thin([598, -382], [630, -382]).thin([598, -368], [626, -370]);
      p.stroke(SLEEVES[0]!, { close: true, fill: true, wash: ['red', 0.95], w: 3.2 }); checked(p, SLEEVES[0]!, -0.42, 44); p.thin([424, -384], [452, -370], [484, -384]);
    } }),
    new Thing('hi', 722, -540, { hidden: true, still: (p) => {
      p.stroke([[64, 44], [84, -20], [100, -78], [108, -122], [140, -118], [136, -60], [122, 10], [104, 62]], { fill: true, wash: ['skin', 0.6], w: 3 });
      p.stroke([[108, -116], [90, -134], [72, -154], [72, -168], [86, -170], [102, -156], [100, -186], [99, -212], [110, -219], [120, -210], [122, -182], [127, -218], [138, -225], [147, -215], [144, -182], [153, -206], [165, -209], [170, -197], [162, -160], [152, -130], [138, -112]], { fill: true, wash: ['skin', 0.6], w: 3 }).thin([104, -140], [118, -132]);
      p.stroke(SLEEVES[1]!, { close: true, fill: true, wash: ['red', 0.95], w: 3.2 }); checked(p, SLEEVES[1]!, 0.5, 44); p.thin([66, 18], [92, 28], [110, 46]);
    }, pivot: [60, 40] }),
    new Thing('toes', 0, 0, { still: (p) => { p.stroke([[-716, -250], [-770, -262], [-838, -300], [-872, -352], [-846, -372], [-812, -338], [-760, -306], [-706, -300]], { fill: true, wash: ['leaf', 1], w: 3 }); p.ring(-852, -350, 14, 12, { fill: true, wash: ['skin', 0.62] }); p.thin([-790, -280], [-778, -302]).thin([-770, -270], [-756, -294]); }, pivot: [-716, -270] }),
    new Thing('phone', 402, 52, { still: (p) => { p.stroke([[-62, 12], [-30, -22], [54, -18], [26, 18]], { close: true, sharp: true, fill: true, wash: ['sky', 1], w: 3 }); p.stroke([[-46, 9], [-24, -15], [40, -12], [18, 13]], { close: true, sharp: true, w: 1.8 }); p.line([-58, 14], [-120, 40], [-240, 22], [-330, 50], [-470, 30]); } }),
    new Thing('rug', -190, 130, { still: (p) => { const e = arc(0, 0, 470, 74, 0, 6.2, 34); p.stroke(e, { close: true, fill: true, wash: ['pink', 0.8], w: 3.2 }); p.stroke(arc(0, 0, 380, 54, 0, 6.2, 30), { close: true, fill: true, wash: ['sun', 0.8] }); p.stroke(arc(0, 0, 250, 32, 0, 6.2, 24), { close: true, fill: true, wash: ['violet', 0.8] }); for (let i = 0; i < 40; i++) { const a = i * 0.157; if (Math.abs(cos(a)) > 0.75) p.thin([cos(a) * 474, sin(a) * 76], [cos(a) * 500, sin(a) * 80 + 3]); } } }),
    new Thing('slipper', -20, 150, { still: (p) => { for (const [x, y, t] of [[0, 0, 0.1], [126, 26, -0.5]] as const) p.at(x, y, t, 1, () => { p.stroke(arc(0, 0, 56, 22, 0, 6.2, 16), { close: true, fill: true, wash: ['sky', 0.8] }); p.stroke([[-6, -21], [10, -40], [40, -34], [54, -4], [38, 14], [4, 22]], { fill: true, wash: ['sky', 1.2] }); }); } }),
    new Thing('bedside', 1120, 0, { still: (p) => { p.box(-128, -290, 256, 22, { wash: ['wood', 1], w: 3.4 }); p.box(-112, -268, 224, 100, { wash: ['wood', 0.8] }).box(-92, -250, 184, 66); p.dot(0, -217, 9); p.stroke([[-108, -168], [-112, 0], [-92, 0], [-86, -168]], { sharp: true, fill: true }).stroke([[108, -168], [112, 0], [92, 0], [86, -168]], { sharp: true, fill: true }); p.box(-104, -80, 208, 14); p.box(-80, -102, 130, 22, { wash: ['leaf', 0.8] }).box(-70, -122, 124, 20, { wash: ['red', 0.7] }); p.stroke([[-108, -292], [-102, -358], [-54, -358], [-60, -292]], { sharp: true, fill: true }); p.wash([[-104, -296], [-101, -334], [-56, -334], [-61, -296]], 'sky', 0.7).thin([-102, -334], [-57, -334]); } }),
    new Thing('clock', 1166, -292, { still: (p) => { p.line([-34, -16], [-46, 0]).line([34, -16], [46, 0]); p.stroke([[-46, -118], [-64, -140], [-40, -160], [-16, -140]], { close: true, fill: true, wash: ['sun', 1.2] }).stroke([[46, -118], [64, -140], [40, -160], [16, -140]], { close: true, fill: true, wash: ['sun', 1.2] }); p.line([0, -124], [0, -156]).dot(0, -160, 7); p.ring(0, -68, 62, 60, { fill: true, wash: ['red', 1], w: 3.4 }); p.ring(0, -68, 48, 46, { fill: true }); for (let i = 0; i < 12; i++) { const a = i * 0.5236; p.thin([cos(a) * 41, -68 + sin(a) * 39], [cos(a) * 46, -68 + sin(a) * 44]); } }, live: (p, m) => { eyes(p, m, 0, -78, 12, 15); mouth(p, m, 0, -52, 13, 'flat'); }, face: [0, -70] }),
  ];
}
