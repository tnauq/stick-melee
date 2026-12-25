import { btn, screenHead } from './screens.js';
import { UNLOCKS } from '../data/unlocks.js';
import { advStars } from '../modes/adventure.js';
// The room behind Records > Unlocks (ROADMAP M3-UNL-01, M2-COS-02): who is waiting to be beaten, which hats are there and how to get them. Markup and counting; index.html wires the buttons. Three rows at the top belong to the fighter on the left (own0-2), whoever that is; the arrows under him take the next one.
// How far a condition is, read from the save data D (keys = the fighters): a counter of one fighter or of 'all'; 'stages' = different stages played on; 'best' / 'done' = the best score
// of a solo mode with anybody / how many fighters have finished it; 'open' = something else that is open already; 'course' = one fighter has broken all ten targets; 'tour' / 'star' = the hardest Classic / All-Star cleared (1-5); 'adv' / 'advp' = a place won in Adventure / Adventure+; 'stars' = the stars collected there.
export function unlockValue([what, who], D, keys) {
  const solo = Object.values((D.solo || {})[who] || {}), sum = o => keys.reduce((a, k) => a + ((o || {})[k] || 0), 0);
  if (what === 'adv' || what === 'advp') return ((D[what] || {})[who] || {}).s ? 1 : 0; if (what === 'stars') return advStars(D[who] || {}, who === 'advp');
  if (what === 'tour' || what === 'star') return Math.max(0, ...Object.keys(D[what] || {}).filter(k => who === 'all' || k === who).map(k => D[what][k].diff)); if (what === 'best') return Math.max(0, ...solo); if (what === 'done') return solo.length; if (what === 'course') return ((D.solo || {}).targets || {})[who] ? 1 : 0; if (what === 'open') return D.openAll || (D.open || {})[who] ? 1 : 0;
  if (what === 'stages') return Object.values(D.stages || {}).filter(v => v > 0).length; if (what === 'cups') return D.cups || 0; return who === 'all' ? sum(D[what]) : (D[what] || {})[who] || 0;
}
export function unlockState(u, D, keys) {   // { have, need, met, open }: of its nearest condition
  const L = u.any.map(c => ({ have: Math.min(c[2], unlockValue(c, D, keys)), need: c[2] })).sort((a, b) => b.have / b.need - a.have / a.need), q = L[0];
  return { have: q.have, need: q.need, met: q.have >= q.need, open: !!(D.openAll || (D.open || {})[u.id]) };
}
export function unlocksHtml() {
  return screenHead('v-back', 'Unlocks', '<span id="v-count"></span>') + `<div class="v-cols"><div class="v-you"><canvas id="v-pic" width="300" height="300" aria-hidden="true"></canvas><div class="v-flip">${btn('v-prev', '\u2039', '', 'Fighter before')}<b id="v-who"></b>${btn('v-next', '\u203a', '', 'Next fighter')}</div></div><div class="v-list">`
    + '<h4 id="v-only"></h4>' + [...[0, 1, 2].map(i => ({ id: 'own' + i, hint: '' })), ...UNLOCKS.filter(u => !u.f)].map(u => (u === UNLOCKS[0] ? '<h4>For everybody</h4>' : '') + `<button class="v-row" id="v-${u.id}"><canvas id="v-i-${u.id}" width="96" height="96"></canvas><span class="v-text"><b id="v-n-${u.id}"></b><i id="v-h-${u.id}">${u.hint}</i><span class="v-bar"><span id="v-b-${u.id}"></span></span></span></button>`).join('') + '</div></div>';
}
export function unlockItems() { return ['v-prev', 'v-next', 'v-own0', 'v-own1', 'v-own2', ...UNLOCKS.filter(u => !u.f).map(u => 'v-' + u.id), 'v-back']; }
export function moreToWin(kind, open) {   // the small words behind a headline: how many fighters or stages are still to be won, and where; '' = none. open(id) = it can be picked
  const L = UNLOCKS.filter(u => u.kind === kind && !open(u.id)), adv = L.filter(u => u.any.some(c => c[0] === 'adv')).length, n = adv || L.length;
  return !n ? '' : n + ' more ' + (adv ? 'to win in Adventure' : n > 1 ? 'hide somewhere' : 'hides somewhere');
}
