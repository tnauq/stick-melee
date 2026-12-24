// The mixing desk (owner's sound notes, 2026-12-22): plays the baked sounds through WebAudio. What the browser lacks is left out: no convolver = no hall, no panner = the middle.
import { RATE } from './dsp.js';
import { halls } from './hall.js';
import { hzOf } from './samples.js';
import { soundName, bakeSound } from './kit.js';
import { TRACKS } from './scores.js';
import { songs } from './song.js';
let shelf = {}; const DRUMS = new Set(['kick', 'longkick', 'rb', 'clap', 'snare', 'snap', 'rim', 'tom', 'hat', 'hat2', 'ohat', 'shaker', 'ride', 'crash', 'riser', 'rush', 'suck', 'downer', 'boom', 'anvil', 'piston', 'clank', 'drone', 'kickd', 'rbd']), TUNE = new Set(['lead', 'screech', 'growl', 'howl']);   // everything baked so far, by name (kit.js); what the kick does not push aside
function shelve(name, sound) { if (!shelf[name]) shelf[name] = sound; return shelf[name]; }
function takeSound(name) { return shelf[name] || shelve(name, bakeSound(name)); }
function bufferOf(ac, q) { if (!q.buf) { q.buf = ac.createBuffer(q.ch.length, q.ch[0].length, RATE); q.ch.forEach((c, i) => q.buf.getChannelData(i).set(c)); q.sec = q.ch[0].length / RATE; q.ch = null; } return q.buf; }
function through(ac, src, g, pan, out) { src.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(out); return p; } g.connect(out); return g; }
let hallPrint = null;   // the hall's echo pattern, computed once (at the device's own rate: a convolver takes no other)
function hallOf(ac) {
  if (!ac.createConvolver) return null; const rate = ac.sampleRate || RATE; if (!hallPrint) { const H = halls.hall(3.2, rate); let e = 0; H.forEach(c => c.forEach(v => { e += v * v / 2; })); hallPrint = ac.createBuffer(2, H[0].length, rate); H.forEach((c, i) => { const d = hallPrint.getChannelData(i), k = 1 / Math.sqrt(e); for (let j = 0; j < c.length; j++) d[j] = c[j] * k; }); }
  const h = ac.createConvolver(); h.normalize = false; h.buffer = hallPrint; return h;
}
// The band's side of the desk: drums straight, everything else ducks under the kick; a hall; an echo that jumps from ear to ear, a dotted eighth apart; a soft ceiling. -> { mix, tempo, play, fade }
export function makeStudio(ac, out) {
  const gain = (v, to) => { const g = ac.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filter = (type, hz, to) => { if (!ac.createBiquadFilter) return to; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = 0.707; f.connect(to); return f; };
  let ceiling = out; if (ac.createWaveShaper) { ceiling = ac.createWaveShaper(); const n = 2049, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x); c[i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.4 * Math.tanh((a - 0.6) / 0.4)); } ceiling.curve = c; ceiling.connect(out); }
  const mix = gain(0.31, ceiling), pump = gain(1, mix), give = gain(1, filter('highpass', 150, mix)), hallOut = gain(0.95, mix), hall = hallOf(ac), send = hall ? filter('highpass', 240, hall) : null; if (hall) hall.connect(hallOut);   // (0.31 = half of 0.62: the ceiling reads -2..2)
  let echoIn = null; const lines = []; if (ac.createDelay) { const side = [-0.8, 0.8].map(p => { const g = gain(0.77, pump); if (ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = p; q.connect(g); return q; } return g; }); [0, 1].forEach(k => { const d = ac.createDelay(1.5); lines.push(d); d.connect(side[k]); if (send) d.connect(gain(0.3, send)); }); [0, 1].forEach(k => lines[k].connect(gain(0.62, filter('highpass', 330, filter('lowpass', 4200, lines[1 - k]))))); echoIn = filter('highpass', 320, filter('lowpass', 5200, lines[0])); }
  let beat = 0.4;
  return {
    mix,
    tempo(sp) { if (Math.abs(sp * 4 - beat) < 1e-4) return; beat = sp * 4; lines.forEach(d => { d.delayTime.value = sp * 3; }); },
    play(v, t0, sp, bpm) {
      const name = soundName(v.i, v.n, bpm), q = takeSound(name), t = t0 + (v.at || 0) * sp, src = ac.createBufferSource(), g = ac.createGain(), rate = q.hz ? hzOf(v.n) / q.hz : v.rate || 1; src.buffer = bufferOf(ac, q); let end = t + q.sec / rate, first = src;
      if (src.playbackRate) { const p = src.playbackRate; if (v.from !== undefined) { p.setValueAtTime(rate * Math.pow(2, (v.from - v.n) / 12), t); p.exponentialRampToValueAtTime(rate, t + 0.05); } else if (v.blip) { p.setValueAtTime(rate * Math.pow(2, v.blip / 12), t); p.exponentialRampToValueAtTime(rate, t + 0.016); } else p.value = rate; }
      if (q.loop) { src.loop = true; const d = v.d * sp, a = Math.min(v.a || 0.004, d), r = v.r || 0.04; end = t + d + r; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v.g, t + a); g.gain.setValueAtTime(v.g, t + d); g.gain.linearRampToValueAtTime(0.0001, end); } else g.gain.setValueAtTime(v.g, t);
      if (v.cut && ac.createBiquadFilter) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(v.cut[0], t); f.frequency.exponentialRampToValueAtTime(v.cut[1], Math.max(t + 0.01, t + (v.d || 2) * sp)); src.connect(f); first = f; }
      const o = through(ac, first, g, v.pan, DRUMS.has(v.i) ? mix : TUNE.has(v.i) ? give : pump); if (v.wet && send) o.connect(gain(v.wet, send)); if (v.echo && echoIn) o.connect(gain(v.echo, echoIn));
      if (v.i === 'kick' || v.i === 'kickd' || v.i === 'longkick') [[pump.gain, 0.3, 1], [give.gain, 0.5, 1], [hallOut.gain, 0.52, 0.95]].forEach(([p, lo, hi]) => { p.setValueAtTime(lo, t); p.linearRampToValueAtTime(lo + (hi - lo) * 0.36, t + 1.45 * sp); p.linearRampToValueAtTime(hi, t + 3.2 * sp); });
      if (q.loop) src.start(t, (t * 7919.7 % 1) * q.sec); else src.start(t); src.stop(end + 0.02);
    },
    fade(sec) { const t = ac.currentTime; mix.gain.setValueAtTime(mix.gain.value, t); mix.gain.linearRampToValueAtTime(0.0001, t + sec); },
  };
}
