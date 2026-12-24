// Every sound by name. A name = instrument + baked note (+ '@' + tempo where the length follows the beat): 'clap', 'kick33', 'rb33@155', 'lead72'; the samples of the effects (src/audio/samples.js) keep theirs.
import { SAMPLES, bakeTone, toneAt, hzOf } from './samples.js';
import { kicks } from './kicks.js';
import { drums } from './drums.js';
import { synths } from './synths.js';
import { halls } from './hall.js';
const one = ch => ({ ch: Array.isArray(ch) ? ch : [ch], hz: 0, loop: false });
const KIT = {   // n = MIDI note, b = seconds per beat
  kickd: { note: 1, bake: n => one(kicks.hardKick({ hz: hzOf(n), hold: 0.062, rel: 0.05, dark: 1300, tok: 1.25, low: 0.72 })) }, rbd: { note: 1, beat: 1, bake: (n, b) => one(kicks.reverseBass({ hz: hzOf(n), len: b * 0.66, dark: 1100, low: 0.72 })) },   // for under a tune: the tail stays below it
  kick: { note: 1, bake: n => one(kicks.hardKick({ hz: hzOf(n), hold: 0.074, rel: 0.05 })) }, longkick: { note: 1, beat: 1, bake: (n, b) => one(kicks.hardKick({ hz: hzOf(n), hold: b * 0.5, rel: b * 0.22, tok: 1.3, wood: 300, body: -2.5, fall: [1900, 0.0015, 560, 0.0085, 90, 0.026] })) }, rb: { note: 1, beat: 1, bake: (n, b) => one(kicks.reverseBass({ hz: hzOf(n), len: b * 0.66 })) },
  clap: { bake: () => one(drums.clap()) }, snare: { bake: () => one(drums.snare()) }, snap: { bake: () => one(drums.snap()) }, rim: { bake: () => one(drums.rim()) }, tom: { bake: () => one(drums.tom()) }, anvil: { bake: () => one(drums.anvil({})) }, piston: { bake: () => one(drums.piston()) }, clank: { bake: () => one(drums.clank()) }, hat: { bake: () => one(drums.hat({})) }, hat2: { bake: () => one(drums.hat({ len: 0.03, seed: 57 })) }, ohat: { bake: () => one(drums.hat({ len: 0.17, seed: 53, open: true })) }, shaker: { bake: () => one(drums.shaker()) }, ride: { bake: () => one(drums.ride()) }, crash: { bake: () => one(drums.crash()) },
  riser: { beat: 1, bake: (n, b) => one(halls.riser(b * 16)) }, rush: { beat: 1, bake: (n, b) => one(halls.riser(b * 7)) }, suck: { beat: 1, bake: (n, b) => one(halls.suck(b * 4)) }, downer: { bake: () => one(halls.downer()) }, boom: { bake: () => one(halls.boom()) },
  lead: { step: 4, from: 48, to: 92, bake: n => Object.assign({ loop: true }, synths.lead(hzOf(n), { seed: n })) }, screech: { step: 4, from: 36, to: 84, bake: n => ({ ch: synths.screech(hzOf(n), { len: 0.36 }), hz: hzOf(n), loop: false }) }, growl: { step: 4, from: 36, to: 84, bake: n => ({ ch: synths.screech(hzOf(n), { len: 0.36, q: 4.5, from: 420, top: 1900, to: 700, seed: 4 }), hz: hzOf(n), loop: false }) }, howl: { step: 4, from: 36, to: 84, bake: n => ({ ch: synths.screech(hzOf(n), { len: 0.5, q: 4.4, from: 2300, top: 2200, to: 620, bend: 4, seed: 5 }), hz: hzOf(n), loop: false }) }, pluck: { step: 4, from: 48, to: 96, bake: n => Object.assign({ loop: false }, synths.pluck(hzOf(n), { seed: n })) },
  drone: { note: 1, bake: n => Object.assign({ loop: true }, synths.drone(hzOf(n))) },
  sub: { note: 1, bake: n => { const turns = 40, len = Math.round(turns * 44100 / hzOf(n)), x = new Float32Array(len); for (let i = 0; i < len; i++) { const p = i / len * turns * 2 * Math.PI; x[i] = 0.9 * Math.tanh(1.5 * (Math.sin(p) + 0.25 * Math.sin(2 * p))); } return { ch: [x], hz: turns * 44100 / len, loop: true }; } },
};
export function soundName(i, n, bpm) { const K = KIT[i]; if (!K) return n === undefined || SAMPLES[i] ? i : i + toneAt(i, n); return i + (K.note ? n : K.step ? Math.max(K.from, Math.min(K.to, K.from + Math.round((n - K.from) / K.step) * K.step)) : '') + (K.beat ? '@' + bpm : ''); }
export function bakeSound(name) {   // -> { ch: [left, right] or [mono], hz: its pitch (0 = none), loop }
  if (SAMPLES[name]) return one(SAMPLES[name]()); if (KIT[name]) return KIT[name].bake(); const [, i, n, bpm] = /^([a-z]+)(\d*)(?:@(\d+))?$/.exec(name); return KIT[i] ? KIT[i].bake(+n, 60 / +bpm) : bakeTone(i, +n);
}
