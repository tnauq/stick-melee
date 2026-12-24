import { btn, screenHead } from './screens.js';
import { SERIES_NAMES, STARTERS, COUNTERPICKS, seriesTurn, seriesOver } from '../modes/series.js';
// The screen between the games of a set (ROADMAP M4-NET-08): the stages that are struck, banned and picked, then the fighters.
export const SERIES_STAGES = [...STARTERS, ...COUNTERPICKS];
export function seriesHtml(names, keys, fighters) {   // names of the stages; the fighters' keys and names
  return screenHead('sr-back', '<span id="sr-title"></span>', '<b id="sr-score"></b>') + '<div id="sr-say" aria-live="polite"></div><div id="sr-more"></div>'
    + `<div id="sr-grid">${SERIES_STAGES.map((k, i) => `<button id="sr-${k}"><canvas id="sr-i-${k}" width="320" height="180"></canvas><span>${names[i]}</span><b id="sr-w-${k}"></b></button>`).join('')}</div>`
    + `<div id="sr-who" class="hidden"><div id="sr-fgrid">${keys.map((k, i) => `<button id="sr-f-${k}" aria-label="${fighters[i]}"><canvas id="sr-j-${k}" width="150" height="112"></canvas><span>${fighters[i]}</span></button>`).join('')}</div><div class="row s-foot">${btn('sr-keep', '', 'big')}</div></div>`;
}
export function seriesItems(keys) { return ['sr-keep', ...SERIES_STAGES.map(k => 'sr-' + k), ...keys.map(k => 'sr-f-' + k), 'sr-back']; }
const upTo = ['', 'one stage', 'two stages', 'three stages'];
export function seriesWords(S, names, me = -1) {   // [headline, line below] for whoever's turn it is; me = the seat of this device in an online match
  const q = seriesTurn(S); if (!q) return [names[0] + ' and ' + names[1] + ': here we go', '']; const you = q.seat === me, who = you ? 'You' : names[q.seat], s = you ? '' : 's';
  if (q.what === 'strike') return [`${who} strike${s} ${upTo[q.n]}`, 'By turns, until one is left: there the first game is played.'];
  if (q.what === 'ban') return [`${who} ban${s} one stage`, `Then ${1 - q.seat === me ? 'you pick' : names[1 - q.seat] + ' picks'} one of the others.`];
  if (q.what === 'pick') return [`${who} pick${s} the stage`, S.all.length - S.gone.length > q.list.length ? (you ? 'Not the one you last won on.' : 'Not the one of the last win.') : ''];
  return [`${who} may change fighters`, 'The one who won goes first.'];
}
export function seriesScore(S, names) { return names[0] + '\u2002' + S.score[0] + ' : ' + S.score[1] + '\u2002' + names[1]; }
export function seriesAfter(S, names) {   // under the results: [headline or '', the score]
  const w = seriesOver(S), [a, b] = S.score, k = a >= b ? 0 : 1, s = names[k] === 'You' ? '' : 's', score = Math.max(a, b) + ' : ' + Math.min(a, b), best = SERIES_NAMES[S.best] + ': ';
  return w >= 0 ? [names[w].toUpperCase() + ` WIN${s.toUpperCase()} THE SET!`, best + score] : ['', best + (a === b ? 'it stands ' + score : `${names[k]} lead${s} ${score}`)];
}
