import { points } from '../sim/rules.js';
// The results screen (ROADMAP M3-UI-05, M3-STAT-02): placings and the table, as pure functions on the players of a finished match.
export function newTally() { return { koOf: {}, peak: 0, combo: 0, comboDmg: 0, shield: 0 }; }   // next to p.stats: KOs by victim, highest percent, longest combo (hits, damage), updates behind a shield
// Everybody's place: the winners share the 1st; the others by points (time mode), or whoever stayed in longer, then the stocks, then the lower percent. Equal = the same place.
export function placings(players, won, r) {
  const key = p => (r.mode === 'time' ? [won(p) ? 1 : 0, points(p, r)] : [won(p) ? 1 : 0, p.stocks > 0 ? 1e9 : p.outAt || 0, Math.max(0, p.stocks), -Math.floor(p.hp)]), K = new Map(players.map(p => [p.id, key(p)]));
  const better = (a, b) => { const x = K.get(a.id), y = K.get(b.id); if (x[0] && y[0]) return false; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
  return new Map(players.map(p => [p.id, 1 + players.filter(q => better(q, p)).length]));
}
const share = (n, of) => (of > 0 ? Math.round(n / of * 100) + '%' : '-');
// The rows under the players, who stand in the order of their place: [label, one text per player].
export function resultRows(list, r) {
  const T = p => p.tally || newTally(), rows = [
    ...(r.mode === 'time' ? [['Points', p => points(p, r)]] : []), ['KOs', p => p.stats.kos], ['Falls', p => p.stats.falls], ['Self-destructs', p => p.stats.sds], ['Damage given', p => Math.round(p.stats.dealt) + '%'], ['Damage taken', p => Math.round(p.stats.taken) + '%'],
    ['Highest damage', p => Math.round(T(p).peak) + '%'], ['Longest combo', p => (T(p).combo > 1 ? T(p).combo + ': ' + Math.round(T(p).comboDmg) + '%' : '-')], ['L-cancels', p => share(p.stats.lcOk, p.stats.lcTry)], ['Techs', p => share(p.stats.techOk, p.stats.techTry)], ['Ledge grabs', p => p.ledgeGrabs || 0], ['In shield', p => (T(p).shield / 60).toFixed(1) + ' s'],
  ];
  return rows.map(([label, f]) => [label, ...list.map(p => String(f(p)))]);
}
export const PLACE = ['', '1st', '2nd', '3rd', '4th'];
