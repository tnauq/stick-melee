// Tournaments (M5-MODE-01): the bracket as plain data and pure functions on it; index.html plays the matches, src/ui/cup.js shows them.
// A cup = { kind: 'single' | 'double', best: games per match (1, 3, 5), who: [{ name, f, alt, cpu, lv }], seeds: entrant per place, matches, at }.
// A match = { id, side: 'W' | 'L' | 'F', round, n (its place in the round), order (when it is due), p: [entrant, entrant] (null = not known yet, -1 = nobody), score: [games, games], win: null | 0 | 1, next: [id, seat] | null, drop: the same for the loser }.
export const CUP_MIN = 3, CUP_MAX = 32, CUP_BEST = [1, 3, 5], CUP_KINDS = { single: 'Single elimination', double: 'Double elimination' };
export const CUP_NAMES = ['Inkwell', 'Doodle', 'Felt Tip', 'Graphite', 'Crayon', 'Ballpoint', 'Smudge', 'Margin', 'Staple', 'Carbon', 'Eraser', 'Ruler', 'Sketch', 'Blot', 'Compass', 'Stencil', 'Charcoal', 'Pastel', 'Quill', 'Marker', 'Chalk', 'Binder', 'Folio', 'Scribble', 'Tracer', 'Foolscap', 'Hatch', 'Blotter', 'Origami', 'Pushpin', 'Carbon Copy', 'Paperweight'];
export function seedOrder(size) { let L = [0]; while (L.length < size) { const n = L.length * 2; L = L.flatMap(s => [s, n - 1 - s]); } return L; }   // which seed stands where, so that the best two meet in the final
export function newCup({ who, kind = 'double', best = 1, seeds }) {   // seeds = the entrants in the order of their strength (or drawn)
  const N = who.length, size = 2 ** Math.ceil(Math.log2(Math.max(2, N))), k = Math.log2(size), M = [], add = (side, round, n, order) => { const m = { id: M.length, side, round, n, order, p: [null, null], score: [0, 0], win: null, next: null, drop: null }; M.push(m); return m; }, order = seeds || who.map((_, i) => i);
  const W = []; for (let r = 1; r <= k; r++) W.push(Array.from({ length: size / 2 ** r }, (_, i) => add('W', r, i, r === 1 ? 0 : 2 * r - 3))); W.forEach((R, r) => R.forEach((m, i) => { if (W[r + 1]) m.next = [W[r + 1][i >> 1].id, i & 1]; }));
  if (kind === 'double') {
    const L = []; let c = size / 4; L.push(Array.from({ length: c }, (_, i) => add('L', 1, i, 1))); W[0].forEach((m, i) => { m.drop = [L[0][i >> 1].id, i & 1]; });
    for (let w = 2; w <= k; w++) { const up = L[L.length - 1], R = Array.from({ length: c }, (_, i) => add('L', 2 * w - 2, i, 2 * w - 2)); up.forEach((m, i) => { m.next = [R[i].id, 0]; }); W[w - 1].forEach((m, i) => { m.drop = [R[w % 2 === 0 ? c - 1 - i : (i + (c >> 1)) % c].id, 1]; }); L.push(R); if (c > 1) { c /= 2; const Q = Array.from({ length: c }, (_, i) => add('L', 2 * w - 1, i, 2 * w - 1)); R.forEach((m, i) => { m.next = [Q[i >> 1].id, i & 1]; }); L.push(Q); } }
    const G = add('F', 1, 0, 98), H = add('F', 2, 0, 99); W[k - 1][0].next = [G.id, 0]; L[L.length - 1][0].next = [G.id, 1]; G.next = [H.id, 0]; G.drop = [H.id, 1];   // the second final is only played when the one from the losers' side wins the first
  }
  const B = { kind, best, who, seeds: order, matches: M }; seedOrder(size).forEach((s, i) => { M[W[0][i >> 1].id].p[i & 1] = s < N ? order[s] : -1; }); settle(B); return B;
}
function settle(B) {   // walkovers: whoever has nobody opposite goes on without a game
  for (let on = true; on;) { on = false; for (const m of B.matches) if (m.win === null && m.p[0] !== null && m.p[1] !== null && (m.p[0] === -1 || m.p[1] === -1)) { m.win = m.p[0] === -1 ? 1 : 0; m.free = true; pass(B, m); on = true; } }
}
function pass(B, m) { const w = m.p[m.win], l = m.p[1 - m.win]; if (m.side === 'F' && m.round === 1 && m.win === 0) return; if (m.next) B.matches[m.next[0]].p[m.next[1]] = w; if (m.drop) B.matches[m.drop[0]].p[m.drop[1]] = l; }
export function cupGame(B, id, seat) {   // one game of match id goes to seat 0 or 1 -> true when that decides the match
  const m = B.matches[id]; if (!m || m.win !== null || m.p.some(p => p === null || p < 0)) return false; if (++m.score[seat] < (B.best + 1) / 2) return false; m.win = seat; pass(B, m); settle(B); return true;
}
export function cupReady(B) { return B.matches.filter(m => m.win === null && m.p.every(p => p !== null && p >= 0)).sort((a, b) => a.order - b.order || (a.side < b.side ? 1 : a.side > b.side ? -1 : 0) || a.n - b.n); }   // the matches that can be played now, the next one first
export function cupOver(B) { const F = B.matches.filter(m => m.side === 'F'), last = F.length ? F.find(m => m.round === 2 && m.win !== null) || (F[0].win === 0 ? F[0] : null) : B.matches.filter(m => m.side === 'W').sort((a, b) => b.round - a.round)[0]; return last && last.win !== null ? last : null; }   // the match that decided it, or null
export function cupPlaces(B) {   // [[entrant, place], ...], best first; those who went out in the same round share a place
  const end = cupOver(B), out = []; if (!end) return []; out.push([end.p[end.win], 1], [end.p[1 - end.win], 2]); const seen = new Set(out.map(q => q[0])), gone = B.matches.filter(m => m.win !== null && !m.free && (B.kind === 'double' ? m.side === 'L' : m.side === 'W')).map(m => ({ who: m.p[1 - m.win], order: m.order })).filter(q => q.who >= 0 && !seen.has(q.who)).sort((a, b) => b.order - a.order);
  gone.forEach((q, i) => { const same = i > 0 && gone[i - 1].order === q.order; out.push([q.who, same ? out[out.length - 1][1] : out.length + 1]); }); return out;
}
export function roundName(B, m) { const k = Math.max(...B.matches.filter(q => q.side === 'W').map(q => q.round)), l = Math.max(0, ...B.matches.filter(q => q.side === 'L').map(q => q.round)), left = k - m.round; if (m.side === 'F') return m.round === 1 ? 'Grand final' : 'Grand final, reset'; if (m.side === 'L') return m.round === l ? "Losers' final" : "Losers' round " + m.round; const W = B.kind === 'double' ? "Winners' " : ''; return left === 0 ? (W ? "Winners' final" : 'Final') : left === 1 ? (W ? W + 'semi-final' : 'Semi-final') : left === 2 ? (W ? W + 'quarter-final' : 'Quarter-final') : (W || '') + (W ? 'round ' : 'Round ') + m.round; }
export function cleanCup(raw, keys) {   // a stored cup, checked; null = not usable
  try {
    if (!raw || !CUP_KINDS[raw.kind] || !CUP_BEST.includes(raw.best) || !Array.isArray(raw.who) || raw.who.length < CUP_MIN || raw.who.length > CUP_MAX) return null; const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
    const who = raw.who.map((w, i) => ({ name: String((w && w.name) || 'Player ' + (i + 1)).replace(/[^\p{L}\p{N} .'!?+-]/gu, '').slice(0, 16) || '?', f: keys.includes(w && w.f) ? w.f : keys[0], alt: int(w && w.alt, 0, 5, 0), cpu: !!(w && w.cpu), lv: int(w && w.lv, 1, 10, 5) })), N = who.length, seeds = (raw.seeds || []).slice(); if (seeds.length !== N || new Set(seeds).size !== N || !seeds.every(s => int(s, 0, N - 1, -1) >= 0)) return null;
    const B = newCup({ who, kind: raw.kind, best: raw.best, seeds }), need = (raw.best + 1) / 2, S = (raw.matches || []).map(m => (m && Array.isArray(m.score) ? [int(m.score[0], 0, need, 0), int(m.score[1], 0, need, 0)] : [0, 0])); for (let on = true; on;) { on = false; for (const m of cupReady(B)) { const s = S[m.id]; if (!s || (m.score[0] === s[0] && m.score[1] === s[1])) continue; const seat = s[0] < need && s[1] < need ? -1 : s[0] === need ? 0 : 1; m.score = seat < 0 ? s : [Math.min(s[0], seat === 0 ? need - 1 : need), Math.min(s[1], seat === 1 ? need - 1 : need)]; if (seat >= 0) { cupGame(B, m.id, seat); on = true; } } }
    return B;
  } catch (e) { return null; }
}
