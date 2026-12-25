import { btn, screenHead } from './screens.js';
// The rooms behind the main menu: settings (M3-UI-02), records (M3-STAT-01, M3-STAT-03) and credits (M3-UI-07). Markup, the order a pad walks through them, and the numbers of the records; index.html wires the buttons.
// A tab: [key, name, rows]; a row: [button id, what it does]. n-x copies the button c-x of the Keys screen (both change the same setting).
export const SETTING_TABS = [
  ['controls', 'Controls', [['m-controls', 'Choose the key or pad button for every action, test keys and pads'], ['m-pad', 'Which pad buttons attack, jump, shield and grab'], ['n-paddz', 'How far a pad stick has to move before it counts'], ['n-tap', 'Pushing the stick up (or W) jumps'], ['n-stick', 'Phone: the stick appears under your thumb, or stays in its corner'], ['n-size', 'Phone: how far your thumb travels to full speed']]],
  ['sound', 'Sound', [['n-master', 'Everything together'], ['m-music', 'Off lets your own music app play on'], ['m-sound', 'Hits, jumps, the crowd of small noises'], ['n-say', 'Calls the countdown, the fighters and the winner'], ['n-voice', 'How loud the announcer is'], ['n-tracks', 'Every stage has music of its own: listen to all of it, and to the noises']]],
  ['picture', 'Picture', [['m-scene', '3D stages, or flat ones for old devices'], ['m-look', 'Anime, an old video tape, or plain'], ['m-cam', 'Follows the fighters, or shows the whole stage'], ['n-quality', 'Low draws fewer pixels; Auto decides by itself'], ['m-blood', 'Drops when it hurts: red, dark or none'], ['n-dmg', 'Numbers over a fighter who is hit: in training, always, or never'], ['n-hud', 'The percent plates at the top or the bottom of the screen'], ['n-hsize', 'How big the percent plates are'], ['n-ui', 'How big the text and buttons of the menus are']]],
  ['comfort', 'Comfort', [['m-flash', 'Bright flashes at knock-outs'], ['m-shake', 'The picture shakes with hard hits'], ['n-contrast', 'A white and a dark line around every fighter, to tell them from the stage'], ['n-shieldT', 'Hold the shield button, or press once for on and once for off'], ['n-chargeT', 'The same for charging a strong attack'], ['n-autoLC', 'Lands every air attack softly by itself (not for tournaments)'], ['n-simple', 'One button hits whoever is near, and you find your way back to the stage (not online, not Competitive)']]],
  ['quick', 'Quick match', [['m-count', 'How many fighters FIGHT! starts with'], ['m-items', 'How often things to throw and eat fall from the sky'], ['m-hazards', 'Lava, trains, cranes: whether the stage joins in']]],
  ['save', 'App and saves', [['n-full', 'No bars of the browser around the picture'], ['n-install', 'On your home screen like an app'], ['n-save', 'Your settings and records as a file'], ['n-load', 'Bring back a saved file (replaces what is here)'], ['n-open', 'Every fighter, stage and hat at once, without playing for them'], ['n-fresh', 'All settings as on the first day; records stay'], ['n-crash', 'What went wrong when the game broke; stays on this device'], ['n-privacy', 'What the game knows about you: nothing, and who sees what online']]],
];
export function settingsHtml() {
  return screenHead('n-back', 'Settings', btn('n-lang', '')) + `<div class="row s-wrap n-tabs">${SETTING_TABS.map(([k, name]) => btn('n-tab-' + k, name)).join('')}</div>`
    + SETTING_TABS.map(([k, , rows]) => `<div class="n-list hidden" id="n-list-${k}">${k === 'controls' ? '<div id="n-whose"></div>' : ''}${rows.map(([id, words]) => `<div class="n-row">${btn(id, '')}<span id="w-${id}">${words}</span></div>`).join('')}</div>`).join('');
}
export function settingItems(tab) { const T = SETTING_TABS.find(t => t[0] === tab) || SETTING_TABS[0]; return [...T[2].map(r => r[0]), ...SETTING_TABS.map(t => 'n-tab-' + t[0]), 'n-back', 'n-lang']; }   // rows first: that is where the highlight starts
export function recordsHtml(keys, names) {
  return screenHead('h-back', 'Records', btn('h-who', 'Of: everybody', 'hidden') + btn('h-fighters', 'Fighters') + btn('h-unlocks', 'Unlocks')) + `<div id="h-grid"><button id="h-f-all" aria-label="All"><b>All</b><span>Total</span></button>${keys.map((k, i) => `<button id="h-f-${k}" aria-label="${names[i]}"><canvas id="h-i-${k}" width="150" height="112"></canvas><span>${names[i]}</span></button>`).join('')}</div>`
    + '<div class="h-cols"><div class="h-table" id="h-stats"></div><div class="h-table" id="h-solo"></div><div class="h-table" id="h-vs"></div></div>';
}
export function creditsHtml(version, build) {
  return screenHead('k-back', 'Credits', btn('k-run', 'Shoot them') + btn('k-privacy', 'Privacy')) + `<div class="k-text"><h3>Stick Melee <small>v${version}, build ${build}</small></h3>
<p><b>Idea, direction and last word</b>tnauq</p>
<p><b>Code</b>Claude, an AI by Anthropic, and Grok, an AI by xAI, working for tnauq day and night</p>
<p><b>Drawings, music and sounds</b>Claude. No samples, no pictures: every figure, stage and sound is computed by the game itself. So is the music, only not while you play: it was computed beforehand, down to the strings and throats, and an AI that can hear, by OpenAI, said what to change.</p>
<p><b>Free and open</b>MIT license, <a href="https://github.com/tnauq/stick-melee" target="_blank" rel="noopener">github.com/tnauq/stick-melee</a></p>
<p class="small">Inspired by Super Smash Bros. Melee and Stick Arena. An independent fan-made game: not made, endorsed or supported by Nintendo, HAL Laboratory or anyone else behind those games.</p></div>`;
}
export const MOVE_NAMES = { jab: 'Jab', jab2: 'Jab 2', ftilt: 'Forward tilt', utilt: 'Up tilt', dtilt: 'Down tilt', dashatk: 'Dash attack', fsmash: 'Forward strong', usmash: 'Up strong', dsmash: 'Down strong', nair: 'Neutral air', fair: 'Forward air', bair: 'Back air', uair: 'Up air', dair: 'Down air', nspecial: 'Neutral B', sspecial: 'Side B', uspecial: 'Up B', dspecial: 'Down B' };
// ---- the numbers of the records: `D` = the save data, `f` = a fighter or 'all'; rows of [label, text]
const shareOf = (a, b) => (b > 0 ? Math.round(100 * a / b) + '%' : '-'), addUp = (o, keys) => keys.reduce((a, k) => a + ((o || {})[k] || 0), 0);
export function recordRows(D, f, keys, nameOf) {
  const L = f === 'all' ? keys : [f], n = k => addUp(D[k], L), moves = {}; L.forEach(k => { for (const m in (D.moves || {})[k] || {}) moves[m] = (moves[m] || 0) + D.moves[k][m]; }); const best = Object.keys(moves).sort((a, b) => moves[b] - moves[a])[0];
  const out = [['Matches', n('played')], ['Won', n('wins') + ' (' + shareOf(n('wins'), n('played')) + ')'], ['Knock-outs', n('kos')], ['Knocked out', n('falls')], ['Self-destructs', n('sds')], ['Damage dealt', n('dealt') + '%'], ['Damage taken', n('taken') + '%'], ['L-cancels', shareOf(n('lcOk'), n('lcTry'))], ['Techs', shareOf(n('techOk'), n('techTry'))], ['Favourite move', best ? nameOf(best) : '-']];
  if (f === 'all') { const fav = keys.slice().sort((a, b) => (D.played[b] || 0) - (D.played[a] || 0))[0]; out.splice(1, 0, ['Favourite fighter', (D.played || {})[fav] > 0 ? fav : '-']); }
  return out;
}
export function versusRows(D, f, keys) {   // [other fighter, won, lost]: the matches of f (or of everybody) against each fighter
  const V = D.vs || {}, w = (a, b) => ((V[a] || {})[b] || 0); return keys.filter(k => k !== f).map(k => (f === 'all' ? [k, keys.reduce((a, q) => a + (q === k ? 0 : w(k, q)), 0), keys.reduce((a, q) => a + (q === k ? 0 : w(q, k)), 0)] : [k, w(f, k), w(k, f)])).filter(r => f === 'all' || r[1] + r[2] > 0);
}
export function stageRows(D, keys) { return keys.map(k => [k, (D.stages || {})[k] || 0]).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 5); }   // the most played stages
