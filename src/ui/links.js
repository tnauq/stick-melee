// A replay in the address of the page (ROADMAP M5-NET-04): nobody has to send a file, and no server keeps anything, because what stands behind the # of an address never leaves the browser that opens it.
//   linkOf(R, base) -> the whole address, '' when it has become too long; readLink(hash, K) -> the replay, or null
// Inside: '1', then base64 (the alphabet for addresses) of squeezed bytes: two for the length of a JSON text (the replay as its file has it, without tapes and checksums; t = how long the tapes are, x = every fifth checksum), the text, the tapes.
import { readReplay, replayFile } from './replays.js';
export const LINK_MAX = 8000;   // characters behind the #r=: what every browser and nearly every messenger lets through

// ---- bytes in as few bytes as possible. Every bit is foretold from what came before it: six guesses, each from another piece of the past, weighed by how well they have done so far. What is written is only how far the guess
// was off (an arithmetic coder). Whole numbers and the four basic operations only, so that every browser foretells the same; for these tapes a good fifth shorter than zip.
export const squeezer = (() => {
  const CURVE = [1, 2, 4, 6, 10, 17, 28, 45, 74, 120, 194, 311, 488, 747, 1102, 1546, 2048, 2550, 2994, 3349, 3608, 3785, 3902, 3976, 4022, 4051, 4068, 4079, 4086, 4090, 4092, 4094, 4095];   // 4096 / (1 + e^(-x / 2)), x = -16 .. 16
  const chance = d => (d > 2047 ? 4095 : d < -2047 ? 1 : (CURVE[(d >> 7) + 16] * (128 - (d & 127)) + CURVE[(d >> 7) + 17] * (d & 127) + 64) >> 7), BACK = new Int16Array(4096).fill(2047); { let at = 0; for (let x = -2047; x <= 2047; x++) for (const v = chance(x); at <= v; at++) BACK[at] = x; }
  const SIZE = 1 << 16, WAYS = 6, SURE = 250;
  function model(prime) {
    const P = Array.from({ length: WAYS }, () => new Uint16Array(SIZE).fill(32768)), N = Array.from({ length: WAYS }, () => new Uint8Array(SIZE)), W = new Float64Array(256 * WAYS).fill(0.25), at = new Int32Array(WAYS), from = new Int32Array(WAYS), S = new Float64Array(WAYS); let part = 1, b1 = 0, b2 = 0, b3 = 0, big = 0, big2 = 0, p = 2048;
    const past = () => { const run = b1 < 64, K = [0, b1 + 1, (b1 << 8 | b2) + 1000, (b1 << 16 | b2 << 8 | b3) + 70000, (big << 8 | (run ? 1 : 0)) + 5000, big << 16 | big2 << 8 | (run ? b1 >> 2 : 64)]; for (let i = 0; i < WAYS; i++) from[i] = Math.imul(K[i] + 1, 0x2F0B4C47 + i * 0x1000193); };   // big = the last bytes that are no pause of a tape
    const guess = () => { let sum = 0; for (let i = 0, w = part * WAYS; i < WAYS; i++) { const k = at[i] = Math.imul(from[i] ^ Math.imul(part, 0x5bd1e995), 0x9E3779B1) >>> 16; S[i] = N[i][k] ? BACK[P[i][k] >> 4] : 0; sum += S[i] * W[w + i]; } p = Math.max(1, Math.min(4094, chance(Math.max(-2048, Math.min(2048, Math.round(sum)))))); };
    const learn = bit => { const off = ((bit << 12) - p) * 0.00000001; for (let i = 0, w = part * WAYS; i < WAYS; i++) { const k = at[i], n = N[i][k], q = P[i][k]; W[w + i] += S[i] * off; P[i][k] = q + Math.trunc(((bit ? 65535 : 0) - q) / (n + 1.6)); if (n < SURE) N[i][k] = n + 1; } part = part << 1 | bit; if (part > 255) { b3 = b2; b2 = b1; b1 = part & 255; if (b1 >= 64) { big2 = big; big = b1; } part = 1; past(); } guess(); };
    past(); guess(); for (const b of prime) for (let k = 7; k >= 0; k--) learn(b >> k & 1); return { mid: (lo, hi) => lo + Math.floor((hi - lo) / 4096) * p + Math.floor((hi - lo) % 4096 * p / 4096), learn };
  }
  return {
    squeeze(B, prime = []) { const M = model(prime), out = []; let lo = 0, hi = 4294967295; for (const b of B) for (let k = 7; k >= 0; k--) { const bit = b >> k & 1, m = M.mid(lo, hi); if (bit) hi = m; else lo = m + 1; M.learn(bit); while (((lo ^ hi) & 0xff000000) === 0) { out.push(hi >>> 24); lo = (lo << 8) >>> 0; hi = ((hi << 8) | 255) >>> 0; } } out.push(hi >>> 24); return Uint8Array.from(out); },
    opener(D, prime = []) { const M = model(prime); let lo = 0, hi = 4294967295, x = 0, i = 0; const next = () => { const v = i < D.length ? D[i] : 0; i++; return v; }; for (let k = 0; k < 4; k++) x = ((x << 8) | next()) >>> 0;   // -> a function that takes the next n bytes
      return n => { const out = new Uint8Array(n); for (let j = 0; j < n; j++) { let b = 1; while (b < 256) { const m = M.mid(lo, hi), bit = x <= m ? 1 : 0; if (bit) hi = m; else lo = m + 1; M.learn(bit); b = b << 1 | bit; while (((lo ^ hi) & 0xff000000) === 0) { lo = (lo << 8) >>> 0; hi = ((hi << 8) | 255) >>> 0; x = ((x << 8) | next()) >>> 0; } } out[j] = b & 255; } return out; }; },
  };
})();

// what the text of nearly every replay looks like, so that only the differences cost anything (part of the format: a change needs a new number in front)
const PRIME = '{"game":"stick-melee","kind":"replay","id":1766600000000,"at":1766600000000,"name":"","mode":"versus","tour":null,"adv":null,"star":null,"f":null,"alt":0,"slots":[{"f":"stick","alt":0,"cpu":false,"lv":0,"team":-1},{"f":"brick","alt":0,"cpu":true,"lv":5,"team":-1},{"f":"zip","alt":0,"cpu":true,"lv":9,"team":1}],"ff":false,"rules":{"mode":"stock","stocks":3,"time":8,"hp":150,"sudden":true,"ledges":0,"sd":1,"wobble":false,"damage":1,"launch":1,"handicap":"off","pause":true,"special":"","items":"off","without":"","hazards":true,"teams":false,"ff":false,"hc":null},"set":{"p1":"stick","p2":"stick","alt1":0,"alt2":0,"players":2,"level":1,"cpuLevel":5,"stage":"battlefield","hazards":true,"items":"off","chargeToggle":false,"autoLCancel":false},"stage":"battlefield","frame":1200,"countdown":180,"seeds":[1234567890,2345678901],"len":3600,"who":[{"f":"stick","alt":0,"cpu":false,"id":0},{"f":"brick","alt":0,"cpu":true,"id":1}],"won":[0],"t":[800,900,null],"x":[3456789012,456789012]}';
const linkText = t => new TextEncoder().encode(t), linkWords = B => new TextDecoder().decode(B);
const linkCode = B => btoa(Array.from(B, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), linkBytes = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export function linkOf(R, base = '') {
  const o = JSON.parse(replayFile(Object.assign({}, R, { tapes: [], prints: [] }))); delete o.tapes; delete o.prints; delete o.keep; o.t = R.tapes.map(B => (B ? B.length : null)); o.x = (R.prints || []).filter((v, i) => i % 5 === 4).map(v => (v === undefined ? null : v)); if (o.t.reduce((a, n) => a + (n || 0), 0) > LINK_MAX * 9) return '';
  const J = linkText(JSON.stringify(o)), all = new Uint8Array(2 + J.length + o.t.reduce((a, n) => a + (n || 0), 0)); all[0] = J.length >> 8; all[1] = J.length & 255; all.set(J, 2); let at = 2 + J.length; R.tapes.forEach(B => { if (B) { all.set(B, at); at += B.length; } });
  const code = '1' + linkCode(squeezer.squeeze(all, linkText(PRIME))); return code.length > LINK_MAX ? '' : base + '#r=' + code;
}
export function readLink(hash, K) {   // K as for readReplay: whatever comes in is checked by it, piece by piece
  try {
    const m = /^#?r=1([\w-]{8,})$/.exec(hash || ''); if (!m || m[1].length > LINK_MAX * 2) return null; const take = squeezer.opener(linkBytes(m[1]), linkText(PRIME)), [a, b] = take(2), n = a << 8 | b; if (n > 8000) return null; const o = JSON.parse(linkWords(take(n))), T = (Array.isArray(o.t) ? o.t : []).slice(0, 4);
    if (T.some(v => v !== null && !(Number.isInteger(v) && v >= 0 && v < 200000))) return null; o.tapes = T.map(v => (v === null ? null : btoa(Array.from(take(v), c => String.fromCharCode(c)).join('')))); const R = readReplay(JSON.stringify(o), K); if (!R) return null;
    (Array.isArray(o.x) ? o.x : []).slice(0, 800).forEach((v, i) => { if (Number.isInteger(v) && v >= 0 && v <= 4294967295) R.prints[i * 5 + 4] = v; }); R.keep = false; return R;
  } catch (e) { return null; }
}
