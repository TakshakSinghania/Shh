// Plays what foley.ts works out, in a small room with soft walls.
import { CHORDS, RATE, SOUNDS, known, render, string, walls } from './foley.ts';
let ctx: AudioContext | null = null, on = true, out: GainNode, room: GainNode; const kept = new Map<string | number, AudioBuffer>(), ringing = new Map<number, GainNode>();
const LOUD = 0.75, buffer = (d: Float32Array) => { const b = ctx!.createBuffer(1, d.length, RATE); b.getChannelData(0).set(d); return b; };
const get = (k: string | number) => { let b = kept.get(k); if (!b) kept.set(k, (b = buffer(typeof k === 'number' ? string(k) : render(k)))); return b; };
/** Browsers only allow sound after a tap or a key, and phones put it back to sleep, so this is called on every one */
export function wakeSound() {
  if (!on) return; if (ctx) { if (ctx.state !== 'running') void ctx.resume(); return; }
  try {
    ctx = new AudioContext(); const soft = ctx.createDynamicsCompressor(), back = ctx.createConvolver(), [l, r] = walls(ctx.sampleRate); out = ctx.createGain(); room = ctx.createGain(); out.gain.value = LOUD; soft.threshold.value = -12; soft.knee.value = 14; soft.ratio.value = 5;
    const w = ctx.createBuffer(2, l.length, ctx.sampleRate); w.getChannelData(0).set(l); w.getChannelData(1).set(r); back.buffer = w; room.connect(back).connect(out); out.connect(soft).connect(ctx.destination);
    const jobs = [...new Set(CHORDS.flat()), ...Object.keys(SOUNDS)], next = () => { const k = jobs.shift(); if (k === undefined) return; get(k); setTimeout(next, 60); }; setTimeout(next, 60); // worked out ahead, one at a time, so nothing stutters
  } catch (e) { console.error('No sound:', e); ctx = null; }
}
export const mute = (m: boolean) => { on = !m; if (on) wakeSound(); if (ctx) out.gain.setTargetAtTime(on ? LOUD : 0, ctx.currentTime, 0.02); };
function start(b: AudioBuffer, gain: number, wet: number, at: number, tone: number, side: number) {
  const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(), p = ctx!.createStereoPanner(), send = ctx!.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = tone; f.Q.value = 0.4; g.gain.value = gain; p.pan.value = side; send.gain.value = wet; s.connect(f).connect(g).connect(p).connect(out); p.connect(send).connect(room); s.start(at); return g;
}
/** One string. Harder is brighter, and a string can only ring once at a time. */
export function pluck(f: number, hard = 1, after = 0, which = -1) {
  if (!ctx || !on) return; const at = ctx.currentTime + after, g = start(get(f), 0.36 * hard, 0.3, at, 1100 + 5600 * Math.min(1, hard), which < 0 ? 0 : (which - 2.5) * 0.12); if (which < 0) return;
  ringing.get(which)?.gain.setTargetAtTime(0, at, 0.02); ringing.set(which, g);
}
/** Whatever a thing sounds like when you touch it. Passing by is quieter, and duller, than a poke. */
export function play(id: string, loud = 1, after = 0, side = 0) { const k = known(id); if (ctx && on && k) start(get(k), 0.62 * loud, 0.16, ctx.currentTime + after, loud < 0.5 ? 3200 : 12000, side); }
