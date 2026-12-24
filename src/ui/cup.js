import { btn, screenHead } from './screens.js';
import { CUP_MAX, CUP_KINDS, cupReady, cupOver, cupPlaces, roundName } from '../modes/bracket.js';
// The tournament's screen (M5-MODE-01): its markup, where every match stands in the picture of the bracket, and the words. index.html wires the buttons and plays the matches.
export const CUP_BOX = { w: 156, h: 48, dx: 186, dy: 60, top: 26 };   // a match in the picture: its size, the distance to the next column and row
const CUP_BOXES = 2 * CUP_MAX - 1;
export function cupHtml() {
  return screenHead('u-back', 'Tournament', btn('u-fill', 'Shuffle') + btn('u-quit', 'Give up'))
    + `<div class="u-set" id="u-set"><div class="row s-wrap">${btn('u-less', '&minus;')}${btn('u-count', '')}${btn('u-more', '+')}${btn('u-kind', '')}${btn('u-best', '')}${btn('u-struck', '')}${btn('u-rules', '')}</div>`
    + `<div id="u-who">${Array.from({ length: CUP_MAX }, (_, i) => `<button class="u-e" id="u-e${i}"><canvas id="u-i${i}" width="96" height="72"></canvas><b id="u-n${i}"></b><span id="u-c${i}"></span></button>`).join('')}</div>`
    + `<div class="u-foot">${btn('u-f', '')}${btn('u-o', '')}${btn('u-ctl', '')}${btn('u-lv', '')}${btn('u-name', 'Name')}${btn('u-go', 'Start', 'big')}</div><div class="desc" id="u-past"></div></div>`
    + `<div class="u-run hidden" id="u-run"><div id="u-map"><div id="u-paper"><svg id="u-lines"></svg>${Array.from({ length: CUP_BOXES }, (_, i) => `<button class="u-m" id="u-m${i}"><span id="u-a${i}"></span><i id="u-x${i}"></i><span id="u-b${i}"></span><i id="u-y${i}"></i></button>`).join('')}</div></div>`
    + `<div id="u-next"><canvas class="u-pic" id="u-p0" width="150" height="112"></canvas><div class="u-words"><b id="u-vs"></b><span id="u-round"></span></div><canvas class="u-pic" id="u-p1" width="150" height="112"></canvas><div class="u-do">${btn('u-play', 'Play', 'big')}${btn('u-skip', 'Skip')}${btn('u-all', 'Skip all CPU matches')}${btn('u-new', 'New tournament')}</div></div></div>`;
}
export function cupItems(running) { return running ? ['u-play', 'u-skip', 'u-all', 'u-new', ...Array.from({ length: CUP_BOXES }, (_, i) => 'u-m' + i), 'u-back', 'u-quit'] : ['u-go', ...Array.from({ length: CUP_MAX }, (_, i) => 'u-e' + i), 'u-f', 'u-o', 'u-ctl', 'u-lv', 'u-name', 'u-less', 'u-count', 'u-more', 'u-kind', 'u-best', 'u-struck', 'u-rules', 'u-fill', 'u-back']; }
export function cupMap(B) {   // -> { w, h, at: [[x, y] per match], lines: the paths between them }: winners above, losers below, time runs to the right
  const Q = CUP_BOX, W = B.matches.filter(m => m.side === 'W'), L = B.matches.filter(m => m.side === 'L'), rows = W.filter(m => m.round === 1).length, low = L.filter(m => m.round === 1).length, single = !L.length, cols = Math.max(...B.matches.map(m => (m.side === 'F' ? 0 : single ? m.round - 1 : m.order))) + 1, base = Q.top + rows * Q.dy + (single ? 0 : 34);
  const at = B.matches.map(m => { if (m.side === 'F') return [(cols + m.round - 1) * Q.dx, Q.top + rows * Q.dy / 2 - Q.h / 2]; const n = (m.side === 'W' ? W : L).filter(q => q.round === m.round).length, all = m.side === 'W' ? rows : low; return [(single ? m.round - 1 : m.order) * Q.dx, (m.side === 'W' ? Q.top : base) + (m.n + 0.5) * all / n * Q.dy - Q.h / 2]; });
  const lines = B.matches.filter(m => m.next).map(m => { const a = at[m.id], b = at[m.next[0]], x0 = a[0] + Q.w, y0 = a[1] + Q.h / 2, x1 = b[0], y1 = b[1] + Q.h * (m.next[1] ? 0.75 : 0.25), mid = x1 - 14; return `M${x0} ${y0}H${mid}V${y1}H${x1}`; });
  return { w: Math.max(...at.map(a => a[0])) + Q.w + 8, h: base + low * Q.dy + 6, at, lines, base: single ? 0 : base };
}
export function cupWords(B, m) { return roundName(B, m) + (B.best > 1 ? ', best of ' + B.best + (m.score[0] + m.score[1] ? ', ' + m.score.join(' : ') : '') : ''); }
export function cupTitle(B) { return B.who.length + ' entrants, ' + CUP_KINDS[B.kind].toLowerCase(); }
export function cupLeft(B) { return cupReady(B).filter(m => m.p.every(p => B.who[p].cpu)).length; }   // CPU matches that can be skipped now
export function cupPodium(B) { return cupPlaces(B).slice(0, 8).map(([e, n]) => n + '. ' + B.who[e].name); }
export function cupDone(B) { const m = cupOver(B); return m ? B.who[m.p[m.win]] : null; }
