// The synths of the music kit: the lead, the screech, the pluck.
import { RATE, grain, loopTone } from './dsp.js';
import { forge } from './forge.js';
export const synths = (() => {
  const { map, mix, eq, sweep, peak, norm, fade, down, noise, env, tone, crush, dc, rms, R4, TAU } = forge;
  const S = RATE, E = (x, ...a) => eq(x, a[0], a[1], a[2], a[3], S);
  // something that loops is worked on twice round, and the second round is kept: filters and echoes have settled by then
  const settled = (C, f) => C.map((c, k) => { const n = c.length, x = new Float64Array(2 * n); x.set(c); x.set(c, n); const y = f(x, k) || x; return y.slice(n); });
  const chorus = (x, n, k, depth, base, turns, phase) => { const y = new Float64Array(x.length), L = n; for (let i = 0; i < x.length; i++) { let s = 0; for (let v = 0; v < 3; v++) { const d = (base + depth * Math.sin(TAU * (turns[v] * i / L + v / 3 + phase))) * S, p = i - d, a = Math.floor(p), u = p - a, q = j => x[L + ((j % L) + L) % L]; s += q(a) * (1 - u) + q(a + 1) * u; } y[i] = s / 3; } return y; };
  const squash = (C, amount, sec = 0.012) => { const n = C[0].length, k = Math.exp(-1 / (sec * S)); let e = 0.02; for (let i = 0; i < n; i++) { let p = 0; for (const c of C) p += c[i] * c[i]; e = e * k + (p / C.length) * (1 - k); const g = Math.pow(Math.sqrt(e) / 0.2 + 1e-4, -amount); for (const c of C) c[i] *= g; } return C; };   // both ears together
  // ---- the lead: nine detuned saws, three an octave below, five an octave above, a breath of noise; pushed until they grind against each other, then a chorus and EQ
  function lead(hz, { cents = 34, seed = 1, push = 2.4, below = 0.5, above = 0.42, air = 0.03, size = 65536 } = {}) {
    const saw = (k, f) => Math.pow(k, -0.92) / Math.sqrt(1 + Math.pow(f / 11000, 4)), spread = n => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; return cents * Math.sign(u) * Math.pow(Math.abs(u), 1.25) + (i % 2 ? 1.7 : -1.1); });
    const A = loopTone(hz, saw, { voices: spread(9), size, seed, wide: 1 }), B = loopTone(hz / 2, saw, { voices: [-9, 1, 10], size, seed: seed + 1, wide: 0.4 }), C = loopTone(hz * 2, saw, { voices: spread(5).map(c => c * 0.8), size, seed: seed + 2, wide: 1 }), n = noise(size / S, seed + 3, S), m = noise(size / S, seed + 4, S);
    const L = [[A.l, B.l, C.l, n], [A.r, B.r, C.r, m]].map(([a, b, c, w]) => { const k = [a, b, c].map(q => 0.2 / rms(q)), y = new Float64Array(size); for (let i = 0; i < size; i++) y[i] = a[i] * k[0] + b[i] * k[1] * below + c[i] * k[2] * above + w[i] * air; return y; });
    const D = L.map((c, k) => { const x = new Float64Array(2 * size); x.set(c); x.set(c, size); E(x, 'hp', Math.min(170, hz * 0.45), 0.7); return x; });   // twice round; the second round is kept
    squash(D, 0.62); D.forEach((x, k) => { crush(x, push, 2.5); dc(x, S); const w = chorus(x, size, k, 0.0021, 0.012, [2, 3, 2], k * 0.25); for (let i = 0; i < x.length; i++) x[i] = x[i] * 0.78 + w[i] * 0.5; E(x, 'bell', 480, 0.9, -2.5); E(x, 'bell', 2300, 0.7, 3); E(x, 'bell', 3700, 0.8, -3.5); E(x, 'hi', 7500, 0.7, 1); E(x, 'hp', Math.min(200, hz * 0.45), 0.7); }); squash(D, 0.4, 0.03);
    const out = D.map(x => x.slice(size)), p = Math.max(...out.map(peak)); return { ch: out.map(c => Float32Array.from(c, v => v / p * 0.95)), hz: A.hz };
  }
  // ---- the screech: a hollow, buzzing wave whose resonance is dragged up and down through every note, overdriven afterwards; one hit per call
  function screech(hz, { len = 0.34, seed = 3, from = 700, top = 3400, to = 1300, q = 7, bend = -5 } = {}) {
    const f = t => hz * Math.pow(2, bend / 12 * Math.exp(-t / 0.028)), saw = p => 2 * ((p / TAU) % 1) - 1, sq = p => ((p / TAU) % 1 < 0.32 ? 1 : -1), C = [0, 1].map(c => {
      const x = tone(len, t => f(t) * (1 + (c ? 0.004 : -0.004)), saw); mix(x, tone(len, t => f(t) * (c ? 0.994 : 1.007), sq), 0.55); mix(x, tone(len, t => f(t) * 0.5, sq), 0.4); crush(x, 1.6, 2.5); const F = sweep(), G = sweep();
      map(x, (v, i) => { const t = i / R4, u = t < 0.07 ? t / 0.07 : 1, d = Math.max(0, t - 0.07), cut = d > 0 ? to + (top - to) * Math.exp(-d / 0.12) : from + (top - from) * u * u * (3 - 2 * u); return F(v, cut, q, 'bp') * 2.6 + G(v, cut * 0.8, 1.2, 'lp') * 0.16; });
      eq(x, 'hp', 330, 0.7); crush(x, 6, 3); dc(x); eq(x, 'hp', 380, 0.7); eq(x, 'bell', 1350, 0.7, 4.5); eq(x, 'bell', 4300, 0.7, -6); eq(x, 'lp', 7600, 0.7); crush(x, 1.6, 3); env(x, t => Math.min(1, t / 0.003)); fade(x, 0.02); return down(x); });
    return norm(C, 0.95);
  }
  // ---- the pluck of the quiet part: the same saws, but the filter snaps shut
  function pluck(hz, { len = 0.55, seed = 5, bright = 7000 } = {}) {
    const n = Math.round(len * S), T = loopTone(hz, (k, f) => Math.pow(k, -0.9) / Math.sqrt(1 + Math.pow(f / 12000, 4)), { voices: [-8, -4, -1, 2, 5, 9], size: 32768, seed, wide: 0.9 }), C = [T.l, T.r].map((w, c) => { const x = new Float64Array(n), F = sweep(S), tick = grain(seed + c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / S, cut = hz * 1.1 + bright * Math.exp(-t / 0.045) + 900 * Math.exp(-t / 0.2); x[i] = F(w[i % w.length] + tick() * 0.25 * Math.exp(-t / 0.004), cut, 1.1, 'lp') * Math.min(1, t / 0.0012) * Math.exp(-t / (len * 0.27)); } crush(x, 1.6, 2.5); E(x, 'hp', hz * 0.6, 0.7); return Float32Array.from(fade(x, 0.03, S)); });
    const p = Math.max(...C.map(peak)); C.forEach(c => map(c, v => v / p * 0.95)); return { ch: C, hz: T.hz };
  }
  // ---- an engine under the floor: a low saw that beats against itself, overdriven, with the breath of a fan in it; loops
  function drone(hz, { size = 131072, seed = 7 } = {}) {
    const T = loopTone(hz, (k, f) => Math.pow(k, -0.8) * (0.5 + 1.4 * Math.exp(-(((f - 118) / 70) ** 2)) + 0.5 * Math.exp(-(((f - 520) / 260) ** 2))) / Math.sqrt(1 + Math.pow(f / 1500, 4)), { voices: [-7, 0, 5], size, seed, wide: 0.5 }), turns = Math.round(size / S * 3.2);
    const C = settled([T.l, T.r], (x, k) => { const p = 0.3 / rms(x), n = noise(x.length / S, seed + 3 + k, S), m = x.length / 2; E(n, 'bp', 620, 0.8); for (let i = 0; i < x.length; i++) { const w = 0.72 + 0.28 * Math.sin(TAU * turns * i / m); x[i] = (x[i] * p + n[i % m] * 0.05) * w; } crush(x, 3.4, 2.5, 0.08); dc(x, S); E(x, 'hp', 48, 0.7); E(x, 'bell', 100, 0.9, 3); E(x, 'lp', 2600, 0.7); return x; });
    const p = Math.max(...C.map(peak)); return { ch: C.map(c => Float32Array.from(c, v => v / p * 0.9)), hz: T.hz };
  }
  return { lead, screech, pluck, drone };
})();
