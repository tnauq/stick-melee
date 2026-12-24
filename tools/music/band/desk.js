// The mixing desk of the recorded songs (tools/music/songs/*.js, ROADMAP M3-AUD-07): busses with a level each, two echoes, a hall behind everything, and a kick drum that makes room for itself.
//   const desk = makeDesk({ bpm, level: { bus: gain }, soft: { bus: 0..1, how far the kick pushes it down }, duck, echo, far, hall: settings of band/dsp.js, fx: { bus: (pair, sends) => ... } }), K = desk(bars)
//   eq: { bus: [[Hz, Q, dB] | ['hi' | 'lo', Hz, Q, dB], ...] } = what is taken off or added on a bus after its fx
//   under: { bus: [other, depth] } (or several of them) = the bus steps back by `depth` (0..1) while the other one plays
//   K.add(bus, sound or [left, right], seconds, gain, { pan, echo, far, hall }), K.kick(seconds, gain, how), K.down(levels) -> [left, right]; every part has its bars and TAIL seconds of what rings on
'use strict';
const D = require('./dsp.js'), { SR, arr, smooth, onto, SKINS } = D;
const LEAD = 0.05, TAIL = 4;
const kept = new Map(), once = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };   // a sound is made once; the key says everything about it
function makeDesk({ bpm, level = {}, soft = {}, rest = 0.85, duck = 0.58, hold = 2.4, echo = {}, far = {}, hall = {}, fx = {}, eq = {}, under = {}, kick: drum = SKINS.kick, steps = 16 }) {
  const S16 = 15 / bpm;
  return function desk(bars) {
    const len = bars * steps * S16, sec = LEAD + len + TAIL, pair = () => [arr(sec), arr(sec)], B = {}, sends = { echo: pair(), far: pair(), hall: pair() }, kicks = [], bus = n => B[n] || (B[n] = pair()), back = { echo: 1, far: 1, hall: 1 };
    function add(n, x, t, g0 = 1, o = {}) { const two = Array.isArray(x), pan = o.pan || 0, g = g0 * (level[n] || 1), l = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2 * g, r = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2 * g, at = Math.max(0, LEAD + t), X = two ? x[0] : x, Y = two ? x[1] : x, b = bus(n); onto(b[0], X, l, at); onto(b[1], Y, r, at); for (const k in back) if (o[k]) { onto(sends[k][0], X, l * o[k], at); onto(sends[k][1], Y, r * o[k], at); } }
    function kick(t, g = 1, o) { kicks.push([t, g]); add('kick', once('kick' + drum.name + JSON.stringify(o || 0), () => drum(o)), t, g, { hall: o && o.hall }); }
    function down(say) {
      for (const k in fx) if (B[k]) { const y = fx[k](B[k], sends, { S16, bars }); if (y) B[k] = y; }
      for (const k in eq) if (B[k]) for (const q of eq[k]) for (const c of B[k]) if (typeof q[0] === 'string') D.biquad(c, ...q); else D.bell(c, ...q);
      const E = D.pingpong(sends.echo, S16 * (echo.steps || 3), Object.assign({ fb: 0.55, hi: 3600 }, echo)), F = D.pingpong(D.phaser(sends.far, { rate: 0.09, fb: 0.35 }), S16 * (far.steps || 5), Object.assign({ fb: 0.7, hi: 2800, lo: 340, wob: 0.0022 }, far)); for (let c = 0; c < 2; c++) { onto(sends.hall[c], E[c], 0.22); onto(sends.hall[c], F[c], 0.4); }
      const H = D.hall(sends.hall, Object.assign({ time: 5.4, size: 1.3, damp: 4800, low: 230, pre: 0.034 }, hall)), n = E[0].length, out = pair(), room = new Float64Array(n).fill(1);
      for (const [t, g] of kicks) { const a = Math.round((LEAD + t) * SR), w = Math.round(S16 * hold * SR); for (let i = 0; i < w && a + i < n; i++) room[a + i] = Math.min(room[a + i], 1 - duck * Math.min(1, g) * (1 - smooth(i / w, 0, 1))); }
      for (const k in under) for (const [other, depth] of Array.isArray(under[k][0]) ? under[k] : [under[k]]) if (B[k] && B[other]) { const m = B[other], b = B[k]; let e = 0; for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(m[0][i]), Math.abs(m[1][i])); e += (a - e) * (a > e ? 0.004 : 0.00008); const g = 1 - depth * Math.min(1, e / 0.12); b[0][i] *= g; b[1][i] *= g; } }
      for (const [k, b] of Object.entries(Object.assign({}, B, { echo: E, far: F, hall: H }))) { const g = back[k] ? level[k] || 1 : 1, s = k === 'kick' ? 0 : soft[k] === undefined ? rest : soft[k]; let e = 0; for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) { const v = b[c][i] * g * (1 - s + s * room[i]); out[c][i] += v; e += v * v; } if (say) say[k] = Math.round(10 * Math.log10(e / (2 * len * SR) + 1e-9)); }
      return out;
    }
    return { add, kick, down, bus, sec: len, S16 };
  };
}
// PARTS = { name: (K, bars) => ... }, BARS = { name: bars }: renders all of them (or o.only); o.levels prints how loud every bus is
function renderParts(desk, PARTS, BARS, bpm, o = {}) { const parts = {}; for (const p of Object.keys(BARS)) { if (o.only && !o.only.includes(p)) continue; const t0 = Date.now(), K = desk(BARS[p]), say = {}; PARTS[p](K, BARS[p]); parts[p] = K.down(say); process.stdout.write(`${p} ${((Date.now() - t0) / 1000).toFixed(0)}s ${o.levels ? JSON.stringify(say) + '\n' : ''}`); } console.log(); return { parts, bpm, bars: BARS }; }
module.exports = { makeDesk, renderParts, once, LEAD, TAIL };
