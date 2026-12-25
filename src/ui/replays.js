import { cleanTag } from './tags.js';
import { cleanTour } from '../modes/classic.js';
import { advPlace } from '../modes/adventure.js';
import { cleanStar } from '../modes/star.js';
import { btn, screenHead } from './screens.js';
import { clipHtml } from './clips.js';
import { cleanSlots } from '../sim/lineup.js';
import { readPlan } from '../sim/plan.js';
import { cleanRules } from '../sim/rules.js';
// The replays (M3-REP-02): the shelf they are kept on (IndexedDB), the list with its filters, the file one shares, the bar under a running replay. index.html records and plays them.
// A replay: { id, at (time of day), name, keep, mode, f, alt, slots, ff, rules, set (the settings the simulation reads), stage, plan (of a built stage, src/sim/plan.js), frame, countdown, seeds, prints (one checksum every 2 s), len (updates), who, won, tapes (src/sim/tape.js) }
export const REPLAY_ROWS = 60, REPLAY_ROLL = 10;   // rows on the screen; how many matches are kept by themselves
export const SIM_SETTINGS = ['p1', 'p2', 'alt1', 'alt2', 'players', 'level', 'cpuLevel', 'stage', 'hazards', 'items', 'chargeToggle', 'autoLCancel'];   // what the simulation reads from the settings while it runs
export const replayClock = t => Math.floor(t / 3600) + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0');
export const PLAY_SPEEDS = [0.25, 0.5, 1, 2, 4];
export function replaysHtml() {
  return screenHead('y-back', 'Replays', btn('y-open', 'Open a file')) + `<div class="row s-wrap">${btn('y-who', '')}${btn('y-where', '')}${btn('y-kept', '')}</div>`
    + `<div class="y-cols"><div id="y-list"><div class="desc y-none" id="y-none"></div>${Array.from({ length: REPLAY_ROWS }, (_, i) => `<button id="y-${i}" class="hidden"><b id="y-t${i}"></b><i id="y-l${i}"></i><span id="y-w${i}"></span></button>`).join('')}</div>`
    + `<div class="y-side" id="y-side"><div class="y-pics">${[0, 1, 2, 3].map(i => `<canvas class="y-f" id="y-f${i}" width="150" height="112"></canvas>`).join('')}</div><div id="y-info"></div>${btn('y-play', 'Watch', 'big')}<div class="y-row">${btn('y-keep', '')}${btn('y-share', 'File')}${btn('y-link', 'Link')}${btn('y-clip', 'Clip')}${btn('y-name', 'Name')}${btn('y-del', 'Delete')}</div></div></div><div class="desc" id="y-note"></div><input type="file" id="y-file" accept=".json,application/json" style="display:none">`;
}
export function cinemaHtml() {   // the bar under a running replay
  return '<div id="d-line"><i id="d-fill"></i><u id="d-odd" class="hidden"></u></div><div id="d-row">' + btn('d-exit', 'Back') + btn('d-less', '-10 s') + btn('d-play', 'Pause') + btn('d-step', 'Step') + btn('d-more', '+10 s') + btn('d-speed', 'x1') + btn('d-inputs', 'Inputs') + btn('d-boxes', 'Hitboxes') + btn('d-cam', 'Camera') + btn('d-clip-go', 'Clip') + '<span id="d-time"></span></div><div id="d-note"></div>' + clipHtml();
}
export const CINEMA_ITEMS = ['d-play', 'd-less', 'd-more', 'd-step', 'd-speed', 'd-inputs', 'd-boxes', 'd-cam', 'd-clip-go', 'd-exit'];
export function replayItems() { return [...Array.from({ length: REPLAY_ROWS }, (_, i) => 'y-' + i), 'y-play', 'y-keep', 'y-share', 'y-link', 'y-clip', 'y-name', 'y-del', 'y-who', 'y-where', 'y-kept', 'y-open', 'y-back']; }
export function replayList(L, { who, where, kept }) { return L.filter(R => (!who || R.who.some(w => w.f === who)) && (!where || R.stage === where) && (!kept || R.keep)).sort((a, b) => b.at - a.at).slice(0, REPLAY_ROWS); }
export function replayWho(R, nameOf) { return R.who.map(w => nameOf(w.f)).join(R.who.length > 2 ? ', ' : ' vs '); }
export function replayDay(at, now) { const d = new Date(at), n = new Date(now), two = v => String(v).padStart(2, '0'), day = (Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5; return (day === 0 ? 'Today' : day === 1 ? 'Yesterday' : `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); }
export function overflowing(L) { return L.filter(R => !R.keep).sort((a, b) => b.at - a.at).slice(REPLAY_ROLL).map(R => R.id); }   // the ids of the matches that roll off the shelf
// ---- the file: one line of text, so that it goes through every messenger; whatever comes in is checked piece by piece
const toText = B => { let s = ''; for (let i = 0; i < B.length; i += 8192) s += String.fromCharCode.apply(null, B.subarray(i, i + 8192)); return btoa(s); }, toBytes = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
export function replayFile(R) { return JSON.stringify(Object.assign({ game: 'stick-melee', kind: 'replay' }, R, { tapes: R.tapes.map(B => (B ? toText(B) : null)) })); }
export function readReplay(text, K) {   // K = { fighters, stages, modes, items, versus (the stages of Classic) }: the keys this version of the game knows; null = not a replay it can play
  try {
    const o = JSON.parse(text), int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d), S = o.set || {}, solo = o.mode !== 'versus'; if (o.game !== 'stick-melee' || o.kind !== 'replay' || (solo && !K.modes.includes(o.mode)) || !(K.stages.includes(o.stage) || (o.stage === 'own' && !solo && readPlan(o.plan))) || !(int(o.len, 1, 432000, 0) > 0)) return null;
    const words = v => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N} .,!?+-]/gu, '').slice(0, 40) : ''), set = { p1: S.p1, p2: S.p2, alt1: int(S.alt1, 0, 5, 0), alt2: int(S.alt2, 0, 5, 0), players: S.players === 2 ? 2 : 1, level: int(S.level, 0, 2, 1), stage: o.stage, hazards: S.hazards === true, items: K.items.includes(S.items) ? S.items : 'off', chargeToggle: S.chargeToggle === true, autoLCancel: S.autoLCancel === true }; if (int(S.cpuLevel, 1, 10, 0)) set.cpuLevel = S.cpuLevel;
    const slots = o.slots === null || solo ? null : cleanSlots(o.slots, K.fighters); if (!K.fighters.includes(set.p1) || !K.fighters.includes(set.p2) || (o.slots && !solo && !slots) || (solo && !K.fighters.includes(o.f))) return null;
    const tour = o.mode === 'classic' ? cleanTour(o.tour, K.fighters, K.versus || K.stages) : null; if (o.mode === 'classic' && !tour) return null; const adv = o.mode === 'adventure' && o.adv && advPlace(o.adv.id) ? { id: o.adv.id, plus: !!o.adv.plus } : null; if (o.mode === 'adventure' && !adv) return null; const star = o.mode === 'star' ? cleanStar(o.star, K.fighters, K.versus || K.stages) : null; if (o.mode === 'star' && !star) return null;
    const rules = cleanRules(o.rules, K.items); if (Array.isArray(o.rules && o.rules.hc)) rules.hc = o.rules.hc.slice(0, 4).map(v => int(v, 1, 9, 5)); const nums = (L, n) => (Array.isArray(L) ? L.slice(0, n).map(v => int(v, 0, 4294967295, 0)) : []);
    const tapes = (Array.isArray(o.tapes) ? o.tapes : []).slice(0, 4).map(t => (typeof t === 'string' && t.length < 4e6 ? toBytes(t) : null)), at = int(o.at, 0, 8e15, 0); if (!tapes.some(Boolean) && !(slots && slots.every(q => q.cpu))) return null;
    const who = (Array.isArray(o.who) ? o.who : []).slice(0, 4).map(w => ({ f: K.fighters.includes(w && w.f) || (w && w.f === 'dummy') ? w.f : set.p1, alt: int(w && w.alt, 0, 5, 0), cpu: !!(w && w.cpu), id: int(w && w.id, 0, 3, 0), ...(cleanTag(w && w.tag) ? { tag: w.tag } : {}) }));
    return { id: int(o.id, 1, 8e15, at || 1), at, name: words(o.name), keep: true, mode: o.mode, tour, adv, star, f: solo ? o.f : null, alt: int(o.alt, 0, 5, 0), slots, ff: o.ff === true, rules, set, stage: o.stage, ...(o.stage === 'own' ? { plan: o.plan } : {}), frame: int(o.frame, 0, 4e9, 0), countdown: int(o.countdown, 0, 600, 180), seeds: nums(o.seeds, 400), prints: nums(o.prints, 4000), len: o.len, who, won: nums(o.won, 4), tapes };
  } catch (e) { return null; }
}
// ---- the shelf: IndexedDB where there is one, otherwise only this visit remembers
export const vault = (() => {
  let base = null; const memory = new Map(), ask = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const open = () => base || (base = new Promise((ok, no) => { if (typeof indexedDB === 'undefined') return no(); const r = indexedDB.open('stick-melee', 1); r.onupgradeneeded = () => { r.result.createObjectStore('replays', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => no(r.error); }));
  const store = async (mode, f) => { const d = await open(); return ask(f(d.transaction('replays', mode).objectStore('replays'))); };
  return {
    all: () => store('readonly', s => s.getAll()).then(L => L.concat([...memory.values()].filter(R => !L.some(q => q.id === R.id))), () => [...memory.values()]),
    put: R => store('readwrite', s => s.put(R)).then(() => true, () => { memory.set(R.id, R); return false; }),
    del: id => { memory.delete(id); return store('readwrite', s => s.delete(id)).then(() => true, () => false); },
  };
})();
