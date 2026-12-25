// Name tags and who wears what.
import { FIGHTER_KEYS } from '../sim/tables.js';
import { PROFILE_MAX, SETTINGS_DEFAULTS } from '../data/save.js';
import { settings } from '../sim/world.js';
import { cleanTag, ownPart, tagWords, wearTag } from './tags.js';
import { $, show } from './page.js';
import { isOpen, profiles, writeProfiles } from './saves.js';
import { openScreen } from './rooms.js';
import { fighterPic } from './pictures.js';

export let tagSlot = 1, tagGoing = '';   // whose tag is chosen; the one that a second press deletes
export function tagSlotTo(v) { return (tagSlot = v); }
export function tagGoingTo(v) { return (tagGoing = v); }
export function refreshTags() {   // (exact name) M3-UI-10
  const T = (id, t) => { const e = $(id); if (e && e.textContent !== t) e.textContent = t; }, now = settings['tag' + tagSlot] || ''; T('nt-title', 'Who is P' + tagSlot + '?');
  for (let i = 0; i < PROFILE_MAX; i++) { const P = profiles[i]; show('nt-' + i, !!P); if (!P) continue; fighterPic('nt-i' + i, isOpen(P.fighter) ? P.fighter : FIGHTER_KEYS[0], P.alt || 0, tagSlot - 1, true); T('nt-n' + i, P.name); T('nt-w' + i, tagWords(P)); $('nt-' + i).classList.toggle('cur', P.name === now); }
  show('nt-new', profiles.length < PROFILE_MAX); show('nt-none', !!now); show('nt-del', !!now); T('nt-del', tagGoing === now && now ? 'Really delete ' + now + '?' : 'Delete ' + now); T('nt-note', profiles.length ? 'A name keeps its fighter, its controls and its records. It stays on this device.' : 'A name of up to eight letters stands over your fighter and keeps your fighter, your controls and your records.');
}
export function tagWears(n) { const P = profiles.find(q => q.name === settings['tag' + n]); if (!P || !settings['p' + n] || settings['rnd' + n]) return; P.fighter = settings['p' + n]; if (settings['alt' + n]) P.alt = settings['alt' + n]; else delete P.alt; writeProfiles(); }   // (exact name) the name in slot n remembers the fighter and the outfit
export function putTag(name) { wearTag(settings, tagSlot, name, profiles, SETTINGS_DEFAULTS); if (settings.p1 && !isOpen(settings['p' + tagSlot] || settings.p1)) settings['p' + tagSlot] = FIGHTER_KEYS[0]; tagGoing = ''; writeProfiles(); }   // (exact name)
export function newTag(name) {   // (exact name) somebody new begins with the fighter and the controls that are set at the moment
  const t = cleanTag(name.trim()); if (!t) { openScreen('tags'); return; } if (!profiles.some(q => q.name === t)) { const { bindings, ...own } = ownPart(settings); profiles.push(Object.assign({ name: t, fighter: settings['p' + tagSlot] || FIGHTER_KEYS[0], bindings: bindings || {}, own }, settings['alt' + tagSlot] ? { alt: settings['alt' + tagSlot] } : {})); } putTag(t); openScreen('setup');
}
