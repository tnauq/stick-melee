import { SLOT_SHAPES, TEAMS } from '../sim/lineup.js';
import { CROWD_MODES } from '../modes/solo.js';
import { RULE_PRESETS, RULE_SETS_MAX, SPECIAL_MODES } from '../sim/rules.js';
// The versus screens: characters (M3-UI-01), stages (M2-STG-11), rules (M3-RULE-01), items (M2-ITM-01). This module holds their markup, the order a pad or the arrow keys
// walk through them, and pure functions that change the settings object; index.html draws the pictures and wires the buttons.
export const SCREENS = ['start', 'setup', 'stages', 'rules', 'itemlist', 'solo', 'crowd', 'events', 'more', 'settings', 'records', 'credits', 'replays', 'cup', 'unlocks', 'tour', 'adv', 'star', 'tracks', 'online', 'lobby', 'letters', 'learn', 'tags', 'crash', 'privacy', 'gallery', 'shoot', 'series', 'plans', 'build', 'looks'];
export const SCREEN_BACK = { setup: null, stages: 'setup', rules: 'setup', itemlist: 'rules', solo: null, crowd: 'solo', events: 'solo', star: 'solo', settings: null, more: null, records: 'more', credits: 'more', replays: 'more', cup: 'more', tracks: 'settings', online: null, lobby: 'online', letters: 'online', learn: null, tags: 'setup', crash: 'settings', privacy: 'settings', gallery: 'records', shoot: 'credits', series: 'setup', plans: 'stages', build: 'plans', looks: 'build' };
export const LEGAL_STAGES = ['battlefield', 'fd', 'storyheights', 'dreamfields', 'arena', 'fountain'];   // Competitive: the six tournament layouts
const SLOTS = [1, 2, 3, 4];
export const btn = (id, text, cls = '', says = '') => `<button id="${id}"${cls ? ` class="${cls}"` : ''}${says ? ` aria-label="${says}"` : ''}>${text}</button>`;   // says = the words for a screen reader where the text is only a sign
export const screenHead = (back, title, more = '') => `<div class="s-head">${btn(back, 'Back')}<h2>${title}</h2>${more}</div>`;
export function setupHtml(keys, names) {
  return screenHead('s-back', 'Characters <small id="s-more"></small>', btn('s-rules', 'Rules') + btn('s-teams', 'Teams: Off') + btn('s-ff', 'Friendly fire: Off'))
    + `<div id="s-grid">${keys.map((k, i) => `<button id="s-f-${k}" aria-label="${names[i]}"><canvas id="s-i-${k}" width="150" height="112"></canvas><span>${names[i]}</span></button>`).join('')}<button id="s-f-random" aria-label="Random"><canvas id="s-i-random" width="150" height="112"></canvas><span>Random</span></button></div>`
    + `<div id="s-slots">${SLOTS.map(n => `<div class="s-slot" id="s-slot${n}">${btn('s-c' + n, '')}<button id="s-p${n}" class="pic"><canvas id="s-d${n}" width="320" height="300"></canvas><span id="s-n${n}"></span></button><div class="s-row">${btn('s-o' + n, '')}${btn('s-w' + n, '', 'tag')}${btn('s-l' + n, '')}${btn('s-h' + n, '')}${btn('s-t' + n, '')}</div></div>`).join('')}</div>`
    + `<div class="row s-foot">${btn('s-stage', '')}${btn('s-best', '')}${btn('s-go', 'FIGHT!', 'big')}</div>`;
}
export function stagesHtml(keys, names) {
  return screenHead('g-back', 'Stage <small id="g-more"></small>', btn('g-hazards', '') + btn('g-list', 'Random picks') + btn('g-own', 'My stages'))
    + `<div id="g-grid">${keys.map((k, i) => `<button id="g-${k}"><canvas id="g-i-${k}" width="320" height="180"></canvas><span>${names[i]}</span>${LEGAL_STAGES.includes(k) ? '<i>&#9733;</i>' : ''}<b id="g-on-${k}" class="hidden">&#10003;</b></button>`).join('')}<button id="g-random"><canvas id="g-i-random" width="320" height="180"></canvas><span>Random</span></button></div>`
    + '<div class="desc" id="g-note"></div>';
}
// One row per rule: [key, label, how its value reads].
const factor = v => 'x' + v;
export const RULE_ROWS = [
  ['mode', 'Mode', v => ({ stock: 'Stock', time: 'Time', stamina: 'Stamina' })[v]], ['stocks', 'Stocks', v => v], ['time', 'Time limit', v => (v ? v + ' min' : 'Off')], ['hp', 'Stamina HP', v => v],
  ['sudden', 'Tie', v => (v ? 'Sudden death' : '1-stock rematch')], ['ledges', 'Ledge grab limit', v => v || 'Off'], ['sd', 'Self-destruct', v => '-' + v], ['wobble', 'Wobbling', v => (v ? 'Allowed' : '4 knees')], ['damage', 'Damage', factor], ['launch', 'Launch', factor], ['handicap', 'Handicap', v => ({ off: 'Off', on: 'On', auto: 'Auto' })[v]], ['pause', 'Pause', v => (v ? 'On' : 'Press twice')], ['special', 'Special', v => (v ? v.split(',').map(k => SPECIAL_MODES[k]).join(' + ') : 'None')],
];
export function rulesHtml() {
  const own = Array.from({ length: RULE_SETS_MAX }, (_, i) => btn('r-own' + (i + 1), '', 'hidden')).join('');
  return screenHead('r-back', 'Rules', btn('r-save', 'Keep as my own') + btn('r-forget', 'Forget'))
    + `<div class="row s-wrap">${Object.keys(RULE_PRESETS).map(k => btn('r-set-' + k, RULE_PRESETS[k].name)).join('')}${own}</div>`
    + `<div id="r-list">${RULE_ROWS.map(([k, label]) => `<button id="r-${k}"><span>${label}</span><b id="r-v-${k}"></b></button>`).join('')}${['items:Items', 'hazards:Hazards'].map(q => q.split(':')).map(([k, label]) => `<button id="r-${k}"><span>${label}</span><b id="r-v-${k}"></b></button>`).join('')}</div>`
    + '<div class="desc" id="r-note"></div>';
}
export function itemsHtml(types) {
  return screenHead('i-back', 'Items', btn('i-freq', '') + btn('i-all', 'All on') + btn('i-none', 'All off')) + `<div id="i-grid">${types.map(k => `<button id="i-${k}" aria-label="${ITEM_NAMES[k] || k}"><canvas id="i-i-${k}" width="96" height="72"></canvas><span>${ITEM_NAMES[k] || k}</span></button>`).join('')}</div>`;
}
const BIG_MODES = ['adventure', 'classic', 'star'], classicFirst = L => [...BIG_MODES, ...L.filter(k => !BIG_MODES.includes(k))];
const soloTile = (k, name, words) => `<button id="q-m-${k}"><b>${name}</b><span id="q-w-${k}">${words}</span><i id="q-r-${k}"></i></button>`, soloKeys = modes => classicFirst(modes.filter(k => !/^ev\d+$/.test(k) && !CROWD_MODES.includes(k)));
export function soloHtml(keys, names, modes) {   // M3-UI-03 (the solo part): the fighter, then the modes with that fighter's records; the six kinds of Multi-Man are behind one tile (owner decision 50)
  return screenHead('q-back', 'Solo') + `<div id="q-grid">${keys.map((k, i) => `<button id="q-f-${k}" aria-label="${names[i]}"><canvas id="q-i-${k}" width="150" height="112"></canvas><span>${names[i]}</span></button>`).join('')}</div>`
    + `<div id="q-modes">${soloKeys(Object.keys(modes)).map(k => soloTile(k, modes[k].name, modes[k].words)).join('')}${soloTile('crowd', 'Multi-Man', 'Outlines, one after the other: ten, a hundred, against the clock, or until you go down')}${soloTile('events', 'Events', 'Set pieces with a goal of their own')}</div>`;
}
export function crowdHtml(modes) { return screenHead('mm-back', 'Multi-Man', btn('mm-f', '')) + `<div id="mm-modes">${CROWD_MODES.map(k => soloTile(k, modes[k].name, modes[k].words)).join('')}</div>`; }   // (exact name) behind the tile
const MORE = [['m-cup', 'u', 'Tournament', 'Brackets for 3 to 32, people and CPUs', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 5h9v8H3M3 19h9v8H3M12 9h8v14h-8M20 16h9"/></svg>'], ['m-replays', 'p', 'Replays', 'Watch, keep and share your matches', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 16a12 12 0 1 0 4-9M4 4v6h6"/><path d="M13 11l8 5-8 5z" fill="currentColor"/></svg>'], ['m-records', 'r', 'Records', 'Wins, best scores, who beats whom', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 4h12v8a6 6 0 0 1-12 0zM10 6H4c0 5 2 7 6 7M22 6h6c0 5-2 7-6 7M16 18v6M9 28h14"/></svg>'], ['m-credits', 'c', 'Credits', 'Who made this', '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27S4 20 4 12a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 8-12 15-12 15z"/></svg>']];
export const MORE_ITEMS = MORE.map(q => q[0]);   // (exact name) what used to stand on the title and does not have to (owner decision 50)
export function moreHtml() { return screenHead('mo-back', 'More') + `<div id="mo-list">${MORE.map(([id, look, name, words, pic]) => `<button id="${id}" class="${look}">${pic}<b>${name}</b><span${id === 'm-records' ? ' id="m-rec"' : ''}>${words}</span></button>`).join('')}</div>`; }
export function eventsHtml(list) { return screenHead('e-back', 'Events') + `<div id="e-list">${list.map((e, i) => `<button id="e-${i}"><b id="e-n${i}"></b><span id="e-w${i}"></span><i id="e-r${i}"></i></button>`).join('')}</div>`; }   // M3-MODE-06
export const ITEM_NAMES = { capsule: 'Capsule', boombox: 'Boombox', disco: 'Disco mine', vinyl: 'Record', cabinet: 'Cabinet', ramen: 'Ramen', mixtape: 'Mixtape', bat: 'Bat', neon: 'Neon tube', fan: 'Paper fan', sling: 'Slingshot', skate: 'Skateboard', onigiri: 'Rice ball', burger: 'Burger', heart: 'Heart', soda: 'XXL soda', espresso: 'Espresso', feather: 'Feather', gacha: 'Gacha ball', potato: 'Hot potato', marker: 'Marker', duck: 'Rubber duck', camera: 'Camera', magnet: 'Magnet', rocket: 'Bottle rocket', teeth: 'Chattering teeth', umbrella: 'Umbrella', mega: 'Megaphone', jack: 'Jack-in-the-box', boba: 'Bubble tea', pinata: 'Pi\u00f1ata', cone: 'Traffic cone', tramp: 'Trampoline', pan: 'Frying pan' };
// What a pad and the arrow keys can reach on each screen (hidden buttons are skipped).
export function screenItems(screen, fighters, stages, types, modes = []) {   // modes: the keys of SOLO_MODES; the events are ev1, ev2 ...
  const ev = modes.filter(k => /^ev\d+$/.test(k)); if (screen === 'solo') return [...soloKeys(modes).map(k => 'q-m-' + k), 'q-m-crowd', 'q-m-events', ...fighters.map(k => 'q-f-' + k), 'q-back']; if (screen === 'crowd') return [...CROWD_MODES.map(k => 'q-m-' + k), 'mm-f', 'mm-back']; if (screen === 'more') return [...MORE_ITEMS, 'mo-back'];
  if (screen === 'events') return [...ev.map((k, i) => 'e-' + i), 'e-back']; if (screen === 'records') return ['h-f-all', ...fighters.map(k => 'h-f-' + k), 'h-fighters', 'h-who', 'h-unlocks', 'h-back']; if (screen === 'credits') return ['k-run', 'k-privacy', 'k-back']; if (screen === 'privacy') return ['pv-back'];   // the settings: settingItems (src/ui/home.js); the replays: replayItems (src/ui/replays.js); the tournament: cupItems (src/ui/cup.js); the unlocks: unlockItems (src/ui/unlocks.js); Classic: tourItems (src/ui/classic.js); Adventure: advItems (src/ui/adventure.js)
  if (screen === 'start') return ['st-go']; if (screen === 'setup') return ['s-go', 's-stage', 's-best', ...fighters.map(k => 's-f-' + k), 's-f-random', ...SLOTS.flatMap(n => ['s-c' + n, 's-p' + n, 's-o' + n, 's-w' + n, 's-l' + n, 's-h' + n, 's-t' + n]), 's-back', 's-rules', 's-teams', 's-ff'];
  if (screen === 'stages') return [...stages.map(k => 'g-' + k), 'g-random', 'g-back', 'g-hazards', 'g-list', 'g-own'];
  if (screen === 'rules') return [...Object.keys(RULE_PRESETS).map(k => 'r-set-' + k), ...Array.from({ length: RULE_SETS_MAX }, (_, i) => 'r-own' + (i + 1)), ...RULE_ROWS.map(q => 'r-' + q[0]), 'r-items', 'r-hazards', 'r-back', 'r-save', 'r-forget'];
  return screen === 'itemlist' ? [...types.map(k => 'i-' + k), 'i-back', 'i-freq', 'i-all', 'i-none'] : [];
}
// ---- the four slots, read from and written to the settings (p1 p2 alt1 .. as on the title; see matchSlots) ----
export function slotInfo(S, n) {
  const ctl = n === 1 ? (S.ctl1 === 'cpu' ? 'cpu' : 'human') : n === 2 ? (S.players === 2 ? 'human' : 'cpu') : !S['p' + n] ? 'off' : S['ctl' + n] === 'human' ? 'human' : 'cpu';
  return { ctl, f: S['p' + n] || null, alt: S['alt' + n] || 0, lv: S['lv' + n] || S.cpuLevel || 5, team: S['team' + n] ?? (n - 1) % 2, hc: S['hc' + n] || 5, rnd: S['rnd' + n] === true, shape: SLOT_SHAPES[n - 1] };
}
export function freeFighter(S, keys) { return keys.find(k => !SLOTS.some(n => S['p' + n] === k)) || keys[0]; }
export function nextControl(S, n, keys) {   // slots 1 and 2: person or CPU; 3 and 4: off, CPU, person
  const c = slotInfo(S, n).ctl;
  if (n === 1) { if (c === 'cpu') delete S.ctl1; else S.ctl1 = 'cpu'; }
  else if (n === 2) S.players = c === 'human' ? 1 : 2;
  else if (c === 'off') { S['p' + n] = freeFighter(S, keys); delete S['ctl' + n]; }
  else if (c === 'cpu') S['ctl' + n] = 'human';
  else for (const k of ['p', 'ctl', 'alt', 'rnd']) delete S[k + n];
}
export function pickFighter(S, n, key, keys) {   // key = a fighter or 'random'; an empty slot is switched on by it
  if (!S['p' + n]) nextControl(S, n, keys);
  if (key === 'random') { S['rnd' + n] = true; delete S['alt' + n]; return; }
  delete S['rnd' + n]; if (S['p' + n] !== key) delete S['alt' + n]; S['p' + n] = key;
}
export function stepFighter(S, n, d, keys) { const L = keys.concat('random'), i = S['rnd' + n] ? keys.length : keys.indexOf(S['p' + n]); pickFighter(S, n, L[(i + d + L.length) % L.length], keys); }
export function nextOutfit(S, n) {   // the next outfit nobody with the same fighter wears; 0 = the slot's own colour is always free
  const taken = SLOTS.filter(k => k !== n && S['p' + k] === S['p' + n]).map(k => S['alt' + k] || 0); let i = S['alt' + n] || 0;
  do i = (i + 1) % 6; while (i > 0 && taken.includes(i)); if (i) S['alt' + n] = i; else delete S['alt' + n];
}
export function nextLevel(S, n) { if (slotInfo(S, n).ctl === 'human') { if (S['simple' + n]) delete S['simple' + n]; else S['simple' + n] = true; return; } const v = slotInfo(S, n).lv % 10 + 1; if (n === 2) S.cpuLevel = v; else S['lv' + n] = v; }
export function nextHandicap(S, n) { S['hc' + n] = slotInfo(S, n).hc % 9 + 1; }
export function nextTeam(S, n) { S['team' + n] = (slotInfo(S, n).team + 1) % TEAMS.length; }
export function stepRule(steps, v, d = 1) { let i = steps.indexOf(v); if (i < 0) i = steps.findIndex(q => q > v) - (d > 0 ? 1 : 0); return steps[(i + d + steps.length) % steps.length]; }
// The stages Random picks from: the player's own list, the legal ones for a Competitive set, else all.
export function randomStages(S, keys, legal) { const own = (S.stageList || []).filter(k => keys.includes(k)); return legal ? LEGAL_STAGES.filter(k => keys.includes(k)) : own.length ? own : keys; }
