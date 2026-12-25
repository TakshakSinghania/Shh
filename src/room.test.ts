import test from 'node:test';
import assert from 'node:assert/strict';
import { Pen, store } from './pen.ts';
import { REST } from './stage.ts';
import { bed, letters } from './bed.ts';
import { bin, desk, posters } from './desk.ts';
import { corner, COVERS, guitar, SERIES, shelf, shell } from './shelf.ts';
import { INNOCENT, PLOTS, SAYS } from './words.ts';
import { CHORDS, known, RATE, render, SOUNDS, string } from './foley.ts';

const room = [...shell(), ...letters(-880, -640, [4.7, 4.5], 26), ...bed(), ...desk(), ...bin(), ...posters(), ...shelf(), ...corner(), ...guitar(-1040)], ids = room.map((t) => t.id);

test('everything in the room can be drawn, awake and asleep', () => {
  assert.equal(new Set(ids).size, ids.length, 'two things share a name');
  store.type = () => ({ wide: 3, tall: 1, u: 0, v: 0, du: 1, dv: 1 }); // stands in for the browser's lettering
  for (const t of room) for (const awake of [0, 1]) { const p = new Pen(); t.still?.(p, REST); t.live?.(p, { ...REST, awake }); assert.ok(p.v.length, `${t.id} is empty`); assert.ok(p.v.every(Number.isFinite), `${t.id} has a broken line`); }
});
test('everybody with something to say is in the room', () => { for (const id of [...Object.keys(SAYS), ...Object.keys(INNOCENT)]) assert.ok(ids.includes(id), id); });
test('every manga has a cover, a plot and its own space on the shelf', () => {
  for (const s of SERIES) { assert.ok(COVERS[s.id] && PLOTS[s.id], s.id); for (const o of SERIES) if (o !== s && o.y === s.y) assert.ok(s.x + s.n * s.w <= o.x || o.x + o.n * o.w <= s.x, `${s.id} is inside ${o.id}`); }
});
test('everything you can touch has a sound, and no sound clicks or breaks', () => {
  for (const id of ids) if (!/^(floor\d|line|steam|guides|button|strings|flying)$/.test(id)) assert.ok(known(id), `${id} is silent`);
  for (const id of Object.keys(SOUNDS)) { const d = render(id); assert.ok(d.every((v) => Number.isFinite(v) && Math.abs(v) <= 1), id); assert.ok(d.some((v) => Math.abs(v) > 0.05), `${id} is too quiet`); assert.ok(Math.abs(d[0]!) < 0.01 && Math.abs(d[d.length - 1]!) < 0.01, `${id} clicks`); }
});
test('the guitar is in tune', () => {
  const at = (d: Float32Array, f: number) => { let a = 0, b = 0; for (let i = 0; i < 50000; i++) { const w = (2 * Math.PI * f * i) / RATE, v = d[i + 6000]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 50000)); a += v * Math.cos(w); b += v * Math.sin(w); } return Math.hypot(a, b); };
  for (const f of new Set(CHORDS.flat())) { const d = string(f), here = at(d, f); for (const cents of [-6, 6]) assert.ok(here > at(d, f * 2 ** (cents / 1200)), `${f} is ${cents > 0 ? 'flat' : 'sharp'}`); }
});
