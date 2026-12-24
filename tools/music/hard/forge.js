// The workshop of the music kit (owner's notes on sound, 2026-12-22): oscillators, noise, filters, EQ, distortion. Everything that distorts is computed at four times the rate, so that it adds overtones and no hash.
// Pure: numbers in, arrays out. `x` = an array that is changed in place and returned; times in seconds.
import { RATE, grain } from './dsp.js';
export const forge = (() => {
  const HI = 4, R4 = RATE * HI, TAU = Math.PI * 2;
  const arr = (sec, rate = R4) => new Float64Array(Math.max(1, Math.round(sec * rate)));
  const map = (x, f) => { for (let i = 0; i < x.length; i++) x[i] = f(x[i], i); return x; };
  const mix = (out, x, g = 1, at = 0, rate = R4) => { const n = Math.round(at * rate); for (let i = 0; i < x.length && i + n < out.length; i++) if (i + n >= 0) out[i + n] += x[i] * g; return out; };
  // biquad (RBJ), in place: lp hp bp (peak 0 dB) bell lo (shelf) hi (shelf) notch
  function eq(x, type, hz, q = 0.707, db = 0, rate = R4) {
    const w = TAU * Math.min(hz, rate * 0.49) / rate, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = Math.pow(10, db / 40), r = 2 * Math.sqrt(A) * al; let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') { b1 = 1 - c; b0 = b2 = b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'hp') { b1 = -(1 + c); b0 = b2 = -b1 / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'notch') { b0 = b2 = 1; b1 = -2 * c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    else if (type === 'bell') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
    else if (type === 'lo') { b0 = A * (A + 1 - (A - 1) * c + r); b1 = 2 * A * (A - 1 - (A + 1) * c); b2 = A * (A + 1 - (A - 1) * c - r); a0 = A + 1 + (A - 1) * c + r; a1 = -2 * (A - 1 + (A + 1) * c); a2 = A + 1 + (A - 1) * c - r; }
    else { b0 = A * (A + 1 + (A - 1) * c + r); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - r); a0 = A + 1 - (A - 1) * c + r; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - r; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0; let z1 = 0, z2 = 0;
    for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; } return x;
  }
  function sweep(rate = R4) {   // a filter whose cutoff may move
    let a = 0, b = 0; return (x, hz, q, mode) => { const g = Math.tan(Math.PI * Math.min(hz, rate * 0.45) / rate), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; return mode === 'lp' ? v2 : mode === 'bp' ? v1 * k : x - k * v1 - v2; };
  }
  const drive = (x, d, bias = 0) => { const o = Math.tanh(bias * d); let m = 0; map(x, v => Math.tanh((v + bias) * d) - o); return x; };
  const clip = (x, c = 1) => map(x, v => { const a = Math.abs(v) / c; return a < 0.7 ? v : Math.sign(v) * c * (0.7 + 0.3 * Math.tanh((a - 0.7) / 0.3)); });
  const peak = x => { let m = 1e-12; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
  const norm = (x, p = 1) => { const C = Array.isArray(x) ? x : [x], k = p / Math.max(...C.map(peak)); C.forEach(c => map(c, v => v * k)); return x; };
  const fade = (x, sec, rate = R4) => { const n = Math.min(x.length, Math.round(sec * rate)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / n); return x; };
  let FIR = null;
  function down(x) {   // four times the rate -> RATE, with a steep, linear-phase low pass
    const N = 96; if (!FIR) { FIR = new Float64Array(2 * N + 1); let s = 0; for (let i = -N; i <= N; i++) { const t = i / HI, w = 0.42 + 0.5 * Math.cos(Math.PI * i / N) + 0.08 * Math.cos(2 * Math.PI * i / N), v = (i ? Math.sin(Math.PI * t * 0.92) / (Math.PI * t) : 0.92) * w; FIR[i + N] = v; s += v; } for (let i = 0; i < FIR.length; i++) FIR[i] /= s; }
    const out = new Float32Array(Math.ceil(x.length / HI)); for (let i = 0; i < out.length; i++) { const c = i * HI; let s = 0; const a = Math.max(0, c - N), b = Math.min(x.length - 1, c + N); for (let j = a; j <= b; j++) s += x[j] * FIR[j - c + N]; out[i] = s; } return out;
  }
  const noise = (sec, seed, rate = R4) => { const R = grain(seed), x = arr(sec, rate); return map(x, () => R()); };
  const env = (x, f, rate = R4) => map(x, (v, i) => v * f(i / rate));
  const dec = (a, h, d) => t => (t < a ? t / a : t < a + h ? 1 : Math.exp(-(t - a - h) * 6.9 / d));   // attack, hold, decay (to -60 dB)
  const tone = (sec, f, wave = Math.sin, rate = R4) => { const x = arr(sec, rate); let p = 0; return map(x, (v, i) => { const y = wave(p * TAU); p += f(i / rate) / rate; return y; }); };
  const db = v => Math.pow(10, v / 20);
  // hard distortion: d = how much it is pushed, n = how hard the edge is (2 soft .. 8 a brick wall), bias = lopsided (even overtones, fuller)
  const crush = (x, d, n = 4, bias = 0) => { const f = v => v / Math.pow(1 + Math.pow(Math.abs(v), n), 1 / n), o = f(bias * d); return map(x, v => f((v + bias) * d) - o); };
  const dc = (x, rate = R4) => eq(x, 'hp', 18, 0.707, 0, rate);
  const talk = (x, from, to, q, g, T) => { const F = sweep(); return map(x, (v, i) => { const u = Math.min(1, i / R4 / T); return v + g * F(v, from * Math.pow(to / from, u), q, 'bp'); }); };   // a resonance that moves: the sound opens like a mouth
  const rms = x => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
  return { arr, map, mix, eq, sweep, drive, clip, peak, norm, fade, down, noise, env, dec, tone, db, crush, dc, talk, rms, HI, R4, TAU };
})();
