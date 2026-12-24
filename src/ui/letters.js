import { btn, screenHead } from './screens.js';
// Letters without a keyboard (M4-NET-06, M3-UI-10): a code or a name, typed with fingers, a pad or keys. index.html keeps the word; each use shows only the letters it allows.
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!?-';
export function lettersHtml() { return screenHead('a-back', '<span id="a-title"></span>') + `<div id="a-word" aria-live="polite"></div><div class="desc" id="a-note"></div><div id="a-keys">${Array.from(LETTERS, (c, i) => btn('a-' + i, c)).join('')}</div><div class="row s-foot">${btn('a-del', 'Delete')}${btn('a-paste', 'Paste')}${btn('a-ok', 'OK', 'big')}</div>`; }
export function letterItems() { return [...Array.from(LETTERS, (c, i) => 'a-' + i), 'a-del', 'a-paste', 'a-ok', 'a-back']; }
export function wordHtml(word, size) { return Array.from({ length: size }, (_, i) => `<b class="${i === word.length ? 'now' : ''}">${word[i] || ''}</b>`).join(''); }
export function letterOf(code) { const m = /^(?:Key([A-Z])|(?:Digit|Numpad)(\d)|(Period|Minus))$/.exec(code); return m ? m[1] || m[2] || { Period: '.', Minus: '-' }[m[3]] : ''; }   // a key of a real keyboard -> its letter, '' = none
