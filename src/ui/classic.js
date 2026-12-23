import { btn, screenHead } from './screens.js';
import { TOUR_KINDS, TOUR_LEVELS, tourKind } from '../modes/classic.js';
// The screen of Classic (ROADMAP M3-MODE-01, M3-MODE-09): choose how hard, see who is next and how far it still is, and at the very end what became of the fighter. Markup and words; index.html wires the buttons and draws the pictures.
const man = (x, k, w = 2.4) => `<g transform="translate(${x} ${12 - 12 * k}) scale(${k})" stroke-width="${w / k}"><circle cx="0" cy="5" r="3.4"/><path d="M0 8.6v7M0 10.6l-4.4 3.6M0 10.6l4.4 3.6M0 15.6l-3.4 6M0 15.6l3.4 6"/></g>`;
export const TOUR_ICONS = {   // one small drawing per kind of stage, 24 by 24
  one: man(12, 0.9), team: man(7, 0.72) + man(17, 0.72), targets: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>', giant: man(12, 1.12, 4.4), many: man(5, 0.55, 2) + man(12, 0.55, 2) + man(19, 0.55, 2),
  metal: '<path d="M12 2l8.6 5v10L12 22l-8.6-5V7z"/><path d="M8 15l8-6"/>', boss: '<path d="M4 20l2-6L17 3l4 4L10 18z M14 6l4 4 M6 14l4 4"/>' };
export function tourHtml() {
  return screenHead('j-back', 'Classic', '<span id="j-lives"></span><span id="j-score"></span>' + btn('j-drop', 'Give up'))
    + `<div class="j-path" id="j-path">${TOUR_KINDS.map((k, i) => `<i id="j-s${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${TOUR_ICONS[k]}</svg></i>`).join('')}</div>`
    + `<div class="j-vs" id="j-vs"><div class="j-side j-mine"><canvas id="j-p0" width="260" height="260"></canvas><canvas id="j-p1" width="260" height="260"></canvas><b id="j-n0"></b></div><div class="j-mid"><span id="j-no"></span><h3 id="j-kind"></h3><p id="j-words"></p><em id="j-where"></em></div>`
    + `<div class="j-side j-foe"><canvas id="j-p2" width="260" height="260"></canvas><canvas id="j-p3" width="260" height="260"></canvas><b id="j-n1"></b></div></div>`
    + `<div class="row s-wrap j-levels" id="j-levels">${TOUR_LEVELS.map((q, i) => btn('j-l' + (i + 1), q.name)).join('')}</div><div class="j-foot">${btn('j-go', 'Start', 'big')}</div>`;
}
export function tourItems() { return ['j-go', ...TOUR_LEVELS.map((q, i) => 'j-l' + (i + 1)), 'j-back', 'j-drop']; }
export function tourWords(T, nameOf, stageOf) {   // what the screen says about the stage that comes next
  const q = T.list[T.at], K = tourKind(q); return { no: 'Stage ' + (T.at + 1) + ' of ' + T.list.length, kind: K.name, words: K.words, where: q.stage ? stageOf(q.stage) : q.kind === 'many' ? stageOf('battlefield') : q.kind === 'boss' ? stageOf('page') : '', foes: q.foes ? q.foes.map(nameOf).join(' and ') : '' };
}
export function levelWords(i) { const q = TOUR_LEVELS[i - 1]; return q.stocks + ' stocks, points \u00d7 ' + q.x; }
// What became of them (M3-MODE-09): read when the pencil is broken.
export const ENDINGS = {
  stick: 'The page was his. He drew himself a door, and went to see what is on the next one.',
  brick: 'Brick put the two halves on his shelf. They hold up the books.',
  zip: 'Zip ran straight over the edge of the paper and never looked down.',
  volt: 'Volt plugged in the sharpener. All the lights on the desk went out, and everybody called it a draw.',
  blade: 'The pen is mightier than the sword. Nobody ever said that about a pencil.',
  puff: 'Puff ate the eraser. It tasted of mistakes.',
  ogre: 'All his life Ogre was drawn too small. Now he decides how big the paper is.',
  glitch: 'Glitch has closed the page without saving. It was that, or saving.',
  slick: 'Slick rolled off the edge of the paper and simply kept rolling. Postcards arrive now and then.',
  echo: 'Traced, copied, crossed out. And then, at last, a line that nobody had drawn before.',
};
export function endingOf(f) { return ENDINGS[f] || 'The pencil is broken. From here on everybody draws themselves.'; }
