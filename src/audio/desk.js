// The mixing desk (owner's sound notes, 2026-12-22): plays the baked samples through WebAudio. What the browser lacks is left out: no convolver = no hall, no panner = the middle.
import { RATE, grain } from './dsp.js';
import { SAMPLES, bakeTone, toneAt, hzOf } from './samples.js';
import { compose, TRACKS } from '../data/tracks.js';
import { bandAt, BAND_BARS, STYLES } from './band.js';
import { cuesFor, CUES } from './cues.js';
const shelf = {}, TUNED = { timp: 43 };   // everything baked so far, by name; the timpani is one sample, tuned to G2
const list = q => (Array.isArray(q) ? q : [q]);
export function takeSample(name) { return shelf[name] || (shelf[name] = { ch: list(SAMPLES[name]()), hz: 0, loop: false }); }
export function takeTone(kind, note) { const n = toneAt(kind, note), k = kind + n; return shelf[k] || (shelf[k] = bakeTone(kind, n)); }
function bufferOf(ac, q) { if (!q.buf) { q.buf = ac.createBuffer(q.ch.length, q.ch[0].length, RATE); q.ch.forEach((c, i) => q.buf.getChannelData(i).set(c)); q.sec = q.ch[0].length / RATE; q.ch = null; } return q.buf; }
// What a track or the sound effects will need, so that it can be baked in quiet moments: a list of functions, each bakes one thing
export function bakeList(track) {
  const out = [], seen = {}, put = (k, f) => { if (!seen[k] && !shelf[k]) { seen[k] = true; out.push(f); } };
  if (track === undefined) { const names = {}; for (const n in CUES) for (const f of ['brick', 'zip', 'volt', 'blade', 'puff']) for (const dmg of [2, 7, 12, 20]) for (const d of [0.1, 0.9]) (n === 'hit' ? ['punch', 'slab', 'snap', 'zap', 'blade', 'soft'] : [f]).forEach(k => cuesFor(n, n === 'hit' ? [dmg, true, k] : [f, dmg > 5, k], () => d).concat(n === 'count' ? cuesFor(n, [false], () => d) : []).forEach(c => { names[c.s] = 1; })); Object.keys(names).forEach(n => put(n, () => takeSample(n))); return out; }
  if (!compose(track)) return out; for (const heat of [1, 0, 2]) for (let i = 0; i < BAND_BARS * 16; i++) bandAt(track, i, heat).forEach(v => { if (v.n === undefined || TUNED[v.i]) put(v.i, () => takeSample(v.i)); else put(v.i + toneAt(v.i, v.n), () => takeTone(v.i, v.n)); }); return out;
}
function through(ac, src, g, pan, out) { src.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(out); return p; } g.connect(out); return g; }
export function playCue(ac, out, c, pan = 0) {   // one layer of a sound effect
  const q = takeSample(c.s), src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + (c.at || 0), r = Math.max(0.2, Math.min(4, c.r || 1)); src.buffer = bufferOf(ac, q); if (src.playbackRate) src.playbackRate.value = r;
  g.gain.setValueAtTime(c.g, t); through(ac, src, g, pan, out); src.start(t); src.stop(t + q.sec / r + 0.01);
}
let hallNoise = null;   // baked once, like a sample
export function hallOf(ac, sec = 2.3) {   // the room everything orchestral stands in: noise that dies away, the treble first
  if (!ac.createConvolver) return null;   // (its buffer must have the device's own rate)
  const rate = ac.sampleRate || RATE, n = Math.floor(sec * rate), b = hallNoise || ac.createBuffer(2, n, rate); if (!hallNoise) for (const c of [0, 1]) { const d = b.getChannelData(c), R = grain(700 + c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / rate, k = 0.62 * Math.exp(-t * 1.9) + 0.05; lp += (R() - lp) * k; d[i] = lp * Math.exp(-6.9 * t / sec) * Math.min(1, t / 0.012); } }
  const h = ac.createConvolver(); h.normalize = true; h.buffer = hallNoise = b; return h;
}
export function makeStudio(ac, out) {   // the band's side of the desk: a mix, a pump that ducks under the hard kick, the hall, an echo
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, mix = gain(1, out), pump = gain(1, mix), hall = hallOf(ac), wet = hall ? gain(1, hall) : null, echo = ac.createDelay ? ac.createDelay(1.5) : null, echoIn = echo ? gain(1, echo) : null; if (hall) { const back = gain(0.9, mix); hall.connect(back); }
  if (echo) { const f = gain(0.36, echo), back = gain(0.8, pump); echo.connect(f); echo.connect(back); if (wet) { const h = gain(0.3, wet); echo.connect(h); } }
  return {
    mix,
    tempo(sp) { if (echo && echo.delayTime) echo.delayTime.value = sp * 3; },   // a dotted eighth behind
    play(v, t0, sp) {
      const t = t0 + (v.at || 0) * sp, tuned = TUNED[v.i], drum = v.n === undefined || tuned, q = drum ? takeSample(v.i) : takeTone(v.i, v.n), src = ac.createBufferSource(), g = ac.createGain(), rate = drum ? (tuned ? Math.pow(2, (v.n - tuned) / 12) : v.r || 1) : hzOf(v.n) / q.hz; src.buffer = bufferOf(ac, q); if (src.playbackRate) src.playbackRate.value = rate;
      let end = t + q.sec / rate, first = src;
      if (drum || !q.loop) { g.gain.setValueAtTime(v.g, t); if (!drum && v.i === 'organ') { const e = t + v.d * sp; if (e < end) { g.gain.setValueAtTime(v.g, e); g.gain.linearRampToValueAtTime(0.0001, e + 0.06); end = e + 0.07; } } }
      else {
        src.loop = true; const d = v.d * sp, a = Math.min(v.swell ? d : v.a || 0.005, d), r = v.r || 0.05; end = t + d + r; g.gain.setValueAtTime(v.swell ? v.g * 0.06 : 0.0001, t); g.gain.linearRampToValueAtTime(v.g, t + a); if (d > a) g.gain.linearRampToValueAtTime(v.g * (v.d > 12 ? 1 : 0.74), t + d); g.gain.linearRampToValueAtTime(0.0001, end);
        if (v.vib && src.playbackRate) { const p = src.playbackRate; p.setValueAtTime(rate, t + 0.22); for (let k = 0, u = t + 0.22; u + 0.09 < t + d; k++, u += 0.09) p.linearRampToValueAtTime(rate * (1 + (k % 2 ? -1 : 1) * 0.0045), u + 0.09); }   // a slow finger on a long note
      }
      if (v.cut && ac.createBiquadFilter) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(v.cut[0], t); f.frequency.exponentialRampToValueAtTime(v.cut[1], Math.max(t + 0.01, end - 0.3)); src.connect(f); first = f; }
      const o = through(ac, first, g, v.pan, drum ? mix : pump); if (v.wet && wet) { const s = gain(v.wet, wet); o.connect(s); } if (v.echo && echoIn) { const s = gain(v.echo, echoIn); o.connect(s); }
      if (v.i === 'hardkick') { pump.gain.setValueAtTime(0.42, t); pump.gain.linearRampToValueAtTime(1, t + sp * 3.2); }
      src.start(t); src.stop(end + 0.02);
    },
    fade(sec) { const t = ac.currentTime; mix.gain.setValueAtTime(mix.gain.value, t); mix.gain.linearRampToValueAtTime(0.0001, t + sec); },
  };
}
export function bandStep(studio, key, i, t, heat) { const T = compose(key), sp = 60 / (T.bpm + (heat === 2 ? 6 : 0)) / 4; studio.tempo(sp); bandAt(key, i, heat).forEach(v => studio.play(v, t, sp)); return sp; }   // plays sixteenth i at time t; returns how long it lasts
export function hasTrack(key) { return !!TRACKS[key] && !!STYLES[TRACKS[key].style]; }
export function stabOf(key) {   // the orchestra stab of a knock-out, in the key of the track that is playing: { s: sample, r: speed, g }
  const T = TRACKS[key]; let k = T ? (T.root - 57) % 12 : 0; if (k > 5) k -= 12; if (k < -6) k += 12; return { s: T && ['major', 'mixolydian', 'lydian'].includes(T.scale) ? 'orchmaj' : 'orch', r: Math.pow(2, k / 12), g: 0.7 };
}
