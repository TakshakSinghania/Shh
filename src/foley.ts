// What things sound like, worked out one sample at a time from what they are made of. No recordings.
export const RATE = 44100;
const { sin, cos, PI, exp, max, min, abs, floor, round, tanh, sqrt } = Math, TAU = PI * 2;

/* ---- the guitar: a soft pluck, sent round a string, heard through a wooden box ---- */
/** A filter with one bump, used for the wooden box */
const bump = (d: Float32Array, f: number, q: number, db: number) => { const A = 10 ** (db / 40), w = (TAU * f) / RATE, a = sin(w) / (2 * q), c = cos(w), n = 1 + a / A, b0 = (1 + a * A) / n, b1 = (-2 * c) / n, b2 = (1 - a * A) / n, a2 = (1 - a / A) / n; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < d.length; i++) { const x = d[i]!, y = b0 * x + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] = y; } };
export function string(f: number, long = 4.2): Float32Array {
  const len = round(long * RATE), out = new Float32Array(len), w = (TAU * f) / RATE, rnd = dice(f);
  // Low strings lose their brightness as fast as high ones, so k depends on the note
  const k = 40 / f, p = (2 * k + 1 - sqrt(4 * k + 1)) / (2 * k), lag = Math.atan2(p * sin(w), 1 - p * cos(w)) / w;
  for (const [cents, ring, loud] of [[0.35, 5.2 * (98 / f) ** 0.38, 0.62], [-0.5, 2.1 * (98 / f) ** 0.38, 0.5]] as const) { // a string swings up and down, and sideways, and the two fade differently
    const period = RATE / (f * 2 ** (cents / 1200)) - lag, n = floor(period - 0.2), fr = period - n, c = (1 - fr) / (1 + fr), g = 10 ** (-3 / (f * ring)), line = new Float32Array(n), hit = 0.19 * n;
    for (let i = 0; i < n; i++) line[i] = (i < hit ? 1 - 0.19 : -0.19) + (rnd() - 0.5) * 0.12; for (let r = 0; r < 2; r++) { let s = line[n - 1]!; for (let i = 0; i < n; i++) line[i] = s += (line[i]! - s) * 0.42; }
    let low = 0, x1 = 0, y1 = 0; for (let i = 0, j = 0; i < len; i++) { const x = line[j]!; out[i]! += x * loud; low = (1 - p) * x + p * low; const y = c * low + x1 - c * y1; x1 = low; y1 = y; line[j] = y * g; if (++j === n) j = 0; }
  }
  for (const [a, b, c] of [[104, 3, 2.5], [208, 4, 3.5], [410, 3, 3], [1150, 1, 5]] as const) bump(out, a, b, c);
  let s1 = 0, s2 = 0; for (let i = 0; i < len; i++) { s1 += (out[i]! - s1) * 0.5; s2 += (s1 - s2) * 0.5; const t = i / RATE; out[i] = (s2 + 0.1 * sin(TAU * 101 * t) * exp(-t * 26) + 0.05 * sin(TAU * 207 * t) * exp(-t * 40)) * min(1, i / 60); } // a knuckle on the wood
  return level(out, 0.6);
}
/** Going round these four always sounds like a song. He could have learned it in a weekend. */
export const CHORDS = [[98, 123.47, 146.83, 196, 246.94, 392], [92.5, 110, 146.83, 220, 293.66, 369.99], [82.41, 123.47, 164.81, 196, 293.66, 392], [98, 130.81, 164.81, 196, 293.66, 392]];

/* ---- everything else ---- */
/** The same dice every time, so a sound never changes between visits */
function dice(seed: number) { let s = (seed * 7919 + 13) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Same loudness for all, no click at either end. Small speakers cannot play the lowest notes, so those do not count. */
function level(d: Float32Array, want: number) {
  let peak = 0, best = 0, sum = 0, low = 0; const w = floor(RATE * 0.06), heard = new Float32Array(d.length); for (let i = 0; i < d.length; i++) { peak = max(peak, abs(d[i]!)); low += (d[i]! - low) * 0.036; heard[i] = (d[i]! - low) ** 2; sum += heard[i]! - (i >= w ? heard[i - w]! : 0); best = max(best, sum / w); }
  const g = min(0.95 / (peak || 1), (want * 0.42) / (sqrt(best) || 1)), tail = min(d.length, floor(RATE * 0.12)); for (let i = 0; i < d.length; i++) d[i]! *= g * min(1, i / 24, (d.length - 1 - i) / tail); return d;
}
type Mode = [times: number, loud: number, fade: number];
const WOOD: Mode[] = [[1, 1, 0.09], [2.57, 0.45, 0.05], [4.3, 0.2, 0.03]], MARIMBA: Mode[] = [[1, 1, 0.42], [3.93, 0.2, 0.1], [9.2, 0.06, 0.03]], GLASS: Mode[] = [[1, 1, 0.3], [2.32, 0.5, 0.2], [4.25, 0.22, 0.12], [6.6, 0.1, 0.07]], BELL: Mode[] = [[1, 1, 1], [2.01, 0.35, 0.7], [2.76, 0.4, 0.5], [5.4, 0.18, 0.25]], KEYS: Mode[] = [[1, 1, 0.9], [2, 0.16, 0.5], [3, 0.05, 0.3], [14, 0.03, 0.04]], TIN: Mode[] = [[1, 1, 0.24], [1.73, 0.8, 0.2], [2.48, 0.7, 0.26], [3.46, 0.5, 0.17], [4.94, 0.45, 0.14], [6.72, 0.3, 0.1]], KALIMBA: Mode[] = [[1, 1, 0.5], [5.4, 0.12, 0.08], [6.8, 0.05, 0.05]];
class Tape {
  d: Float32Array; rnd: () => number;
  constructor(long: number, seed: number) { this.d = new Float32Array(round(long * RATE)); this.rnd = dice(seed); }
  private each(at: number, long: number, f: (t: number) => number) { const a = round(at * RATE), n = min(this.d.length - a, round(long * RATE)); for (let i = 0; i < n; i++) this.d[a + i]! += f(i / RATE); }
  /** Something hard, struck once */
  hit(at: number, f: number, of: Mode[], loud = 1) { for (const [k, g, fade] of of) if (f * k < 16000) { const w = (TAU * f * k) / RATE, q = exp(-1 / (fade * RATE)), b = 2 * q * cos(w), c = q * q; let y1 = 0, y2 = -sin(w) / q; this.each(at, fade * 7, (t) => { const y = b * y1 - c * y2; y2 = y1; y1 = y; return loud * g * y * min(1, t / 0.0015); }); } return this; }
  /** Air, cloth, paper: noise through a filter that can move. wide: 0.3 is a whistle, 1 is a breath, and past 1.5 it is something soft */
  air(at: number, long: number, from: number, to = from, { loud = 1, wide = 1, rise = 0.25, rough = 0 } = {}) { let lo = 0, b = 0, hold = 1, next = 0; this.each(at, long, (t) => { const u = t / long, f = 2 * sin((PI * min(9000, from * (to / from) ** u)) / RATE), hi = this.rnd() * 2 - 1 - lo - wide * b; b += f * hi; lo += f * b; if (rough && t > next) { hold = this.rnd() ** 2.2 * 2; next = t + rough * (0.4 + this.rnd()); } return loud * (wide > 1.5 ? lo : b) * hold * (u < rise ? sin((u / rise) * PI * 0.5) : cos(((u - rise) / (1 - rise)) * PI * 0.5) ** 2); }); return this; }
  /** Anything with a voice, or a bounce. bend: where the pitch goes */
  sing(at: number, long: number, bend: number[], { loud = 1, over = [1], rise = 0.12, shake = 0, roll = 0 }: { loud?: number; over?: number[]; rise?: number; shake?: number; roll?: number } = {}) { let ph = 0; this.each(at, long, (t) => { const u = t / long, q = u * (bend.length - 1), i = min(bend.length - 2, floor(q)), s = q - i, f = bend[i]! + (bend[i + 1]! - bend[i]!) * s * s * (3 - 2 * s); ph += (TAU * f * (1 + shake * sin(TAU * 6 * t))) / RATE; let v = 0; over.forEach((g, k) => { v += g * sin(ph * (k + 1)); }); return loud * v * (roll ? 0.45 + 0.55 * sin(TAU * roll * t) ** 2 : 1) * (u < rise ? sin((u / rise) * PI * 0.5) : cos(((u - rise) / (1 - rise)) * PI * 0.5) ** 1.4); }); return this; }
  /** Two things rubbing: it sticks, slips, sticks */
  creak(at: number, long: number, from: number, to: number, f: number, loud = 1) { for (let t = 0; t < long; ) { const u = t / long; this.hit(at + t, f * (0.97 + this.rnd() * 0.06), [[1, 1, 0.006], [2.3, 0.7, 0.004], [3.9, 0.4, 0.003]], loud * sin(PI * min(1, u + 0.08)) * (0.6 + this.rnd() * 0.4)); t += 1 / (from + (to - from) * u); } return this; }
  /** Paper being squashed */
  crackle(at: number, long: number, many: number, from: number, to: number, loud = 1) { for (let i = 0; i < many; i++) { const u = this.rnd() ** 1.4; this.air(at + u * long, 0.006 + this.rnd() * 0.018, from + (to - from) * this.rnd(), undefined, { loud: loud * (0.25 + this.rnd()) * (1 - u * 0.6), wide: 0.7, rise: 0.1 }); } return this; }
  /** Something soft, landing */
  thump(at: number, f: number, loud = 1) { this.sing(at, 0.16, [f * 1.7, f, f * 0.8], { loud, rise: 0.03, over: [1, 0.4, 0.2] }); return this.air(at, 0.06, f * 7, f * 3.5, { loud: loud * 1.1, rise: 0.05 }); }
}
type Recipe = [long: number, (t: Tape) => unknown, loud?: number];
const HUM = [1, 0.42, 0.16, 0.07, 0.03], mumble = (t: Tape, at: number, notes: [number, number][]) => { for (const [long, f] of notes) { t.sing(at, long * 1.25, [f * 0.97, f * 1.05, f * 0.94], { over: HUM, rise: 0.3, shake: 0.006 }); at += long; } return t; };
const eep = (f: number): Recipe => [0.3, (t) => t.air(0, 0.07, 2600, 1200, { loud: 0.4 }).sing(0.05, 0.08, [f, f * 1.35]).sing(0.15, 0.09, [f * 1.2, f * 1.6, f * 1.45]), 0.45];
const plank = (f: number): Recipe => [1.5, (t) => t.hit(0, f, MARIMBA).hit(0, f * 0.5, WOOD, 0.5).air(0, 0.03, 900, 500, { loud: 0.5, rise: 0.1 })];
const album = (...notes: number[]): Recipe => [3.2, (t) => { t.crackle(0, 2.4, 26, 2500, 6000, 0.05); notes.forEach((f, i) => t.hit(0.05 + i * 0.045, f, KEYS, 1 - i * 0.1)); }];
const sticky = (f: number): Recipe => [1.2, (t) => t.air(0, 0.05, 5200, 3000, { loud: 0.5, rise: 0.1 }).hit(0.03, f, KALIMBA)];
const crumple = (many: number, long: number): Recipe => [long + 0.1, (t) => t.crackle(0, long, many, 1400, 6500)];

export const SOUNDS: Record<string, Recipe> = {
  // The bed, and whoever is in it
  him: [1.05, (t) => mumble(t, 0, [[0.13, 128], [0.1, 144], [0.17, 122], [0.12, 137], [0.26, 108]])], groan: [1.5, (t) => mumble(t, 0, [[0.5, 112], [0.2, 126], [0.62, 96]])], uphead: [0.6, (t) => mumble(t, 0, [[0.17, 132], [0.3, 176]])],
  pillow: [0.5, (t) => t.thump(0, 68, 0.8).air(0, 0.42, 700, 260, { wide: 1.6, rise: 0.12, loud: 1.4 }), 0.8], quilt: [0.75, (t) => t.air(0, 0.26, 1300, 2100, { rough: 0.012, wide: 1.6 }).air(0.22, 0.44, 1900, 900, { rough: 0.014, wide: 1.6 }), 0.5], towel: [0.45, (t) => t.air(0, 0.12, 700, 1700, { wide: 1.6 }).air(0.13, 0.26, 1500, 600, { rough: 0.02, wide: 1.6 }), 0.6],
  frame: [0.9, (t) => t.hit(0, 172, WOOD).creak(0.1, 0.62, 34, 68, 430, 0.5)], toes: [0.42, (t) => t.sing(0, 0.07, [620, 830]).sing(0.09, 0.07, [740, 990]).sing(0.18, 0.12, [880, 1240, 1100]), 0.45], hand: [0.2, (t) => t.thump(0, 120).air(0, 0.05, 1400, 900), 0.6], hi: [0.3, (t) => t.air(0, 0.06, 1500, 1000, { loud: 2, rise: 0.05 }).thump(0, 210, 0.5), 0.7],
  under: [1.25, (t) => { for (const [a, g] of [[0, 1], [0.34, 0.7], [0.6, 0.48], [0.79, 0.32], [0.92, 0.2], [1, 0.12]] as const) t.sing(a, 0.1, [205, 128, 104], { loud: g, rise: 0.03 }).air(a, 0.02, 1100, 700, { loud: g * 0.6, rise: 0.1 }); }],
  dust1: eep(980), dust2: eep(1240), dust3: eep(820), phone: [1.3, (t) => t.hit(0, 1318.5, MARIMBA).hit(0.12, 1975.5, MARIMBA, 0.8).hit(0.24, 1568, MARIMBA, 0.7), 0.6], rug: [0.6, (t) => t.air(0, 0.22, 420, 760, { wide: 1.6 }).air(0.24, 0.3, 700, 330, { wide: 1.6 }), 0.55], slipper: [0.4, (t) => t.air(0, 0.05, 900, 500, { loud: 1.4, rise: 0.05 }).thump(0, 150, 0.6).air(0.17, 0.05, 1100, 600, { loud: 1.1, rise: 0.05 }).thump(0.17, 175, 0.45), 0.7],
  // The window
  grille: [0.95, (t) => t.sing(0, 0.2, [300, 372], { over: [1, 0.12], roll: 13 }).sing(0.24, 0.62, [392, 420, 316], { over: [1, 0.12], roll: 11 }), 0.6], curtain: [0.8, (t) => { t.air(0, 0.6, 1200, 1800, { wide: 1.6, rough: 0.016 }); for (let i = 0; i < 6; i++) t.hit(0.03 + i * 0.075, 3100 + i * 90, GLASS, 0.07); }, 0.5], window: [0.7, (t) => t.hit(0, 1050, GLASS, 0.8).hit(0, 180, WOOD, 0.6).hit(0.13, 1050, GLASS, 0.55).hit(0.13, 180, WOOD, 0.4), 0.7],
  moon: [2.6, (t) => [1174.7, 1480, 1760, 2349.3].forEach((f, i) => t.sing(i * 0.11, 2.1, [f, f], { loud: 0.7 - i * 0.12, rise: 0.05, shake: 0.0012 })), 0.42], sun: [2.6, (t) => [392, 493.9, 587.3, 784].forEach((f, i) => t.sing(i * 0.06, 2.4, [f, f], { loud: 1 - i * 0.15, rise: 0.12 })), 0.5],
  switches: [0.12, (t) => t.hit(0, 1500, WOOD).hit(0.012, 2300, WOOD, 0.6), 0.55], clock: [1.4, (t) => { for (let i = 0; i < 13; i++) t.hit(i * 0.036, i % 2 ? 2093 : 1760, BELL, 0.5 + 0.5 * sin((i / 12) * PI)); }, 0.42], bedside: [0.8, (t) => t.hit(0, 238, WOOD).air(0.03, 0.16, 500, 900, { loud: 0.5 }).hit(0.2, 205, WOOD, 0.7).hit(0.24, 1864, GLASS, 0.24)],
  // Three letters, tuned: S, H, H is a G chord too
  S: plank(196), H1: plank(246.94), H3: plank(293.66), plank: [1.3, (t) => t.thump(0, 62, 1.3).hit(0, 131, WOOD, 1.1).hit(0.01, 98, MARIMBA, 0.8).hit(0.19, 156, WOOD, 0.5).hit(0.29, 147, WOOD, 0.25)],
  // The desk
  desk: [0.5, (t) => t.hit(0, 152, WOOD).thump(0, 80, 0.4).hit(0.15, 158, WOOD, 0.75)], note1: sticky(659.3), note2: sticky(784), note3: sticky(880), note4: sticky(987.8), note5: sticky(1174.7), lamp: [1.1, (t) => t.hit(0, 1700, WOOD, 0.7).sing(0.03, 0.95, [310, 262, 268], { shake: 0.09, rise: 0.02, over: [1, 0.3, 0.16] }), 0.55],
  computer: [0.62, (t) => t.sing(0, 0.1, [523.3, 523.3], { over: [1, 0, 0.24, 0, 0.08], rise: 0.05 }).sing(0.12, 0.1, [659.3, 659.3], { over: [1, 0, 0.24, 0, 0.08], rise: 0.05 }).sing(0.24, 0.3, [784, 784], { over: [1, 0, 0.24, 0, 0.08], rise: 0.03 }), 0.42], click: [0.09, (t) => t.hit(0, 1250, WOOD).hit(0.045, 1750, WOOD, 0.5), 0.45],
  chair: [0.95, (t) => t.air(0, 0.5, 3600, 1700, { wide: 0.9, loud: 0.8 }).thump(0.42, 88, 0.9).creak(0.5, 0.34, 60, 38, 720, 0.35), 0.7], fan: [1.5, (t) => { for (let i = 0; i < 4; i++) t.air(i * 0.33, 0.38, 260, 640 - i * 60, { loud: 1 - i * 0.2, wide: 1.1, rise: 0.5 }); }, 0.6],
  // The bin
  bin: [1.1, (t) => t.hit(0, 233, TIN).hit(0.09, 311, TIN, 0.35).hit(0.16, 290, TIN, 0.18).thump(0, 90, 0.6)], burp: [0.95, (t) => t.hit(0, 311, TIN, 0.4).sing(0.06, 0.62, [98, 128, 84, 66], { over: [1, 0.8, 0.9, 0.6, 0.35, 0.2], roll: 15, rise: 0.08 }).hit(0.78, 262, TIN, 0.35), 0.8], unfold: crumple(46, 0.5), crumb0: crumple(20, 0.24), crumb1: crumple(16, 0.2), crumb2: crumple(14, 0.18), crumb3: crumple(20, 0.26), crumb4: crumple(15, 0.2), crumb5: crumple(13, 0.17), eaten: crumple(30, 0.3),
  // The wall
  lights: [1.3, (t) => [2093, 2637, 3136, 2349, 3520].forEach((f, i) => t.hit(i * 0.075, f, GLASS, 0.9 - i * 0.12)), 0.4], rickety: [1, (t) => { for (const [a, f] of [[0, 196], [0.16, 174], [0.29, 196], [0.4, 174], [0.49, 196], [0.56, 174]] as const) t.hit(a, f, WOOD, 1 - a); t.hit(0.18, 2217, GLASS, 0.18).hit(0.44, 2349, GLASS, 0.14); }], routewise: [0.55, (t) => { for (const [a, l] of [[0, 0.11], [0.17, 0.26]] as const) t.sing(a, l, [440, 440], { over: [1, 0.5, 0.3, 0.12], rise: 0.06 }).sing(a, l, [554.4, 554.4], { over: [1, 0.5, 0.3, 0.12], rise: 0.06 }); }, 0.42], sentosa: [2.8, (t) => t.hit(0, 1568, BELL).hit(0, 1572, BELL, 0.6).hit(0, 420, WOOD, 0.3), 0.55],
  basket: [0.7, (t) => t.creak(0, 0.5, 48, 90, 1150, 0.7).air(0.06, 0.4, 1200, 1900, { rough: 0.02, loud: 0.4 }), 0.55], bat: [1.05, (t) => { t.hit(0, 520, [[1, 1, 0.05], [2.2, 0.7, 0.03], [0.3, 0.7, 0.05]]).air(0, 0.012, 2500, 1500, { loud: 1.2, rise: 0.1 }); for (const [a, g] of [[0.42, 0.4], [0.68, 0.24], [0.85, 0.14]] as const) t.hit(a, 330, WOOD, g); }], shoes: [0.42, (t) => t.sing(0, 0.13, [880, 1420, 1180], { over: [1, 0.35, 0.2], rise: 0.2 }).sing(0.19, 0.12, [980, 1580, 1290], { over: [1, 0.35, 0.2], rise: 0.2 }), 0.35], carton: [0.5, (t) => t.thump(0, 118).air(0, 0.07, 620, 380, { loud: 1.6, rise: 0.06 }).air(0.17, 0.09, 900, 500, { loud: 0.8, rise: 0.1 })],
  // The shelf
  shelf: [0.6, (t) => t.thump(0, 104).hit(0, 262, WOOD, 0.4).thump(0.12, 118, 0.55).thump(0.2, 130, 0.3)], page: [0.62, (t) => { for (let i = 0; i < 13; i++) t.air(i * 0.03 * (1 - i * 0.022), 0.028, 2600 + i * 170, undefined, { loud: 0.4 + i * 0.03, rise: 0.15 }); t.air(0.4, 0.16, 1700, 3400, { loud: 1, rise: 0.6 }); }, 0.55], plant: [0.8, (t) => t.crackle(0, 0.32, 34, 2600, 6000, 0.7).sing(0.42, 0.09, [430, 1080], { loud: 0.9, rise: 0.05 }).sing(0.56, 0.07, [560, 1320], { loud: 0.5, rise: 0.05 }), 0.5],
  globe: [1.7, (t) => { let a = 0; for (let i = 0; i < 19; i++) { t.hit(a, 940 + (i % 3) * 60, WOOD, 0.9 - i * 0.03); a += 0.026 * 1.115 ** i; } t.air(0, 0.9, 900, 380, { loud: 0.2, wide: 1.4, rise: 0.1 }); }, 0.5], worm: [0.62, (t) => { for (let i = 0; i < 4; i++) t.crackle(i * 0.14, 0.06, 9, 1500, 3600).hit(i * 0.14, 420 - i * 12, WOOD, 0.25); }, 0.5],
  // The records: four covers, four chords
  sleeve0: album(130.8, 329.6, 392, 493.9, 587.3), sleeve1: album(146.8, 293.7, 370, 440, 659.3), sleeve2: album(123.5, 293.7, 370, 440, 587.3), sleeve3: album(164.8, 293.7, 392, 493.9, 740),
  amp: [0.95, (t) => t.hit(0, 1350, WOOD, 0.4).thump(0.02, 84).sing(0.06, 0.8, [100, 100], { over: [0.5, 0.6, 0.3, 0.3, 0.1, 0.16], rise: 0.1, loud: 0.16 }), 0.7], spider: [1.2, (t) => [1568, 1318.5, 1174.7, 987.8].forEach((f, i) => t.hit(i * 0.085, f, KALIMBA, 0.9 - i * 0.13)), 0.4], guitar: [1.6, (t) => { t.hit(0, 98, [[1, 1, 0.1], [2.05, 0.8, 0.07], [3.9, 0.4, 0.05]], 1.2).air(0, 0.02, 1500, 800, { loud: 0.4, rise: 0.1 }); for (const f of CHORDS[0]!) t.hit(0.02, f, KEYS, 0.09); }],
  birds: [2.3, (t) => { for (const [a, f] of [[0, 2700], [0.13, 3100], [0.24, 2800], [0.95, 3300], [1.05, 2900], [1.16, 3400], [1.27, 3000], [1.95, 2600], [2.08, 3000]] as const) t.sing(a, 0.09, [f, f * 1.22, f * 0.94], { rise: 0.3, loud: a > 0.9 && a < 1.5 ? 0.55 : 1 }); }, 0.26],
};
/** Things that share a sound with something else */
const ALIKE: Record<string, string> = { quilt2: 'quilt', rub: 'hand', up: 'quilt', web: 'spider', lid: 'bin', binback: 'bin', H2: 'H1', H4: 'H3' };
export const known = (id: string) => (SOUNDS[id] ? id : ALIKE[id] ?? (/^eaten\d/.test(id) ? 'eaten' : /^cover-/.test(id) ? 'page' : null));
export function render(id: string): Float32Array { const [long, make, loud = 1] = SOUNDS[id]!, t = new Tape(long, [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 9973); make(t); for (let i = 0; i < t.d.length; i++) t.d[i] = tanh(t.d[i]! * 0.7); return level(t.d, 0.6 * loud); }
/** The room itself: what comes back off the walls. Browsers insist that this one is made at the speaker's own rate. */
export function walls(rate: number, long = 1.5): [Float32Array, Float32Array] { return [3, 8].map((seed) => { const r = dice(seed), d = new Float32Array(round(long * rate)); let s = 0; for (let i = 0; i < d.length; i++) { const t = i / rate; s += (r() * 2 - 1 - s) * (0.5 * exp(-t * 2.4) + 0.06); d[i] = s * exp(-t * 4.6) * min(1, t / 0.012); } return d; }) as [Float32Array, Float32Array]; }
