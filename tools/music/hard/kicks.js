// The kick and the reverse bass of early hardstyle (owner's notes, 2026-12-22).
import { forge } from './forge.js';
export const kicks = (() => {
  const { arr, map, mix, eq, norm, fade, down, noise, env, dec, tone, crush, dc, talk, rms, R4 } = forge;
  const level = (x, r) => { const k = r / rms(x); return map(x, v => v * k); };
  // the roar: a sine at the key note with a little rough air, through three distortions with an EQ before each; `opening`(t) = its loudness on the way in (quiet = round, loud = a wall)
  const DEF = { a1: 15, bias: 0.3, lo: -10, loHz: 160, g1: 9.6, mid: 830, q1: 0.6, g2: -0.5, a2: 4.4, g3: 1, hz3: 1650, a3: 1.5, lp: 6600, low: 0.6, lo3: -12 };   // 2026-12-23, after the listener's notes: less fuzz, more ground, and a hole at 1 to 3 kHz for the tune
  function roar(T, f, { opening = () => 1, bark = 1, grit = 0.1, seed = 7, wah = null, P = DEF } = {}) {
    let x = tone(T, f); const air = eq(eq(noise(T, seed), 'bp', 900, 0.6), 'lp', 4000); map(x, (v, i) => (v + grit * 3 * air[i]) * opening(i / R4)); const clean = tone(T, f); env(clean, opening);
    { const F = v => v / Math.pow(1 + v * v * v * v, 0.25); map(x, (v, i) => { const b = P.bias * opening(i / R4); return F((v + b) * P.a1) - F(b * P.a1); }); } dc(x);   // lopsided in proportion to its loudness, so that it opens evenly
    eq(x, 'lo', P.loHz, 0.7, P.lo); eq(x, 'bell', P.mid, P.q1, P.g1 * bark); eq(x, 'bell', 185, 0.9, P.g2); crush(x, P.a2, 4, -0.06); dc(x);
    if (wah) talk(x, wah[0], wah[1], 1.4, 1.5, T);
    eq(x, 'bell', P.hz3, 0.9, P.g3); eq(x, 'bell', 3800, 1.2, -4); eq(x, 'lp', P.lp, 0.6); crush(x, P.a3, 3); dc(x); eq(x, 'lo', 80, 0.8, P.lo3);
    const sub = crush(clean, 1.7, 2.5); eq(sub, 'lp', 120, 0.6); return [x, sub];
  }
  function hardKick({ hz = 49, hold = 0.12, rel = 0.05, bark = 1, tok = 1, seed = 5, low = DEF.low, fall = [1900, 0.0015, 560, 0.0085, 150, 0.036], hard = 9, voice = 760, wood = 340, body = 0, dark = 0 } = {}) {
    const T = hold + rel + 0.02, [a, p, b, q, c, r] = fall, f = t => hz + a * Math.exp(-t / p) + b * Math.exp(-t / q) + c * Math.exp(-t / r);
    // punch: the fall from a click to the thump
    const P = tone(T, f); mix(P, env(eq(noise(0.012, seed), 'hp', 2500), dec(0.0002, 0.001, 0.01)), 0.6 * tok); crush(P, hard, 3, 0.2); dc(P); eq(P, 'lo', 90, 0.7, -4); eq(P, 'bell', voice, 0.75, 7); crush(P, 1 + hard * 0.22, 3, -0.1); dc(P); eq(P, 'bell', voice * 2, 0.9, 3); eq(P, 'bell', 3600, 1.2, -4); eq(P, 'lp', 8000, 0.6); crush(P, 1.6, 2.5); dc(P); norm(P, 1);
    // tail: the roar, in phase with the punch, fading in under it
    const [R, sub] = roar(T, f, { bark, seed }); eq(R, 'bell', 400, 0.7, -4.5); eq(R, 'bell', 2300, 0.7, -5); if (dark) { eq(R, 'lp', dark, 0.7); eq(R, 'bell', 620, 0.7, 2.5); } eq(R, 'bell', 210, 0.8, 2.5); level(R, dark ? 0.44 : 0.5); level(sub, low); mix(R, sub);
    const x = arr(T); map(x, (v, i) => { const t = i / R4, u = Math.min(1, Math.max(0, (t - 0.028) / 0.05)), c = Math.cos(u * Math.PI / 2), s = Math.sin(u * Math.PI / 2); return P[i] * 0.95 * c + R[i] * 1.05 * s; });
    const w = env(tone(0.03, t => wood + wood * 3.2 * Math.exp(-t / 0.0035)), dec(0.0002, 0.002, 0.028)); mix(w, env(eq(noise(0.02, seed + 1), 'bp', 3100, 0.7), dec(0.0002, 0.0015, 0.016)), 1.2); crush(w, 3, 3); mix(x, w, 0.6 * tok); eq(x, 'bell', 250, 0.9, -1.5); if (body) eq(x, 'bell', 215, 0.8, body); eq(x, 'bell', 1900, 0.8, -2.5);
    crush(x, 1.25, 4); env(x, t => (t < hold ? 1 : Math.max(0, 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (t - hold) / rel)))));
    return norm(down(x), 0.97);
  }
  function reverseBass({ hz = 49, len = 0.25, bark = 1, curve = 1.5, low = DEF.low, seed = 9, dark = 0 } = {}) {
    const T = len, u = t => Math.min(1, t / (T * 0.86)), [x, sub] = roar(T, t => hz * (0.965 + 0.04 * u(t) * u(t)), { opening: t => 0.02 + 0.98 * Math.pow(u(t), 2.2), bark, seed, wah: [240, 900], low });
    if (dark) eq(x, 'lp', dark, 0.7); level(x, dark ? 0.38 : 0.44); level(sub, low); mix(x, sub); eq(x, 'bell', 260, 0.9, -2.5); eq(x, 'bell', 1900, 0.8, -2.5); crush(x, 1.2, 4); env(x, t => Math.pow(Math.min(1, t / (T * 0.7)), curve)); fade(x, 0.006); return norm(down(x), 0.97);
  }
  return { hardKick, reverseBass };
})();
