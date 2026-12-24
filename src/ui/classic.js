import { btn, screenHead } from './screens.js';
import { CAST } from '../data/cast.js';
import { TOUR_KINDS, TOUR_LEVELS, tourKind } from '../modes/classic.js';
// The screen of Classic (ROADMAP M3-MODE-01, M3-MODE-09): choose how hard, see who is next and how far it still is, and at the very end what became of the fighter. Markup and words; index.html wires the buttons and draws the pictures.
const man = (x, k, w = 2.4) => `<g transform="translate(${x} ${12 - 12 * k}) scale(${k})" stroke-width="${w / k}"><circle cx="0" cy="5" r="3.4"/><path d="M0 8.6v7M0 10.6l-4.4 3.6M0 10.6l4.4 3.6M0 15.6l-3.4 6M0 15.6l3.4 6"/></g>`;
export const TOUR_ICONS = {   // one small drawing per kind of stage, 24 by 24
  one: man(12, 0.9), team: man(7, 0.72) + man(17, 0.72), targets: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>', giant: man(12, 1.12, 4.4), many: man(5, 0.55, 2) + man(12, 0.55, 2) + man(19, 0.55, 2),
  metal: '<path d="M12 2l8.6 5v10L12 22l-8.6-5V7z"/><path d="M8 15l8-6"/>', boss: '<path d="M4 10.4C4 5 7.2 2.2 12 2.2s8 2.8 8 8.2l-1 6.8c-.6 3-3.2 4.6-7 4.6s-6.4-1.6-7-4.6zM4 9.2l5.4.6L12 11.8l2.6-2 5.4-.6M9.8 2.6v4M14.2 2.6v4M7.6 12.4l2.4.6M16.4 12.4l-2.4.6M12 12v2.8M8.6 18.6c1.8-1.7 5-1.7 6.8 0"/>' };
export function tourHtml() {
  return screenHead('j-back', 'Classic', '<span id="j-lives"></span><span id="j-score"></span>' + btn('j-drop', 'Give up'))
    + `<div class="j-path" id="j-path">${TOUR_KINDS.map((k, i) => `<i id="j-s${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${TOUR_ICONS[k]}</svg></i>`).join('')}</div>`
    + `<div class="j-vs" id="j-vs"><div class="j-side j-mine"><canvas id="j-p0" width="260" height="260"></canvas><canvas id="j-p1" width="260" height="260"></canvas><b id="j-n0"></b></div><div class="j-mid"><span id="j-no"></span><h3 id="j-kind"></h3><p id="j-words"></p><em id="j-where"></em></div>`
    + `<div class="j-side j-foe"><canvas id="j-p2" width="260" height="260"></canvas><canvas id="j-p3" width="260" height="260"></canvas><b id="j-n1"></b></div></div>`
    + `<div class="row s-wrap j-levels" id="j-levels">${TOUR_LEVELS.map((q, i) => btn('j-l' + (i + 1), q.name)).join('')}</div><div class="j-foot">${btn('j-run', 'Credits')}${btn('j-go', 'Start', 'big')}</div>`;
}
export function tourItems() { return ['j-go', 'j-run', ...TOUR_LEVELS.map((q, i) => 'j-l' + (i + 1)), 'j-back', 'j-drop']; }
export function tourWords(T, nameOf, stageOf) {   // what the screen says about the stage that comes next
  const q = T.list[T.at], K = tourKind(q); return { no: 'Stage ' + (T.at + 1) + ' of ' + T.list.length, kind: K.name, words: K.words, where: q.stage ? stageOf(q.stage) : q.kind === 'many' ? stageOf('battlefield') : q.kind === 'boss' ? stageOf('mainframe') : '', foes: q.foes ? q.foes.map(nameOf).join(' and ') : '' };
}
export function levelWords(i) { const q = TOUR_LEVELS[i - 1]; return q.stocks + ' stocks, points \u00d7 ' + q.x; }
// What became of them (M3-MODE-09): read when CPU is shut down.
export const ENDINGS = {
  stick: 'The page was his. He drew himself a door, and went to see what is on the next one.',
  brick: 'Brick put the head on his shelf. It holds up the books, and tells the time.',
  zip: 'Zip ran straight over the edge of the paper and never looked down.',
  volt: 'Volt pulled the plug and kept the current. The lights in the hall have never been brighter.',
  blade: 'Cut, and nothing pasted. Blade left the machine in two very neat pieces.',
  puff: 'Puff ate the keys, one after the other. Escape tasted best.',
  ogre: 'All his life Ogre was drawn too small. Now he decides how big the paper is.',
  glitch: 'Glitch has closed the page without saving. It was that, or saving.',
  slick: 'Slick rolled off the edge of the paper and simply kept rolling. Postcards arrive now and then.',
  golem: 'Golem sat down in the hole the machine had left. He has not moved since. Birds nest on him.',
  mimic: 'The next one to come along found a chest in the empty hall, and no key. There was a good deal of chewing.',
  twins: 'They put their two halves together, just once, and cut themselves out of the page. Hand in hand, of course.',
  hook: 'Hook let his chain down into the shaft. It went on for a long time. He took a breath, and followed it.',
  shade: 'When the lights came back there was only a hat on the floor. It fits everybody, and nobody has asked for it.',
  lancer: 'Where the machine had stood, Lancer planted his pole. It makes a fine flagstaff.',
  shroom: 'Shroom has not noticed that it is over. Something green is growing out of the keyboard.',
  echo: 'Traced, copied, crossed out. And then, at last, a line that nobody had drawn before.',
};
for (const k in CAST) ENDINGS[k] = CAST[k].end;
export function endingOf(f) { return ENDINGS[f] || 'The screen is dark. From here on everybody plays for themselves.'; }
