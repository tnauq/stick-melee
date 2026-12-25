import { btn, screenHead } from './screens.js';
// The sound room (ROADMAP M3-UI-09): the music of every stage, the tracks between the fights and the noises, to listen to. Markup, words, and the order a pad walks through them; index.html draws the pictures, wires the buttons and plays.
export const SIDE_TRACKS = { title: 'Title', training: 'Training', camp: 'The Camp', results: 'Results', targets: 'Target Test', homerun: 'Home-Run', multiman: 'Multi-Man' };
export const ROOM_MOODS = [['As in a fight', 1], ['As at the last stock', 2], ['As when nobody hits', 0]];   // what the fight does, and how hot that is (musicHeat)
export const NOISES = [['Light hit', 'hit', 4], ['Hard hit', 'hit', 20], ['Blade', 'hit', 14, false, 'blade'], ['Special', 'hit', 14, true], ['Shield', 'block'], ['Shield break', 'shieldBreak'], ['Grab', 'grab'], ['Throw', 'throw'], ['Tech', 'tech'], ['Knock-out', 'ko'], ['Blast', 'boom'], ['Food', 'heal'], ['Star', 'star'], ['Train', 'horn'], ['Steam', 'hiss'], ['Springboard', 'boing'], ['Spores', 'puff']];   // [name, one of SFX, with what]
export function roomHtml(keys) {
  return screenHead('z-back', 'Music', '<p id="z-now"></p>' + btn('z-mood', '') + btn('z-vol', ''))
    + `<div id="z-grid">${keys.map(k => `<button id="z-${k}"><canvas id="z-i-${k}" width="320" height="180"></canvas><b id="z-n-${k}"></b><span id="z-w-${k}"></span></button>`).join('')}</div>`
    + `<div class="row s-wrap z-row"><span>Between the fights</span>${Object.keys(SIDE_TRACKS).map(k => btn('z-' + k, SIDE_TRACKS[k])).join('')}</div><div class="row s-wrap z-row"><span>Noises</span>${NOISES.map((q, i) => btn('z-x' + i, q[0])).join('')}</div>`;
}
export function roomItems(keys) { return [...keys.map(k => 'z-' + k), ...Object.keys(SIDE_TRACKS).map(k => 'z-' + k), ...NOISES.map((q, i) => 'z-x' + i), 'z-mood', 'z-vol', 'z-back']; }
export function partWords(D, p) {   // which part of a recording plays, in words: most of them have the same roles, the others say it themselves (src/data/discs.js)
  if (D.say && D.say[p]) return D.say[p]; const one = D.follow[D.first]; return p === D.hot ? 'the rush' : p === D.first ? 'the opening' : p === D.calm ? 'the quiet part' : p === D.top[0] ? 'the first tune, everybody plays' : p === D.top[1] ? 'the second tune, everybody plays' : p === one ? 'the first tune' : p === D.follow[one] ? 'the second tune' : p === D.follow[D.calm] ? 'the build-up' : 'the way out';
}
