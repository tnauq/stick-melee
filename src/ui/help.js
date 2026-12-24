import { btn, screenHead } from './screens.js';
import { buttonNames, fillIn } from './learn.js';
// Help while a match is paused (ROADMAP M4-DOC-02): the buttons of the controls in hand, every move of the fighter with his own names for it, the rules of this match. All of it is read from the tables the game runs on.
export const HELP_MOVES = [
  ['On the ground', [['jab', '{attack}'], ['ftilt', '{side} {attack}'], ['utilt', '{up} {attack}'], ['dtilt', '{down} {attack}'], ['dashatk', '{attack} in a dash'], ['fsmash', '{side} hold {attack}'], ['usmash', '{up} hold {attack}'], ['dsmash', '{down} hold {attack}']]],
  ['In the air', [['nair', '{attack}'], ['fair', 'forward {attack}'], ['bair', 'back {attack}'], ['uair', '{up} {attack}'], ['dair', '{down} {attack}']]],
  ['Specials', [['nspecial', '{special}'], ['sspecial', '{side} {special}'], ['uspecial', '{up} {special}'], ['dspecial', '{down} {special}']]],
];
const HELP_KEYS = [['Move, dash', '{stick}'], ['Jump', '{jump}, short: only tap it'], ['Attack', '{attack}, hold it for a strong attack'], ['Special', '{special}'], ['Shield', '{shield}, with a direction: roll or dodge'], ['Grab', '{grab}, then a direction: throw'], ['Fall faster', '{down} in the air'], ['Pause', '{pause}']];
export function helpHtml() {
  return screenHead('hp-back', 'Help', btn('hp-who', '')) + '<div class="hp-cols"><div class="hp-side"><h3>Your controls</h3><div id="hp-keys" class="hp-table"></div><h3>This match</h3><div id="hp-rules" class="hp-table"></div></div><div id="hp-moves"></div></div>';
}
export function helpItems() { return ['hp-back', 'hp-who']; }
const names = D => { const N = buttonNames(D); return Object.assign({ side: D.kind === 'keys' ? N.left + '/' + N.right : 'side', pause: D.kind === 'keys' ? '<kbd>Esc</kbd>' : D.kind === 'pad' ? '<kbd>Start</kbd>' : '<kbd>II</kbd>' }, N); };
const line = (a, b) => `<b>${a}</b><span>${b}</span>`;
export function helpKeys(D) { const N = names(D); return HELP_KEYS.map(([a, t]) => line(a, fillIn(t, N))).join(''); }   // D as for buttonNames (src/ui/learn.js)
export function helpRules(L) { return L.map(([a, b]) => line(a, b)).join(''); }
export function helpMoves(F, D) {   // F = the kit
  const N = names(D); return HELP_MOVES.map(([h, L]) => `<section><h3>${h}</h3><div class="hp-table">${L.map(([m, t]) => line(F.info.moves[m] || '-', fillIn(t, N)) + (F.info.specials[m] ? `<em>${F.info.specials[m]}</em>` : '')).join('')}</div></section>`).join('');
}
