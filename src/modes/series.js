// A set of games between two (ROADMAP M4-NET-08, M5-MODE-01): who chooses the stage, and when it is over. Plain data and pure functions; both ends of a line hold the same one and check each other's steps with it.
// The flow of the tournaments: for the first game the five starters are struck one after the other (one, two, one) and what is left is played. For every later game the winner bans a stage (not in a best of five),
// the loser picks one of the others, only not the one he last won on; then the winner may change his fighter, and after him the loser.
export const SERIES_BEST = [1, 3, 5], SERIES_NAMES = { 1: 'One game', 3: 'Best of 3', 5: 'Best of 5' }, STARTERS = ['battlefield', 'storyheights', 'dreamfields', 'fountain', 'arena'], COUNTERPICKS = ['fd'];   // owner decision 52: as at newer events, which play the model of Arena Shift frozen (formsOn)
export function newSeries({ best = 3, first = 0, stages, fixed = false }) {   // first = the seat (0 or 1) that strikes first; stages = what is open here; fixed = nobody may change his fighter (a tournament)
  return { best: SERIES_BEST.includes(best) ? best : 3, first: first === 1 ? 1 : 0, fixed: !!fixed, start: STARTERS.filter(k => stages.includes(k)), all: [...STARTERS, ...COUNTERPICKS].filter(k => stages.includes(k)), score: [0, 0], games: [], gone: [], stage: null, turn: 0 };   // games: [stage, who won], the last one at the end
}
const lastWin = (S, seat) => { for (let i = S.games.length - 1; i >= 0; i--) if (S.games[i][1] === seat) return S.games[i][0]; return null; };
function seriesPlan(S) {   // the steps before the next game: [seat, what]
  if (!S.games.length) return Array.from({ length: Math.max(0, S.start.length - 1) }, (_, i) => [((i + 1) >> 1) % 2 ? 1 - S.first : S.first, 'strike']);
  const w = S.games[S.games.length - 1][1], L = S.best === 5 ? [] : [[w, 'ban']]; L.push([1 - w, 'pick']); return S.fixed ? L : L.concat([[w, 'fighter'], [1 - w, 'fighter']]);
}
export function seriesTurn(S) {   // whose turn it is: { seat, what: 'strike' | 'ban' | 'pick' | 'fighter', n: how many in a row, list: the stages he may name }, or null: all is settled
  const P = seriesPlan(S), q = P[S.turn]; if (!q) return null; let n = 1; while (P[S.turn + n] && P[S.turn + n][0] === q[0] && P[S.turn + n][1] === q[1]) n++;
  return { seat: q[0], what: q[1], n, list: q[1] === 'fighter' ? [] : (S.games.length ? S.all : S.start).filter(k => !S.gone.includes(k) && !(q[1] === 'pick' && k === lastWin(S, q[0]))) };
}
export function seriesTake(S, seat, k) {   // seat names a stage, or a fighter (that one the caller checks) -> true when it was his turn and he may
  const q = seriesTurn(S); if (!q || q.seat !== seat || (q.what !== 'fighter' && !q.list.includes(k))) return false; if (q.what === 'pick') S.stage = k; else if (q.what !== 'fighter') S.gone.push(k); S.turn++;
  if (!S.stage && !S.games.length && !seriesTurn(S)) S.stage = S.start.find(s => !S.gone.includes(s)); return true;
}
export function seriesWon(S, seat) { S.score[seat]++; S.games.push([S.stage, seat]); S.gone = []; S.stage = null; S.turn = 0; return seriesOver(S) >= 0; }   // a game is over -> true when that decides the set
export function seriesOver(S) { return S.score.findIndex(n => n >= (S.best + 1) / 2); }   // the seat that has won the set, or -1
export function cleanSeries(raw, best, stages, score) {   // a stored one, checked: its games are played again; null when it does not fit the score it should have
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.games)) return null; const S = newSeries({ best, first: raw.first, stages, fixed: raw.fixed === true });
  for (const g of raw.games) { if (!Array.isArray(g) || !S.all.includes(g[0]) || (g[1] !== 0 && g[1] !== 1) || seriesOver(S) >= 0) return null; S.stage = g[0]; seriesWon(S, g[1]); } return S.score.join() === score.join() ? S : null;
}
