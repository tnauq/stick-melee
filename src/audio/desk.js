// The mixing desk (owner's sound notes, 2026-12-22): plays the baked sounds through WebAudio. What the browser lacks is left out: no convolver = no hall, no panner = the middle.
import { RATE } from './dsp.js';
import { halls } from './hall.js';
import { hzOf } from './samples.js';
import { soundName, bakeSound } from './kit.js';
import { TRACKS } from '../data/tracks.js';
import { songs } from './song.js';
import { cuesFor, CUES } from './cues.js';
let shelf = {}; const DRUMS = new Set(['kick', 'longkick', 'rb', 'clap', 'snare', 'snap', 'rim', 'tom', 'hat', 'hat2', 'ohat', 'shaker', 'ride', 'crash', 'riser', 'rush', 'suck', 'downer', 'boom']);   // everything baked so far, by name (kit.js); what the kick does not push aside
export function useShelf(s) { shelf = s; }   // the tests share one, so that nothing is baked twice
export function onShelf(name) { return !!shelf[name]; }
export function shelve(name, sound) { if (!shelf[name]) shelf[name] = sound; return shelf[name]; }
export function sweepShelf(tracks) { const keep = new Set([undefined, ...tracks].flatMap(k => soundsFor(k))); for (const n in shelf) if (!keep.has(n)) delete shelf[n]; }   // a track is some 25 MB: forget all but the effects and these tracks
export function takeSound(name) { return shelf[name] || shelve(name, bakeSound(name)); }
function bufferOf(ac, q) { if (!q.buf) { q.buf = ac.createBuffer(q.ch.length, q.ch[0].length, RATE); q.ch.forEach((c, i) => q.buf.getChannelData(i).set(c)); q.sec = q.ch[0].length / RATE; q.ch = null; } return q.buf; }
// The names a track needs, in the order in which it needs them; without a track those of the sound effects
export function soundsFor(track) {
  const out = new Set(); if (track === undefined) { for (const n in CUES) for (const f of [false, 'brick', 'zip', 'volt', 'blade', 'puff']) for (const dmg of [2, 7, 12, 20]) for (const d of [0.1, 0.9]) (n === 'hit' ? ['punch', 'slab', 'snap', 'zap', 'blade', 'soft'] : [f]).forEach(k => cuesFor(n, n === 'hit' ? [dmg, true, k] : [f, dmg > 5, 'blade'], () => d).forEach(c => out.add(c.s))); return [...out]; }
  const S = songs.songOf(track); if (S) S.steps.forEach(L => L.forEach(v => out.add(soundName(v.i, v.n, S.bpm)))); return [...out];
}
function through(ac, src, g, pan, out) { src.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(out); return p; } g.connect(out); return g; }
export function playCue(ac, out, c, pan = 0) {   // one layer of a sound effect
  const q = takeSound(c.s), src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + (c.at || 0), r = Math.max(0.2, Math.min(4, c.r || 1)); src.buffer = bufferOf(ac, q); if (src.playbackRate) src.playbackRate.value = r;
  g.gain.setValueAtTime(c.g, t); through(ac, src, g, pan, out); src.start(t); src.stop(t + q.sec / r + 0.01);
}
let hallPrint = null;   // the hall's echo pattern, computed once (at the device's own rate: a convolver takes no other)
function hallOf(ac) {
  if (!ac.createConvolver) return null; const rate = ac.sampleRate || RATE; if (!hallPrint) { const H = halls.hall(3.2, rate); let e = 0; H.forEach(c => c.forEach(v => { e += v * v / 2; })); hallPrint = ac.createBuffer(2, H[0].length, rate); H.forEach((c, i) => { const d = hallPrint.getChannelData(i), k = 1 / Math.sqrt(e); for (let j = 0; j < c.length; j++) d[j] = c[j] * k; }); }
  const h = ac.createConvolver(); h.normalize = false; h.buffer = hallPrint; return h;
}
// The band's side of the desk: drums straight, everything else ducks under the kick; a hall; an echo that jumps from ear to ear, a dotted eighth apart; a soft ceiling. -> { mix, tempo, play, fade }
export function makeStudio(ac, out) {
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filter = (type, hz, to) => { if (!ac.createBiquadFilter) return to; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = 0.707; f.connect(to); return f; };
  let ceiling = out; if (ac.createWaveShaper) { ceiling = ac.createWaveShaper(); const n = 2049, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x); c[i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)); } ceiling.curve = c; ceiling.connect(out); }
  const mix = gain(0.31, ceiling), pump = gain(1, mix), hallOut = gain(0.95, mix), hall = hallOf(ac), send = hall ? filter('highpass', 240, hall) : null; if (hall) hall.connect(hallOut);   // (0.31 = half of 0.62: the ceiling reads -2..2)
  let echoIn = null; const lines = []; if (ac.createDelay) { const side = [-0.8, 0.8].map(p => { const g = gain(0.77, pump); if (ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = p; q.connect(g); return q; } return g; }); [0, 1].forEach(k => { const d = ac.createDelay(1.5); lines.push(d); d.connect(side[k]); if (send) d.connect(gain(0.3, send)); }); [0, 1].forEach(k => lines[k].connect(gain(0.62, filter('highpass', 330, filter('lowpass', 4200, lines[1 - k]))))); echoIn = filter('highpass', 320, filter('lowpass', 5200, lines[0])); }
  let beat = 0.4;
  return {
    mix,
    tempo(sp) { if (Math.abs(sp * 4 - beat) < 1e-4) return; beat = sp * 4; lines.forEach(d => { d.delayTime.value = sp * 3; }); },
    play(v, t0, sp, bpm, wait) {   // wait = leave out what is not baked yet
      const name = soundName(v.i, v.n, bpm); if (wait && !onShelf(name)) return; const q = takeSound(name), t = t0 + (v.at || 0) * sp, src = ac.createBufferSource(), g = ac.createGain(), rate = q.hz ? hzOf(v.n) / q.hz : v.rate || 1; src.buffer = bufferOf(ac, q); let end = t + q.sec / rate, first = src;
      if (src.playbackRate) { const p = src.playbackRate; if (v.from !== undefined) { p.setValueAtTime(rate * Math.pow(2, (v.from - v.n) / 12), t); p.exponentialRampToValueAtTime(rate, t + 0.05); } else if (v.blip) { p.setValueAtTime(rate * Math.pow(2, v.blip / 12), t); p.exponentialRampToValueAtTime(rate, t + 0.016); } else p.value = rate; }
      if (q.loop) { src.loop = true; const d = v.d * sp, a = Math.min(v.a || 0.004, d), r = v.r || 0.04; end = t + d + r; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v.g, t + a); g.gain.setValueAtTime(v.g, t + d); g.gain.linearRampToValueAtTime(0.0001, end); } else g.gain.setValueAtTime(v.g, t);
      if (v.cut && ac.createBiquadFilter) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(v.cut[0], t); f.frequency.exponentialRampToValueAtTime(v.cut[1], Math.max(t + 0.01, t + (v.d || 2) * sp)); src.connect(f); first = f; }
      const o = through(ac, first, g, v.pan, DRUMS.has(v.i) ? mix : pump); if (v.wet && send) o.connect(gain(v.wet, send)); if (v.echo && echoIn) o.connect(gain(v.echo, echoIn));
      if (v.i === 'kick' || v.i === 'longkick') [[pump.gain, 0.3, 1], [hallOut.gain, 0.52, 0.95]].forEach(([p, lo, hi]) => { p.setValueAtTime(lo, t); p.linearRampToValueAtTime(lo + (hi - lo) * 0.36, t + 1.45 * sp); p.linearRampToValueAtTime(hi, t + 3.2 * sp); });
      if (q.loop) src.start(t, (t * 7919.7 % 1) * q.sec); else src.start(t); src.stop(end + 0.02);
    },
    fade(sec) { const t = ac.currentTime; mix.gain.setValueAtTime(mix.gain.value, t); mix.gain.linearRampToValueAtTime(0.0001, t + sec); },
  };
}
export function songStep(studio, key, i, t, heat, wait, lull) { const S = songs.songOf(key), sp = 15 / (S.bpm + (heat === 2 && S.form === 'hard' ? 6 : 0)); studio.tempo(sp); S.steps[i].forEach(v => studio.play(v, t, sp, S.bpm, wait)); const next = songs.next(S, i, heat, lull), M = S.marks; return { sec: sp, next, lull: next >= M.break && next < M.build && (!!lull || (heat === 0 && next === M.break && i + 1 !== next)) }; }   // plays sixteenth i at time t -> how long it lasts, which one follows, whether the break is on because nobody fights
export function hasTrack(key) { return !!TRACKS[key]; }
export function stabOf(key) {   // the orchestra stab of a knock-out, in the key of the track that is playing: { s: sample, r: speed, g }
  const T = TRACKS[key], m = T && /^([A-G])([#b]?)(m?)/.exec(T.key); let k = m ? ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) - 9 + 24) % 12 : 0; if (k > 5) k -= 12; return { s: m && !m[3] ? 'orchmaj' : 'orch', r: Math.pow(2, k / 12), g: 0.7 };
}
