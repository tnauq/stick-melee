// Every sound by name. A name = instrument + baked note (+ '@' + tempo where the length follows the beat): 'clap', 'kick33', 'rb33@155', 'lead72'; the samples of the effects (src/audio/samples.js) keep theirs.
import { SAMPLES, bakeTone, toneAt, hzOf } from './samples.js';
import { kicks } from './kicks.js';
import { drums } from './drums.js';
import { synths } from './synths.js';
import { halls } from './hall.js';
const one = ch => ({ ch: Array.isArray(ch) ? ch : [ch], hz: 0, loop: false });
const KIT = {   // n = MIDI note, b = seconds per beat
  kick: { note: 1, bake: n => one(kicks.hardKick({ hz: hzOf(n), hold: 0.115, rel: 0.045 })) }, longkick: { note: 1, beat: 1, bake: (n, b) => one(kicks.hardKick({ hz: hzOf(n), hold: b * 0.72, rel: b * 0.2 })) }, rb: { note: 1, beat: 1, bake: (n, b) => one(kicks.reverseBass({ hz: hzOf(n), len: b * 0.66 })) },
  clap: { bake: () => one(drums.clap()) }, snare: { bake: () => one(drums.snare()) }, snap: { bake: () => one(drums.snap()) }, rim: { bake: () => one(drums.rim()) }, tom: { bake: () => one(drums.tom()) }, hat: { bake: () => one(drums.hat({})) }, hat2: { bake: () => one(drums.hat({ len: 0.03, seed: 57 })) }, ohat: { bake: () => one(drums.hat({ len: 0.17, seed: 53, open: true })) }, shaker: { bake: () => one(drums.shaker()) }, ride: { bake: () => one(drums.ride()) }, crash: { bake: () => one(drums.crash()) },
  riser: { beat: 1, bake: (n, b) => one(halls.riser(b * 16)) }, rush: { beat: 1, bake: (n, b) => one(halls.riser(b * 7)) }, suck: { beat: 1, bake: (n, b) => one(halls.suck(b * 4)) }, downer: { bake: () => one(halls.downer()) }, boom: { bake: () => one(halls.boom()) },
  lead: { step: 4, from: 48, to: 92, bake: n => Object.assign({ loop: true }, synths.lead(hzOf(n), { seed: n })) }, screech: { step: 4, from: 36, to: 84, bake: n => ({ ch: synths.screech(hzOf(n), { len: 0.36 }), hz: hzOf(n), loop: false }) }, pluck: { step: 4, from: 48, to: 96, bake: n => Object.assign({ loop: false }, synths.pluck(hzOf(n), { seed: n })) },
  sub: { note: 1, bake: n => { const turns = 40, len = Math.round(turns * 44100 / hzOf(n)), x = new Float32Array(len); for (let i = 0; i < len; i++) { const p = i / len * turns * 2 * Math.PI; x[i] = 0.9 * Math.tanh(1.5 * (Math.sin(p) + 0.25 * Math.sin(2 * p))); } return { ch: [x], hz: turns * 44100 / len, loop: true }; } },
};
export function soundName(i, n, bpm) { const K = KIT[i]; if (!K) return n === undefined || SAMPLES[i] ? i : i + toneAt(i, n); return i + (K.note ? n : K.step ? Math.max(K.from, Math.min(K.to, K.from + Math.round((n - K.from) / K.step) * K.step)) : '') + (K.beat ? '@' + bpm : ''); }
export function bakeSound(name) {   // -> { ch: [left, right] or [mono], hz: its pitch (0 = none), loop }
  const [, i, n, bpm] = /^([a-z]+\d?)(?:(?<=[a-z])(\d+))?(?:@(\d+))?$/.exec(name), K = KIT[name] || KIT[i]; if (SAMPLES[name]) return one(SAMPLES[name]()); if (K) return K.bake(+n, 60 / +bpm); return bakeTone(i, +n);
}
