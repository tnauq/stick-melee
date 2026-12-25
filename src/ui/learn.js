import { btn, screenHead } from './screens.js';
import { LESSONS } from '../modes/lessons.js';
import { tr } from './words.js';
// How to play (M3-UI-06): the list of lessons, the panel over a running one, and what the buttons are called on the controls that are in hand. index.html fills them in.
const LEARN_BASICS = 7, keyCap = t => '<kbd>' + t + '</kbd>';
const lessonTile = (L, i) => `<button id="f-${i}"><i id="f-m${i}">${i + 1}</i><b>${L.name}</b></button>`;
export function learnHtml() {
  return screenHead('f-back', 'Practice') + `<div class="f-cols"><div><h3>The basics</h3><div class="f-list">${LESSONS.slice(0, LEARN_BASICS).map(lessonTile).join('')}</div></div><div><h3>The tricks</h3><div class="f-list">${LESSONS.slice(LEARN_BASICS).map((L, i) => lessonTile(L, i + LEARN_BASICS)).join('')}</div></div></div><div class="row s-foot">${btn('f-go', 'Start', 'big')}${btn('f-free', 'Free training')}</div><div class="desc" id="f-note"></div>`;
}
export function learnItems(all = false) { return [...(all ? ['f-free', 'f-go'] : ['f-go', 'f-free']), ...LESSONS.map((L, i) => 'f-' + i), 'f-back']; }   // all = every lesson has been done: free training comes first
export function teachFrame() { return '<div id="te-text"></div><div id="te-side"><button id="te-skip">Skip</button><button id="te-list">Lessons</button></div>'; }
// ---- the names of the buttons
const KEY_LABELS = { ArrowLeft: '\u2190', ArrowRight: '\u2192', ArrowUp: '\u2191', ArrowDown: '\u2193', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', AltLeft: 'Alt', AltRight: 'Right Alt', Semicolon: ';', Comma: ',', Period: '.', Slash: '/', Space: 'Space' };
export const keyLabel = c => KEY_LABELS[c] || String(c || '-').replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
const PAD_XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3'], PAD_SONY = ['\u2715', '\u25cb', '\u25a1', '\u25b3', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3'], PAD_NINTENDO = ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '-', '+', 'L3', 'R3'];
export function padLabel(id, i) { const t = String(id || ''), L = /054c|sony|dualsense|dualshock|playstation/i.test(t) ? PAD_SONY : /057e|nintendo|joy-con|pro controller/i.test(t) ? PAD_NINTENDO : PAD_XBOX; return L[i] || String(i); }
// D = { kind: 'touch' | 'keys' | 'pad', id (of the pad), keys (the key map in use), pad (action -> buttons), tap (up jumps) } -> the word for every token
export function buttonNames(D) {
  if (D.kind === 'touch') return { stick: 'the stick', left: 'left', right: 'right', up: 'up', down: 'down', attack: keyCap('A'), special: keyCap('B'), shield: keyCap('S'), jump: keyCap('J'), grab: keyCap('Z') };
  if (D.kind === 'pad') { const n = a => keyCap(padLabel(D.id, (D.pad[a] || [])[0])); return { stick: 'the stick', left: 'left', right: 'right', up: 'up', down: 'down', attack: n('attack'), special: n('special'), jump: n('jump'), grab: n('grab'), shield: keyCap(padLabel(D.id, 6)) + ' or ' + keyCap(padLabel(D.id, 7)) }; }
  const n = a => keyCap(keyLabel((D.keys[a] || [])[0])); return { stick: 'the direction keys', left: n('left'), right: n('right'), up: n('up'), down: n('down'), attack: n('attack'), special: n('special'), shield: n('shield'), grab: n('grab'), jump: D.tap ? n('up') : n('jump') };
}
export const fillIn = (t, N) => tr(t).replace(/\{(\w+)\}/g, (m, k) => (!N[k] ? k : N[k].includes('<') ? N[k] : tr(N[k])));   // the whole sentence is translated before the names of the buttons go in: they do not stand in the same place in every language
export const goalText = (g, kind) => g[kind] || g.t;
const LESSON_TIPS = { early: 'Too early: wait until just before you land', late: 'Too late: it has to be before you land', none: 'Nothing came: {shield}, just before you land', back: 'He made it. Once more', alone: 'He fell by himself. Hit him on his way' };
export function teachHtml(S, D) {   // the panel for the state of the lesson; D as for buttonNames
  const L = LESSONS[S.i], N = buttonNames(D); if (S.end) return '<h3><i>That was all fourteen</i>Now go and hit somebody</h3>';
  return `<h3><i>${S.i + 1} of ${LESSONS.length}</i>${S.ok ? 'Well done!' : L.name}</h3>` + L.goals.map((g, k) => { const n = S.c[k] || 0, done = n >= g.n; return `<p class="${done ? 'done' : ''}"><span>${done ? '\u2713' : g.n > 1 ? Array.from({ length: g.n }, (_, i) => (i < n ? '\u25cf' : '\u25cb')).join('') : '\u25cb'}</span>${fillIn(goalText(g, D.kind), N)}</p>`; }).join('') + (S.tip && !S.ok ? `<em>${fillIn(LESSON_TIPS[S.tip] || '', N)}</em>` : '');
}
