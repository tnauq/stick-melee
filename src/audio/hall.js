// The room and the big gestures: the hall everything echoes in, risers, falls, the hit in the empty hall.
import { RATE, grain } from './dsp.js';
import { forge } from './forge.js';
import { drums } from './drums.js';
import { kicks } from './kicks.js';
export const halls = (() => {
  const { arr, map, mix, eq, sweep, peak, fade, noise, env, dec, tone, crush, rms, TAU } = forge;
  const { plate, crash } = drums, { hardKick } = kicks;
  const S = RATE, N = (sec, seed) => noise(sec, seed, S), E = (x, ...a) => eq(x, a[0], a[1], a[2], a[3], S), V = (x, f) => env(x, f, S), A = sec => arr(sec, S), M = (o, x, g, at) => mix(o, x, g, at, S);
  const done = (C, p = 0.95, f = 0.01) => { C.forEach(c => fade(c, f, S)); const m = Math.max(...C.map(peak)); return C.map(c => Float32Array.from(c, v => v / m * p)); };
  // a hall as an echo pattern: single walls first, then thousands of echoes; the treble dies first, the lows are kept out
  function hall(sec = 3.2, rate = RATE, pre = 0.032) {
    const n = Math.round((sec + pre) * rate), p = Math.round(pre * rate), B = [[250, 1100, 1.05, 1], [1100, 3200, 0.95, 1.05], [3200, 7000, 0.62, 0.85], [7000, 13000, 0.34, 0.5]];
    return [0, 1].map(c => { const y = new Float64Array(n); B.forEach(([a, b, d, g], k) => { const x = noise(sec, 900 + k * 7 + c * 31, rate); eq(x, 'hp', a, 0.7, 0, rate); eq(x, 'lp', b, 0.7, 0, rate); for (let i = 0; i < x.length; i++) { const t = i / rate; y[i + p] += x[i] * g * Math.min(1, 0.25 + t / 0.07) * Math.exp(-6.9 * t / (sec * d)); } });
      const R = grain(950 + c), r = rms(y.slice(p, p + Math.round(0.2 * rate))); for (let k = 0; k < 16; k++) { const t = 0.004 + 0.095 * Math.pow((k + Math.abs(R())) / 16, 1.2), i = p + Math.round(t * rate); y[i] += (k % 2 === c ? 1 : 0.45) * (R() > 0 ? 1 : -1) * r * 9 * (1 - t * 5); } return y; });
  }
  function riser(sec = 6) {   // air that climbs, a tone that climbs with it, both shaking faster and faster
    const L = sec, C = [0, 1].map(c => { const x = N(L, 101 + c), F = sweep(S), G = sweep(S), y = A(L); let ph = 0, p1 = 0, p2 = 0; for (let i = 0; i < x.length; i++) { const t = i / S, u = t / L, cut = 350 * Math.pow(26, u), hz = 110 * Math.pow(2, 3 * u * u + u); ph += (4 + 12 * u) / S; p1 += hz * (c ? 1.006 : 0.994) / S; p2 += hz * 2 * (c ? 0.995 : 1.005) / S; const gate = 0.72 + 0.28 * Math.cos(ph * TAU), saw = 2 * (p1 % 1) - 1 + 0.7 * (2 * (p2 % 1) - 1); y[i] = (F(x[i], cut, 1.4, 'bp') * 1.5 + G(saw, Math.min(9000, hz * 5), 0.9, 'lp') * 0.3 * u) * Math.pow(u, 1.6) * gate; } crush(y, 1.6, 2.5); E(y, 'hp', 260, 0.7); return y; }); return done(C, 0.95, 0.004);
  }
  function downer(sec = 3) {   // the same air falling away after the big hit, with a sub that sinks
    const C = [0, 1].map(c => { const x = N(sec, 111 + c), F = sweep(S), y = A(sec); for (let i = 0; i < x.length; i++) { const u = i / x.length; y[i] = F(x[i], 9000 * Math.pow(0.03, u), 1.1, 'bp') * Math.pow(1 - u, 1.5); } const s = tone(sec * 0.7, t => 38 + 70 * Math.exp(-t / 0.35), Math.sin, S); V(s, dec(0.004, 0.1, sec * 0.62)); M(y, s, 0.55); return y; }); return done(C, 0.95, 0.2);
  }
  function suck(sec = 1.55) { const C = crash({ len: sec * 1.15, seed: 77 }); return C.map(c => { const y = c.slice(0, Math.round(sec * S)).reverse(); return fade(y, 0.004, S); }); }   // a crash played backwards, into the beat
  function boom() {   // one kick in an empty hall
    const k = hardKick({ hold: 0.22, rel: 0.16, bark: 0.8 }), H = hall(3.6, S, 0.012), n = k.length + H[0].length, sz = 1 << Math.ceil(Math.log2(n)), low = tone(1.7, t => 41 + 60 * Math.exp(-t / 0.06), Math.sin, S); V(low, dec(0.003, 0.12, 1.5));
    const C = H.map(h => { const y = convolve(k, h, sz).slice(0, n); const m = peak(y); map(y, v => v / m * 0.7); for (let i = 0; i < k.length; i++) y[i] += k[i] * 0.85; M(y, low, 0.55); crush(y, 1.3, 3); return y; }); return done(C, 0.97, 0.4);
  }
  function fft(re, im, inv) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let s = 2; s <= n; s <<= 1) { const h = s >> 1, w0 = (inv ? 1 : -1) * TAU / s, c = Math.cos(w0), d = Math.sin(w0); for (let k = 0; k < n; k += s) { let wr = 1, wi = 0; for (let j = 0; j < h; j++) { const a = k + j, b = a + h, xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const w = wr * c - wi * d; wi = wr * d + wi * c; wr = w; } } } }
  function convolve(x, h, size) { const a = new Float64Array(size), b = new Float64Array(size), c = new Float64Array(size), d = new Float64Array(size); a.set(x); c.set(h); fft(a, b); fft(c, d); for (let i = 0; i < size; i++) { const r = a[i] * c[i] - b[i] * d[i], m = a[i] * d[i] + b[i] * c[i]; a[i] = r / size; b[i] = m / size; } fft(a, b, true); return a; }
  return { hall, riser, downer, suck, boom };
})();
