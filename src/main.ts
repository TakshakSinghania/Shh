import '@fontsource-variable/shantell-sans/full.css';
import './style.css';
import { wave, type P } from './pen.ts';
import { Stage, Thing, type Cam, type Mood } from './stage.ts';
import { bed, letters } from './bed.ts';
import { bin, desk, posters } from './desk.ts';
import { corner, guitar, LOOP, shelf, shell, SERIES, STRINGS, NUT, BRIDGE } from './shelf.ts';
import { CHORDS, known } from './foley.ts';
import { mute, play, pluck, wakeSound } from './sound.ts';
import { DARES, EATEN_SAYS, INNOCENT, PLOTS, SAYS } from './words.ts';

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!, { min, max, abs, sin, hypot, floor, PI, exp } = Math;
const clamp = (n: number, a = 0, b = 1) => min(b, max(a, n)), ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10), mix = (a: number, b: number, t: number) => a + (b - a) * t;
const quiet = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => quiet.matches, root = document.documentElement, GUITAR = -1040;

/* ---- the walk: where you stop, what is lit there, and who is talking ---- */
type Stop = { id: string; at: number; box: [number, number, number, number]; tall?: [number, number, number, number]; light: [number, number, number]; who?: string; time: number };
const STOPS: Stop[] = [
  { id: 'shh', at: 0, box: [-960, -1440, 1300, 220], tall: [70, -1760, 990, 240], light: [0, 0, 0], time: 192 },
  { id: 'him', at: 1.9, box: [230, -800, 960, -110], light: [600, -440, 330], who: 'pillow', time: 205 },
  { id: 'computer', at: 3.9, box: [2300, -1080, 3400, -370], light: [2790, -750, 520], who: 'computer', time: 244 },
  { id: 'bin', at: 5.9, box: [3540, -1010, 4200, 40], light: [3890, -480, 520], who: 'bin', time: 281 },
  { id: 'wall', at: 7.9, box: [4470, -1290, 5990, -450], tall: [4480, -1240, 5980, -480], light: [5230, -850, 850], time: 322 },
  { id: 'shelf', at: 9.9, box: [6150, -1440, 7230, 20], light: [6740, -680, 760], who: 'worm', time: 368 },
  { id: 'guitar', at: 11.9, box: [GUITAR + LOOP - 300, -640, GUITAR + LOOP + 300, 10], light: [GUITAR + LOOP + 30, -350, 360], who: 'guitar', time: 411 },
  { id: 'hi', at: 14, box: [LOOP - 960, -1440, LOOP + 1300, 220], tall: [LOOP + 150, -1780, LOOP + 1200, 640], light: [0, 0, 0], time: 420 },
];
const END = STOPS[7]!.at, REST = 0.5, WAKE = STOPS[6]!.at + 0.72, sections = STOPS.map((s) => $('#' + s.id));

/* ---- everybody ---- */
let tall = innerWidth / innerHeight < 0.9; const room = () => [...shell(), ...letters(tall ? 110 : -880, tall ? -1000 : -640, tall ? [2.7, 4.2] : [4.7, 4.5], tall ? 20 : 26), ...bed(), ...desk(), ...bin(), ...posters(), ...shelf(), ...corner(), ...guitar(GUITAR)];
let all: Thing[] = [], by: Record<string, Thing> = {}; const amps = STRINGS.map(() => 0);
const gather = () => {
  all = room(); by = Object.fromEntries(all.map((t) => [t.id, t])); for (const [id, near] of [['rug', 0.05], ['slipper', 0.09], ['phone', 0.04], ['shoes', 0.05], ['bat', 0.03], ['basket', 0.03]] as const) by[id]!.near = near; if (tall) for (const id of ['window', 'grille', 'moon', 'sun', 'switches']) if (by[id]) by[id]!.x += 110;
  // Strings that really shake
  by.strings!.live = (p) => STRINGS.forEach((s, i) => { const a = amps[i]!, h = BRIDGE - NUT; if (a < 0.02) return void p.stroke([[s * 0.92, NUT], [s, BRIDGE]], { w: 2, wob: 0.2 }); for (const k of [-1, 0.2, 1]) p.stroke(Array.from({ length: 9 }, (_, j) => [s + sin((j / 8) * PI) * a * 11 * k * sin(now / 23 + i), NUT + (h * j) / 8] as P), { w: 1.6, wob: 0.2 }); });
};

/* ---- state ---- */
let now = 0, last = 0, born = 0, at = 0, W = 1, H = 1, stop = 0, day = 0, woke = 0, there = 0, up = false, noise = 0, hush = 0, ride: { from: number; to: number; t: number; long: number } | null = null, beat = 0, unlit = false, solved = false, plucks = 0, eaten = -1, cough = 0, full = 0, reading = '', onText = false;
const cam: Cam = { x: 0, y: 0, s: 0.5 }, torch = { x: 300, y: -900, r: 0, vx: 0, vy: 0 }, mouse = { x: 0, y: 0, on: false, moved: 0 }, off = { x: -72, y: 21 };
const place = (x: number, y: number): P => [(x - cam.x) * cam.s + W / 2, (y - cam.y) * cam.s + H / 2], spot = (x: number, y: number): P => [(x - W / 2) / cam.s + cam.x, (y - H / 2) / cam.s + cam.y];
/** Things near the seam exist twice; this is the one on screen */
const seen = (t: Thing) => t.x + (cam.x - t.x > LOOP / 2 ? LOOP : 0);

/** Where the camera stands for a stop: beside the words on a wide screen, above them on a tall one */
function frame(s: Stop): Cam {
  const whole = s.id === 'shh' || s.id === 'hi', [x0, y0, x1, y1] = (tall && s.tall) || (H < 520 && s.id === 'hi' ? [LOOP - 960, -1470, LOOP + 1150, -260] : s.box), v = whole ? [0, 0, W, H] : tall ? [W * 0.03, H * 0.09, W * 0.97, H * 0.57] : [W * 0.395, H * 0.1, W * 0.975, H * 0.96], k = min((v[2]! - v[0]!) / (x1 - x0), (v[3]! - v[1]!) / (y1 - y0));
  return { s: k, x: (x0 + x1) / 2 - ((v[0]! + v[2]!) / 2 - W / 2) / k, y: (y0 + y1) / 2 - ((v[1]! + v[3]!) / 2 - H / 2) / k };
}
function walk(p: number) {
  let i = 0; while (i < STOPS.length - 2 && p > STOPS[i + 1]!.at - REST) i++; const a = STOPS[i]!, b = STOPS[i + 1]!, from = a.at + (i ? REST : 0.25), to = b.at - (b.id === 'hi' ? 0.75 : REST), raw = clamp((p - from) / (to - from)), t = calm() ? Number(raw > 0.5) : ease(raw), A = frame(a), B = frame(b), far = min(1, abs(B.x - A.x) / 2200), hop = calm() ? 0 : sin(PI * t);
  const push = calm() ? 1 : 1 + 0.035 * clamp((p - (raw < 0.5 ? a.at : b.at)) * 1.2, -1, 1) * (1 - hop); cam.s = exp(mix(Math.log(A.s), Math.log(B.s), t)) * (1 - 0.26 * hop * far) * push; cam.x = mix(A.x, B.x, t); cam.y = mix(A.y, B.y, t) - hop * far * 60;
  return { i: raw > 0.5 ? i + 1 : i, t, a, b };
}

/* ---- being poked, startled and told to be quiet ---- */
const say = $('#say'); let saying: { t: Thing; until: number } | null = null; const count: Record<string, number> = {};
function speak(t: Thing, text: string, long = 2600) { say.style.width = ''; say.textContent = text; const lines = document.createRange(); lines.selectNodeContents(say); const wide = max(...[...lines.getClientRects()].map((r) => r.width)); say.style.width = `calc(${Math.ceil(wide) + 3}px + 2em)`; say.classList.add('on'); saying = { t, until: now + long }; t.talk = now + min(long, 1500); }
function shove(t: Thing, hard = 1) { if (calm() || !t.springy) return; const big = t.reach > 900 ? 0.15 : t.id === 'shelf' || t.id === 'desk' ? 0 : 1; t.vt += (Math.random() < 0.5 ? -1 : 1) * 0.9 * hard * big; t.vy -= 260 * hard * big; }
function loud(n: number) { if (up) return; noise += n; if (noise < 1) return; noise = 0.55; hush = now + 2300; for (const t of all) t.talk = 0; speak(by.him!, '…five more minutes…', 2200); by.him!.vt += 0.35; play('groan', 1, 0.15); }
function poke(t: Thing) { const lines = up && INNOCENT[t.id] ? [INNOCENT[t.id]!] : SAYS[t.id]; t.poked = now + 620; shove(t); play(t.id, 1, 0, aside(t)); if (lines) { count[t.id] = (count[t.id] ?? -1) + 1; speak(t, lines[count[t.id]! % lines.length]!); } loud(0.3); }
const nearest = (x: number, y: number) => { const [wx, wy] = spot(x, y); let best: Thing | null = null, d = 190; for (const t of all) { if (!SAYS[t.id] || t.hidden || (up && t.id !== 'uphead' && !INNOCENT[t.id])) continue; const q = hypot(seen(t) + t.face[0] - wx, t.y + t.face[1] - wy) - (t.id === 'dust1' || t.id === 'dust2' || t.id === 'dust3' || t.id === 'spider' ? -90 : 0); if (q < d) { d = q; best = t; } } return best; };

/* ---- touching things: everything sounds like what it is made of ---- */
const aside = (t: Thing) => clamp(((seen(t) + t.face[0] - cam.x) * cam.s) / W, -0.5, 0.5), LOOSE = /^(lamp|globe|basket|bat|shoes|carton|slipper|phone|towel|toes|note\d|sleeve\d|crumb\d|eaten\d|S|H\d)$/;
/** What is drawn at this spot. The smallest thing wins, because small things stand in front of big ones. */
function under(x: number, y: number) {
  const [wx, wy] = spot(x, y); let best: Thing | null = null, size = 1e9;
  for (const t of all) { if (t.hidden || !t.box || !known(t.id)) continue; const a = wx - seen(t) - t.dx - t.pivot[0], b = wy - t.y - t.dy - t.pivot[1], c = Math.cos(t.turn), s = sin(t.turn), u = (a * c + b * s) / t.sx + t.pivot[0], v = (b * c - a * s) / t.sy + t.pivot[1], [x0, y0, x1, y1] = t.box, q = (x1 - x0) * (y1 - y0) * t.sx * t.sy; if (q < size && u > x0 && u < x1 && v > y0 && v < y1) { best = t; size = q; } }
  return best;
}
/** The curtains and the pigeon are one drawing, and only one of them coos */
const voice = (t: Thing, x: number, y: number) => { if (t.id !== 'grille' && t.id !== 'window') return t.id; const g = by.grille!, [wx, wy] = spot(x, y); return hypot(seen(g) + g.face[0] - wx, g.y + g.face[1] - wy) < 110 ? 'grille' : t.id === 'window' ? 'window' : 'curtain'; };
function touch(x: number, y: number) {
  const t = under(x, y), near = nearest(x, y), id = t && voice(t, x, y), talks = (q: Thing) => !!SAYS[q.id] && (!up || q.id === 'uphead' || !!INNOCENT[q.id]);
  if (id === 'grille') return poke(by.grille!); if (t && t.id !== 'grille' && talks(t)) return poke(t); if (near && near.id !== 'grille' && (!t || known(near.id) === known(t.id))) return poke(near); if (!t) return;
  play(id!, 1, 0, aside(t)); if (LOOSE.test(t.id) && !(up && /^(S|H\d)$/.test(t.id))) shove(t, 0.7); loud(0.15);
}
let over: string | null = null, brushed = -1e4; const rested: Record<string, number> = {};
/** Passing the pointer over something is a touch too, only a quiet one */
function pass(e: PointerEvent) {
  const el = e.target as HTMLElement, skip = ride || onText || !el.closest || el.closest('a, button:not(.hot), header'), t = skip ? null : el.dataset.hot === 'him' ? by.him! : under(e.clientX, e.clientY), id = t && voice(t, e.clientX, e.clientY); if (id === over) return; over = id;
  if (!id || !t || (id === 'guitar' && stop === 6) || now - brushed < 130 || now - (rested[id] ?? -1e4) < 1600) return; rested[id] = brushed = now; play(id, 0.2, 0, aside(t));
}

/* ---- the computer's button ---- */
const hint = $('#hint');
function nudge(dx: number, dy: number) {
  if (solved) return; off.x = clamp(off.x + dx, -176, 176); off.y = clamp(off.y + dy, -58, 58); by.guides!.hidden = false;
  if (hypot(off.x, off.y) < 5) { off.x = off.y = 0; solved = true; by.button!.poked = now + 900; shove(by.computer!, 0.5); for (const [i, f] of [392, 493.88, 587.33].entries()) pluck(f, 0.8, i * 0.09); hint.textContent = 'That’s it. Nobody touch anything. Good night.'; $('#computer h2').textContent = 'Oh, that’s lovely.'; setTimeout(() => { by.guides!.hidden = true; }, 1200); return; }
  hint.textContent = abs(off.x) + abs(off.y) < 18 ? 'So close. Breathe.' : abs(off.x) > abs(off.y) * 1.4 ? (off.x > 0 ? 'Left a bit.' : 'Right a bit.') : off.y > 0 ? 'Up a bit.' : 'Down a bit.';
}
const knob = $('[data-hot="button"]'); let held: P | null = null;
knob.addEventListener('pointerdown', (e) => { wakeSound(); play('click'); held = [e.clientX, e.clientY]; knob.setPointerCapture(e.pointerId); }); knob.addEventListener('pointermove', (e) => { if (!held) return; nudge((e.clientX - held[0]) / cam.s, (e.clientY - held[1]) / cam.s); held = [e.clientX, e.clientY]; }); for (const n of ['pointerup', 'pointercancel'] as const) knob.addEventListener(n, () => { held = null; if (!solved) by.guides!.hidden = true; });
knob.addEventListener('keydown', (e) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, P>)[e.key]; if (d) { e.preventDefault(); nudge(d[0] * (abs(off.x) < 8 ? 2 : 8), d[1] * (abs(off.y) < 8 ? 2 : 6)); } });

/* ---- the bin gives one back ---- */
const spit = () => { if (cough) return; for (let i = 0; i < 5; i++) by['eaten' + i]!.hidden = true; eaten = (eaten + 1) % 5; cough = now; by.bin!.poked = now + 700; shove(by.bin!, 0.8); play('burp'); play('unfold', 0.8, 0.62); $('#taste').textContent = EATEN_SAYS[eaten]!; $('#cough').textContent = eaten === 4 ? 'Start again' : 'Another'; loud(0.12); if (calm()) { const e = by['eaten' + eaten]!; e.hidden = false; e.sx = e.sy = 1.42; cough = 0; } }; $('#cough').addEventListener('click', spit);

/* ---- the bookworm tells you the plot ---- */
const picks = $('#picks'); for (const s of SERIES) { const b = document.createElement('button'); b.type = 'button'; b.textContent = PLOTS[s.id]![0]; b.dataset.id = s.id; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => read(s.id)); picks.append(b); }
function read(id: string) { if (reading) by['cover-' + reading]!.hidden = true; reading = id; const t = by['cover-' + id]!, s = SERIES.find((q) => q.id === id)!; t.hidden = false; t.x = tall ? 6440 : 6300; t.born = now; t.from = [6750 + s.x + (s.n * s.w) / 2, s.y - 100]; $('#plot').textContent = PLOTS[id]![1]; for (const b of picks.children) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.id === id)); by.worm!.talk = now + 2200; play('page'); }

/* ---- the guitar, and what happens if you play it ---- */
let chord = 0, way = 0, prev = 0, picked = -1e4; const swept = new Set<number>();
/** Every brush across the strings, there or back, is the next chord of the song */
function fret(i: number) { const d = Math.sign(i - prev); if (swept.size > 3 && (now - picked > 380 || (d && d !== way))) { chord = (chord + 1) % CHORDS.length; swept.clear(); } if (d) way = d; prev = i; picked = now; swept.add(i); return CHORDS[chord]![i]!; }
function pick(i: number, hard = 1, after = 0) { amps[i] = max(amps[i]!, hard); pluck(fret(i), hard, after, i); by.strings!.beat = -1; const d = by.guitar!; d.talk = now + 260; if (!calm()) d.vt += (i - 2.5) * 0.02; if (up) return; plucks++; if (plucks % 6 === 0) $('#dare').textContent = DARES[min(DARES.length - 1, plucks / 6 - 1)]!; if (plucks === 10) for (const id of ['amp', 'spider']) by[id]!.poked = now + 700; if (plucks >= 28) strum(); }
/** All six, the way a thumb does it */
function sweep(hard: number) { chord = 0; swept.clear(); picked = now; STRINGS.forEach((_, i) => { pluck(CHORDS[0]![i]!, hard * (1 - i * 0.05), i * 0.034, i); setTimeout(() => { amps[i] = 1.8; }, i * 34); }); }
function strum() { if (up || ride) return; wakeSound(); sweep(1.15); setTimeout(() => { wake(); go(END, 2600, 700); }, 200); }
$('#strum').addEventListener('click', strum);
function wake() {
  if (up) return; up = true; woke = now; hush = 0; noise = 0; say.classList.remove('on'); saying = null; if (at < WAKE + 0.3 && now - picked > 700) sweep(0.8);
  for (const t of all) if (abs(seen(t) - cam.x) < 2600 && t.face[1]) { t.poked = now + 900; shove(t, 0.9); }
}
function doze() { up = false; saying = null; say.classList.remove('on'); day = there = 0; plucks = 0; for (const id of ['S', 'H1', 'H2', 'H3', 'H4', 'line']) { const t = by[id]!; t.dx = t.dy = t.turn = t.vt = t.vy = 0; } swap(false); by.line!.hidden = false; $('#dare').textContent = DARE; dawn(false); }
const bedtime = $<HTMLAnchorElement>('#wake'), dawn = (d: boolean) => { if (root.classList.contains('day') === d) return; root.classList.toggle('day', d); bedtime.hash = d ? '#shh' : '#hi'; bedtime.textContent = d ? 'Let him sleep' : 'Wake him up'; };
const DARE = $('#dare').textContent!, swap = (awake: boolean) => { for (const id of ['up', 'uphead', 'rub', 'hi', 'quilt2', 'sun']) by[id]!.hidden = !awake; for (const id of ['him', 'hand', 'quilt', 'moon']) by[id]!.hidden = awake; };

/* ---- getting about ---- */
function go(to: number, long = 1200, wait = 0) { if (calm()) { scrollTo(0, to * H); return; } ride = { from: scrollY / H, to, t: now + wait, long }; }
for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) a.addEventListener('click', (e) => { const i = STOPS.findIndex((s) => '#' + s.id === a.hash); if (i < 0) return; e.preventDefault(); wakeSound(); const d = abs(STOPS[i]!.at - at); if (i === 0 && up) play('switches'); go(STOPS[i]!.at, 900 + d * 170); const el = sections[i]!.querySelector<HTMLElement>('a, button'); if (a.classList.contains('skip') || i === 7) setTimeout(() => el?.focus({ preventScroll: true }), calm() ? 60 : 1000 + d * 170); });
for (const n of ['wheel', 'touchstart', 'keydown'] as const) addEventListener(n, (e) => { if (ride && !(e instanceof KeyboardEvent && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key))) ride = null; }, { passive: true });
sections.forEach((s, i) => s.addEventListener('focusin', () => { if (abs(STOPS[i]!.at - at) > 0.45 && !ride) go(STOPS[i]!.at, 900); }));
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !held) pass(e); const was: P = [mouse.x, mouse.y]; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = e.pointerType === 'mouse' || mouse.on; mouse.moved = now; if (stop === 6 && at < WAKE && !held) { const g = GUITAR + LOOP, [a, y] = spot(...was), [b] = spot(e.clientX, e.clientY); if (y > -960 && y < BRIDGE + 30 && (e.pointerType === 'mouse' || e.pressure > 0)) { const hit = [0, 1, 2, 3, 4, 5].filter((i) => (a - g - STRINGS[i]!) * (b - g - STRINGS[i]!) < 0); if (b < a) hit.reverse(); hit.forEach((i, k) => pick(i, clamp(abs(b - a) / 60, 0.45, 1), k * 0.016)); } } }, { passive: true });
document.addEventListener('pointerleave', () => { mouse.on = false; });
addEventListener('pointerdown', (e) => { wakeSound(); if (e.pointerType !== 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.moved = now; } }, { passive: true }); for (const n of ['pointerup', 'keydown'] as const) addEventListener(n, wakeSound, { passive: true });
addEventListener('click', (e) => { const el = e.target as HTMLElement; if (el.dataset.hot === 'him') return poke(by.him!); if (el.closest('a, button')) return; const [wx, wy] = spot(e.clientX, e.clientY), s = stop === 5 && SERIES.find((q) => wx > 6750 + q.x && wx < 6750 + q.x + q.n * q.w && wy > q.y - 210 && wy < q.y); if (s) return read(s.id); if (stop === 4) { const link = [...document.querySelectorAll<HTMLAnchorElement>('#wall li a')][[4720, 5230, 5740].findIndex((x) => abs(wx - x) < 215)]; if (link && wy < -520 && wy > -1200) { play(link.textContent!.toLowerCase()); return link.click(); } } if (el.dataset.hot === 'strings' && e.detail) { const i = STRINGS.reduce((b, q, k) => (abs(wx - GUITAR - LOOP - q) < abs(wx - GUITAR - LOOP - STRINGS[b]!) ? k : b), 0); if (abs(wx - GUITAR - LOOP) < 60) return pick(i); } touch(e.clientX, e.clientY); });
const sound = $('#sound'); sound.addEventListener('click', () => { const on = sound.getAttribute('aria-pressed') !== 'true'; sound.setAttribute('aria-pressed', String(on)); mute(!on); });

/* ---- one frame ---- */
let stage: Stage; const monitor = $('#monitor'), screen = $('#screen'), clock = $('#monitor time'), bars = [...monitor.querySelectorAll('i')], hots = [...document.querySelectorAll<HTMLElement>('.hot')], HOT: Record<string, () => [number, number, number, number]> = { him: () => [446, -575, 286, 270], button: () => [2720 + off.x - 84, -676 + off.y - 38, 168, 76], strings: () => [GUITAR + LOOP - 120, -960, 240, 800] };
function size() {
  W = root.clientWidth; H = $('#room').clientHeight; stage.size(); document.body.style.height = `${(END + 1) * H}px`; const t = W / H < 0.9; if (t !== tall) { tall = t; const shown = up; gather(); if (shown) { swap(true); woke = there = -1e5; } }
}
const mood = (t: Thing): Mood => { const [fx, fy] = [seen(t) + t.face[0] + t.dx, t.y + t.face[1] + t.dy], [mx, my] = mouse.on ? spot(mouse.x, mouse.y) : [torch.x, torch.y], d = hypot(mx - fx, my - fy) + 120, k = now / 1000 + t.phase; return { look: [clamp((mx - fx) / d, -1, 1), clamp((my - fy) / d, -1, 1)], blink: !calm() && wave(k * 1.7, 5) > 0.9, t: calm() ? 1.2 : k, awake: t.awake, poked: now < t.poked ? 1 : 0, talk: !calm() && now < t.talk }; };
function tick(time: number) {
  requestAnimationFrame(tick); const dt = min(0.033, (time - last) / 1000 || 0.016); last = now = time; if (!born) born = now; const age = (now - born) / 1000, still = calm();
  if (ride && now > ride.t) { const t = clamp((now - ride.t) / ride.long); scrollTo({ top: mix(ride.from, ride.to, t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2) * H, behavior: 'instant' }); if (t === 1) ride = null; }
  const want = clamp(scrollY / H, 0, END); at = still || abs(want - at) > 3 ? want : at + (want - at) * (1 - exp(-dt * 9)); const w = walk(at); stop = w.i; const S = STOPS[stop]!, trio = tall && stop === 4, arrived = still ? Number(abs(at - S.at) < 0.95) : ease(clamp((0.92 - abs(at - S.at)) / 0.42));
  if (at > WAKE) wake(); else if (up && !ride && at < WAKE - 0.25) doze(); else if (up && ride && ride.to < WAKE && at < WAKE) doze();

  // Morning
  if (up && !there && at > END - 0.7) there = now; const m = up ? (now - woke) / 1000 : 0, n = there ? (now - there) / 1000 : -1; let shock = 0;
  if (up) {
    shock = still || m > 6 ? 0 : max(0, m) * 3400; day = still || m > 1.7 ? 1 : 0; dawn(still || m > 0.55); if (there && (n > 0.35 || still) && by.up!.hidden) { swap(true); const said = by.uphead!; setTimeout(() => { if (up && at > END - 1) speak(said, 'Whatever the bin told you, it’s true.', 4200); }, still ? 400 : 3000); if (!still) { for (const id of ['up', 'uphead', 'hi', 'rub']) { by[id]!.sy = 0.4; by[id]!.poked = now + 900; } play('quilt2'); setTimeout(() => { if (up) play('birds'); }, 2500); } }
    const drop = (t: Thing, start: number, to: number, turn: number, side: number) => { const k = !there ? 0 : still ? 9 : max(0, n - start), f = min(to, 0.5 * 3800 * k * k), hit = Math.sqrt((2 * to) / 3800), after = max(0, k - hit); t.dy = f - (after ? abs(sin(after * 9)) * 60 * exp(-after * 5) : 0); t.turn = turn * ease(clamp(k / hit)); t.dx = side * ease(clamp(k / hit)); if (after && !t.poked) { t.poked = 1; play(t.id === 'line' ? 'slipper' : 'plank', t.id === 'S' ? 1.2 : 0.8); for (const q of all) if (abs(seen(q) - LOOP) < 1600 && q !== t) shove(q, 0.35); } if (!k) t.poked = 0; };
    const base = tall ? 1000 : 640; drop(by.S!, 0.8, base - (tall ? 127 : 222), 1.5, tall ? 0 : 50); drop(by.line!, 1.1, 480, 0.16, 0); by.line!.hidden = n > 1.55 || still; drop(by.H4!, 1.45, base - 10, 1.45, 60);
    const k = !there ? 0 : still ? 1 : clamp((n - 2.1) / 0.55), hop = sin(k * PI) * 90; for (const id of ['H1', 'H2', 'H3']) { const t = by[id]!; t.dx = ease(k) * (tall ? -90 : 210); t.dy = ease(k) * (tall ? 110 : 0) - hop; t.turn = still ? 0 : there ? sin(n * 9) * 0.03 * exp(-n * 0.9) : 0; }
    for (const id of ['up', 'uphead', 'hi', 'rub']) { const t = by[id]!; t.sy += (1 - t.sy) * (1 - exp(-dt * 11)); if (id !== 'uphead') continue; t.dy = (1 - t.sy) * 300; } by.hi!.turn = still ? 0 : sin(now / 170) * 0.16 * clamp(1.4 - wave(now / 2600, 2)); by.uphead!.turn = still ? 0 : sin(now / 900) * 0.03;
  }

  // The torch: yours if you have a mouse, otherwise it looks around by itself, never stopping on the words
  const tour: P[] = tall ? [[300, -1330], [620, -430], [780, -1330], [620, -430]] : [[-650, -1130], [620, -430], [1150, -340], [330, -960], [-1300, -250], [620, -430]], q = tour[still ? 1 : floor(age / 2.1) % tour.length]!, by_hand = mouse.moved > 0 && (mouse.on || now - mouse.moved < 2600), aim: P = by_hand ? spot(mouse.x, mouse.y) : stop === 0 ? q : [S.light[0], S.light[1]], pull = still ? 1 : 1 - exp(-dt * (by_hand ? 16 : 3.4));
  if (abs(aim[0] - torch.x) > 4000) torch.x = aim[0]; torch.x += (aim[0] - torch.x) * pull; torch.y += (aim[1] - torch.y) * pull; const reach = (tall ? min(W * 0.24, by_hand ? W : H * 0.12) : min(W, H * 1.6) * 0.145) / cam.s, words = arrived > 0.6 && stop > 0 && stop < 7 && (tall ? mouse.y > H * 0.58 : mouse.x < W * 0.38), wantR = (up && m > 0.4) || (onText = words) ? 0 : clamp((age - 1.9) / 0.6) * reach * (by_hand || stop === 0 ? 1 : 0); torch.r += (wantR - torch.r) * (1 - exp(-dt * 9));
  const lx = S.light[0], band = 95 / cam.s ** 0.55, lights = [torch.x, torch.y, torch.r, band, lx, S.light[1], (trio ? 430 : S.light[2]) * arrived, band * (trio ? 0.7 : 1.3), GUITAR + LOOP, -420, shock, 420, trio ? 4740 : 2720, trio ? -840 : -700, trio ? 400 * arrived : stop === 2 || stop === 1 ? 330 : 0, trio ? band * 0.7 : 150, 2720 + LOOP, 0, 0, 1, trio ? 5720 : GUITAR, trio ? -840 : -420, trio ? 400 * arrived : shock, trio ? band * 0.7 : 420];

  // Everybody: springs, waking up when the light finds them
  noise = max(0, noise - dt * 0.13); const quietNow = now < hush;
  for (const t of all) {
    if (t.springy && (t.vt || t.vy || t.turn || t.dy) && !(up && /^(S|H\d)$/.test(t.id)) && !['uphead', 'hi'].includes(t.id)) { t.vt += (-t.turn * 170 - t.vt * 6.5) * dt; t.turn += t.vt * dt; t.vy += 1900 * dt; t.dy += t.vy * dt; if (t.dy >= 0) { t.dy = 0; t.vy = t.vy > 60 ? -t.vy * 0.32 : 0; } if (abs(t.vt) + abs(t.turn) < 0.002) t.vt = t.turn = 0; }
    if (!t.live || abs(seen(t) - cam.x) > W / cam.s) continue; const [fx, fy] = [seen(t) + t.face[0], t.y + t.face[1]], lit = hypot(fx - torch.x, fy - torch.y) < torch.r * 1.05 || (S.light[2] * arrived > 60 && hypot(fx - lx, fy - S.light[1]) < S.light[2] * arrived * 1.02), was = t.awake;
    t.awake = quietNow || (t.id === 'computer' && solved && now > by.button!.poked + 1200) ? 0 : now < t.poked || now < t.talk ? 1 : up ? 0 : lit || t.id === S.who && arrived > 0.5 ? 1 : 0; if (!was && t.awake && !still && t.id !== 'computer') t.vy -= 70;
  }
  by.line!.hidden = up ? by.line!.hidden : at > 1.35 && at < WAKE; for (const id of ['rug', 'slipper', 'phone']) by[id]!.hidden = tall && up;
  by.quilt!.sy = by.quilt2!.sy = by.him!.sy = still ? 1 : 1 + sin(now / 1000 * 1.6) * 0.012; Object.assign(by.button!, { dx: off.x, dy: off.y }); const near = up || plucks > 2; by.towel!.turn = near && !still ? sin(now / 300) * 0.05 * max(...amps) : by.towel!.turn;
  for (let i = 0; i < 6; i++) amps[i]! > 0.02 ? ((amps[i]! *= exp(-dt * 1.7)), (by.strings!.beat = -1)) : (amps[i] = 0);
  if (stop === 3 && arrived > 0.98 && eaten < 0 && !cough) { full += dt; if (full > 0.9) spit(); }
  if (cough) { const c = (now - cough) / 1000, lid = by.lid!, f = by.flying!; lid.turn = c < 0.9 ? 1.05 * clamp(c / 0.09) * clamp((0.9 - c) / 0.2) : 0; const u = clamp((c - 0.12) / 0.5); f.hidden = u <= 0 || u >= 1; f.dx = -120 * u; f.dy = -400 * u - sin(u * PI) * 170; f.turn = u * 9; const e = by['eaten' + eaten]!; if (u >= 1) { e.hidden = false; const g = clamp((c - 0.62) / 0.42), pop = 1 + sin(g * PI) * 0.12; e.sx = mix(0.2, 1.42, ease(g)) * pop; e.sy = mix(0.26, 1.42, ease(clamp(g * 1.25))) * pop; e.turn = (1 - ease(g)) * 0.7 - 0.03; if (g === 1) cough = 0; } }
  if (reading) { const t = by['cover-' + reading]!, g = still ? 1 : ease(clamp((now - t.born) / 420)); t.dx = (t.from[0] - t.x) * (1 - g); t.dy = (t.from[1] - t.y) * (1 - g); t.sx = mix(0.2, 1.3, g); t.sy = mix(0.45, 1.3, g); t.turn = -0.05 * g; }

  const b = still ? 0 : floor(now / 125); if (b !== beat) beat = b; const draw = { lights, beat, loop: LOOP, mood, day, reveal: still ? 1 : clamp((age - 0.15) / 2.1), see: [0, 0, 1e5, 1] as [number, number, number, number] };
  if (stop && stop < 7 || w.t) { const f = clamp(arrived); draw.see = [mix(cam.x, lx, f), mix(cam.y, S.light[1], f), mix(3200, S.light[2] || 3200, f), stop === 0 || stop === 7 ? 1 : mix(0.72, 0.13, f)]; }
  stage.draw(all, cam, draw);
  const on = !up && at > STOPS[1]!.at + 0.55 && at < WAKE && !(trio && H < 600); // on the shortest phones it would cover a poster
  monitor.classList.toggle('on', on); if (on) { const r = screen.getBoundingClientRect(); stage.draw([by.pillow!, by.quilt!, by.him!], { x: 632, y: -402, s: r.width / 460 }, { ...draw, reveal: 1, see: [0, 0, 1e5, 1], flat: 1, box: [r.left, r.top, r.width, r.height] }); const mins = floor(mix(w.a.time, w.b.time, w.t)); clock.textContent = `0${floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`; bars.forEach((e, i) => e.classList.toggle('on', noise > i * 0.25 + 0.05 || max(...amps) > 0.3 + i * 0.35)); }

  // Words, laid over the drawing
  sections.forEach((e, i) => { const s = STOPS[i]!, o = i === 0 ? clamp((0.42 - at) / 0.2) * (still ? 1 : clamp((age - 1.5) / 0.6)) : i === 7 ? (up ? clamp((at - s.at + 0.5) / 0.22) * (still ? 1 : clamp((n - 2.3) / 0.4)) : 0) : clamp((0.62 - abs(at - s.at)) / 0.16) * (up ? clamp(1 - m / 0.15) : 1); e.classList.toggle('on', o > 0.02); e.style.opacity = String(o); });
  const [hx, hy] = place(tall ? 116 : -24, tall ? -762 : -598); sections[0]!.style.transform = `translate(${max(18, hx)}px, ${hy}px)`; const [ix, iy] = place(LOOP - 872, tall ? 24 : -1290); sections[7]!.style.transform = tall ? `translate(0, ${iy}px)` : `translate(${max(24, ix)}px, ${max(64, iy)}px)`; if (!tall) sections[7]!.style.width = `${max(170, 640 * cam.s)}px`;
  for (const e of hots) { const [x, y, a, c] = HOT[e.dataset.hot!]!(), [px, py] = place(x, y); e.style.transform = `translate(${px}px, ${py}px)`; e.style.width = `${a * cam.s}px`; e.style.height = `${c * cam.s}px`; }
  if (saying) { if (now > saying.until) { say.classList.remove('on'); saying = null; } else { const t = saying.t, [px, py] = place(seen(t) + t.face[0], t.y + t.face[1]), bw = say.offsetWidth, bh = say.offsetHeight; say.style.transform = `translate(${clamp(px - bw / 2, 12, W - bw - 12)}px, ${clamp(t.id === 'uphead' && tall ? py + 330 * cam.s : py - bh - (t.id === 'uphead' ? 208 : 90) * cam.s - 14, 64, H - bh - 12)}px) rotate(-1.5deg)`; } }
  // Draw the rest of the room a little at a time, nearest first
  if (!unlit) { const from = performance.now(); let left = false; for (const t of [...all].sort((a, c) => abs(a.x - cam.x) - abs(c.x - cam.x))) { if (!t.still || t.a) continue; if (performance.now() - from > 5) { left = true; break; } stage.ready(t); } unlit = !left; }
}

try {
  stage = new Stage($<HTMLCanvasElement>('#room')); await Promise.race([Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px 'Shantell Sans Variable'`))), new Promise((r) => setTimeout(r, 2500))]);
  gather(); size(); at = scrollY / H; new ResizeObserver(size).observe($('#room')); requestAnimationFrame(tick);
} catch (e) { console.error(e); root.classList.add('flat'); document.body.style.height = ''; }
