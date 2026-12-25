import { btn, screenHead } from './screens.js';
import { PROFILE_MAX } from '../data/save.js';
import { tongue } from './words.js';
// Name tags (ROADMAP M3-UI-10, M3-SAVE-01, M3-STAT-01): a short name with a fighter, controls and numbers of its own. The screen, and pure functions on the settings; index.html keeps `profiles` and draws the pictures.
export const TAG_SIZE = 8, TAG_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export const TAG_OWN = ['bindings', 'padLayout', 'padDeadzone', 'tapJump', 'touchStick', 'touchRadius', 'touchDeadzone', 'shieldToggle', 'chargeToggle', 'autoLCancel'];   // the settings that belong to a person, not to the device
const TAG_ROWS = Array.from({ length: PROFILE_MAX }, (_, i) => i);
export function tagsHtml() {
  return screenHead('nt-back', '<span id="nt-title"></span>') + `<div id="nt-list">${TAG_ROWS.map(i => `<button id="nt-${i}"><canvas id="nt-i${i}" width="150" height="112"></canvas><b id="nt-n${i}"></b><span id="nt-w${i}"></span></button>`).join('')}</div><div class="desc" id="nt-note"></div><div class="row s-foot">${btn('nt-del', '')}${btn('nt-none', 'No name')}${btn('nt-new', 'New name', 'big')}</div>`;
}
export function tagItems() { return ['nt-new', ...TAG_ROWS.map(i => 'nt-' + i), 'nt-none', 'nt-del', 'nt-back']; }
export function cleanTag(v) { const t = typeof v === 'string' && /^[A-Z0-9 ]{1,8}$/.test(v) ? v : ''; if (t) tongue.own.add(t); return t; }   // (exact name) somebody's own word: it is never translated (tongue.own)
export function tagWords(P) { const n = Object.values((P.save && P.save.played) || {}).reduce((a, v) => a + v, 0), w = Object.values((P.save && P.save.wins) || {}).reduce((a, v) => a + v, 0); return n ? n + (n === 1 ? ' match, ' : ' matches, ') + w + ' won' : 'No matches yet'; }
export function ownPart(S) { const o = {}; for (const k of TAG_OWN) if (S[k] !== undefined) o[k] = S[k]; return JSON.parse(JSON.stringify(o)); }   // what belongs to the first person in the settings S
// Slot n plays under `name` ('' = none). The first slot takes its controls along: they are in the settings while somebody plays there, and with his tag (or in S.plain, for nobody in particular) while he does not. base = the usual values.
export function wearTag(S, n, name, profiles, base) {
  const P = name ? profiles.find(q => q.name === name) : null; if (name && !P) return false; const swap = to => {
    const was = profiles.find(q => q.name === S.tag1), now = ownPart(S); if (was) keepOwn(S, profiles); else S.plain = now;
    for (const k of TAG_OWN) delete S[k]; for (const k of TAG_OWN) if (base[k] !== undefined) S[k] = base[k]; const own = to ? Object.assign({}, to.own, Object.keys(to.bindings || {}).length ? { bindings: to.bindings } : {}) : S.plain || {}; Object.assign(S, JSON.parse(JSON.stringify(own))); if (!to) delete S.plain;
  };
  for (const k of [1, 2, 3, 4]) if (name && k !== n && S['tag' + k] === name) { if (k === 1) swap(null); delete S['tag' + k]; }   // nobody plays twice
  if ((S['tag' + n] || '') === name) return true; if (n === 1) swap(P); if (name) S['tag' + n] = name; else delete S['tag' + n];
  if (P) { S['p' + n] = P.fighter; if (P.alt) S['alt' + n] = P.alt; else delete S['alt' + n]; delete S['rnd' + n]; } return true;
}
export function keepOwn(S, profiles) {   // the first person's controls go back to his tag; true = something changed
  const P = profiles.find(q => q.name === S.tag1); if (!P) return false; const { bindings, ...own } = ownPart(S), a = JSON.stringify([P.own || {}, P.bindings]); P.own = own; P.bindings = bindings || {}; return JSON.stringify([P.own, P.bindings]) !== a;
}
