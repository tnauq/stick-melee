// What stays on this device: settings, records, name tags; reading them, writing them, never trusting them.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { attacks } from '../data/attacks.js';
import { VERSION } from '../data/const.js';
import { BIND_ACTIONS, PAD_BIND_ACTIONS } from '../data/input.js';
import { ITEM_FREQ } from '../data/items.js';
import { PROFILE_MAX, SAVE_KEYS, SAVE_STATS, SETTINGS_DEFAULTS } from '../data/save.js';
import { UNLOCKS } from '../data/unlocks.js';
import { MAX_SLOTS, TEAMS } from '../sim/lineup.js';
import { readPlan } from '../sim/plan.js';
import { cleanRules, RULE_SETS_MAX, RULES } from '../sim/rules.js';
import { isCpu, lineup, mains, settings } from '../sim/world.js';
import { cleanAdv } from '../modes/adventure.js';
import { cleanTours } from '../modes/classic.js';
import { cleanStars } from '../modes/star.js';
import { cleanLessons } from '../modes/lessons.js';
import { cleanRecords } from '../modes/solo.js';
import { HATS } from '../render/hats.js';
import { resize } from '../render/view.js';
import { PAD_LAYOUT_KEYS } from '../input/hands.js';
import { cleanTag, keepOwn, ownPart } from './tags.js';
import { unlockState, unlockValue } from './unlocks.js';
import { aside, cupNow, net } from './now.js';
import { refreshMenu } from './menu.js';
import { startMatch } from './flow.js';
import { putPlans, readPlans, writePlans } from './builder.js';
import { TONGUES } from './words.js';

export function sanitizeSettings(raw) {
  const out = Object.assign({}, SETTINGS_DEFAULTS);
  if (raw == null || typeof raw !== 'object' || Array.isArray(raw)) raw = {};
  if (raw.announcer === false) out.announcer = false;   // M3-AUD-03 (absent = on)
  if (typeof raw.dmgNumbers === 'boolean') out.dmgNumbers = raw.dmgNumbers;   // M3-HUD-01a (absent = in training only)
  if (raw.hudPos === 'top' || raw.hudPos === 'bottom') out.hudPos = raw.hudPos;   // M3-HUD-01c (absent = top)
  if (Number.isInteger(raw.hudSize) && raw.hudSize >= 80 && raw.hudSize <= 130 && raw.hudSize % 10 === 0) out.hudSize = raw.hudSize;   // M3-HUD-01d (absent = 100)
  if (Number.isInteger(raw.uiScale) && raw.uiScale >= 80 && raw.uiScale <= 150 && raw.uiScale % 10 === 0) out.uiScale = raw.uiScale;   // M3-A11Y-03a (absent = 100)
  if (FIGHTER_KEYS.includes(raw.p1)) out.p1 = raw.p1;
  if (FIGHTER_KEYS.includes(raw.p2)) out.p2 = raw.p2;
  if (STAGE_KEYS.includes(raw.stage)) out.stage = raw.stage; else if (raw.stage === 'own' && readPlan(raw.plan)) Object.assign(out, { stage: 'own', plan: raw.plan });   // M5-STG-01: a built stage, and how it is built
  for (const k of ['alt1', 'alt2', 'alt3', 'alt4']) if (Number.isInteger(raw[k]) && raw[k] >= 1 && raw[k] <= 5) out[k] = raw[k];   // M2-COS-01 (absent = 0, the player's colour)
  for (const k of ['p3', 'p4']) if (FIGHTER_KEYS.includes(raw[k])) out[k] = raw[k];   // M3-ENG-01 (absent = slot off)
  if (Object.keys(HATS).includes(raw.hat)) out.hat = raw.hat;   // M2-COS-02 (absent = none): the first person's hat
  for (const k of ['wear', 'trail']) if (raw[k] && typeof raw[k] === 'object') for (const f of FIGHTER_KEYS) { const u = UNLOCKS.find(q => q.f === f && q.id === raw[k][f]); if (u && u.kind === (k === 'wear' ? 'hat' : 'trail')) (out[k] = out[k] || {})[f] = u.id; }   // M2-COS-02 (absent = none): what belongs to one fighter
  if (raw.ctl1 === 'cpu') out.ctl1 = 'cpu'; for (const k of ['ctl3', 'ctl4']) if (raw[k] === 'human') out[k] = 'human';   // absent = P1 is a person, 3 and 4 are CPUs; slot 2 follows `players`
  for (let n = 1; n <= MAX_SLOTS; n++) { const l = raw['lv' + n], t = raw['team' + n]; if (Number.isInteger(l) && l >= 1 && l <= 10) out['lv' + n] = l; if (Number.isInteger(t) && t >= 0 && t < TEAMS.length) out['team' + n] = t; const h = raw['hc' + n]; if (Number.isInteger(h) && h >= 1 && h <= 9) out['hc' + n] = h; }
  if (Object.keys(TONGUES).includes(raw.lang)) out.lang = raw.lang;   // M5-L10N-01 (absent = the language of the device)
  for (const k of ['simple1', 'simple2', 'simple3', 'simple4']) if (raw[k] === true) out[k] = true;   // M5-A11Y-01 (absent = off)
  for (const k of ['teams', 'ff', 'rndStage', 'rnd1', 'rnd2', 'rnd3', 'rnd4']) if (typeof raw[k] === 'boolean') out[k] = raw[k];   // M3-RULE-06, M3-UI-01, M2-STG-11 (absent = off)
  for (const k of ['netOk', 'netStats', 'seenCode', 'seenOpen']) if (typeof raw[k] === 'boolean') out[k] = raw[k]; if (Number.isInteger(raw.netDelay) && raw.netDelay >= 0 && raw.netDelay <= 6) out.netDelay = raw.netDelay; for (const k of ['roomCode', 'roomOpen']) if ([2, 3, 4].includes(raw[k])) out[k] = raw[k];   // M4-NET-06, M4-NET-09, M4-NET-13: online: he knows what a direct connection means; the numbers; who may watch; the delay (absent = by itself); M5-NET-02: for how many a room with a code is, and one in the list
  if (raw.best === 3 || raw.best === 5) out.best = raw.best;   // M4-NET-08: a set of games (absent = one)
  if (Array.isArray(raw.stageList)) out.stageList = raw.stageList.filter(k => STAGE_KEYS.includes(k));   // M2-STG-11: what Random picks from (absent = all)
  if (raw.rules && typeof raw.rules === 'object' && !Array.isArray(raw.rules)) out.rules = cleanRules(raw.rules, Object.keys(ITEM_FREQ));   // M3-RULE-01 (absent = the standard set)
  if (Array.isArray(raw.ruleSets)) out.ruleSets = raw.ruleSets.filter(q => q && typeof q.name === 'string').slice(0, RULE_SETS_MAX).map(q => ({ name: q.name.slice(0, 16), set: cleanRules(q.set, Object.keys(ITEM_FREQ)) }));
  if (PAD_LAYOUT_KEYS.includes(raw.padLayout)) out.padLayout = raw.padLayout;
  if ([0, 1, 2].includes(raw.level)) out.level = raw.level;
  if (Number.isInteger(raw.cpuLevel) && raw.cpuLevel >= 1 && raw.cpuLevel <= 10) out.cpuLevel = raw.cpuLevel;
  if ([1, 2].includes(raw.players)) out.players = raw.players;
  if ([0, 1, 2].includes(raw.music)) out.music = raw.music;
  if (typeof raw.blood === 'boolean') out.blood = raw.blood;
  if (typeof raw.crashLog === 'boolean') out.crashLog = raw.crashLog;   // M4-REL-03 (absent = not asked yet)
  if (raw.bloodHue === 'dark') out.bloodHue = 'dark';   // M3-A11Y-01b
  if (raw.contrast === true) out.contrast = true;   // M3-A11Y-01c (default absent = off)
  if (typeof raw.sound === 'boolean') out.sound = raw.sound;
  if (typeof raw.tapJump === 'boolean') out.tapJump = raw.tapJump;
  if (typeof raw.inputDisplay === 'boolean') out.inputDisplay = raw.inputDisplay;   // M1-HUD-04d
  if (typeof raw.chargeToggle === 'boolean') out.chargeToggle = raw.chargeToggle;   // M3-A11Y-04c (default absent = off)
  if (typeof raw.autoLCancel === 'boolean') out.autoLCancel = raw.autoLCancel;   // M3-A11Y-04b (default absent = off)
  if (typeof raw.shieldToggle === 'boolean') out.shieldToggle = raw.shieldToggle;   // M3-A11Y-04a (default absent = off)
  if (typeof raw.hazards === 'boolean') out.hazards = raw.hazards;   // M2-STG-03b (absent = off; the first start switches them on, see the loading below)
  if (Object.prototype.hasOwnProperty.call(ITEM_FREQ, raw.items)) out.items = raw.items;   // M2-ITM-00a (default absent = off)
  out.vol = {}; for (const k of ['master', 'music', 'sfx', 'voice']) { const v = raw.vol && raw.vol[k]; out.vol[k] = typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100; }   // M3-AUD-04a: percent per bus
  if (typeof raw.reduceFlash === 'boolean') out.reduceFlash = raw.reduceFlash;
  if (typeof raw.flatStage === 'boolean') out.flatStage = raw.flatStage;   // 3D scenery off (default absent = 3D)
  if (['clean', 'anime', 'vhs'].includes(raw.look)) out.look = raw.look;   // picture filter (default absent = anime)
  if (typeof raw.fixedCam === 'boolean') out.fixedCam = raw.fixedCam;   // the old fixed camera (default absent = follow)
  out.quality = ['high', 'low', 'auto'].includes(raw.quality) ? raw.quality : 'high';   // M3-ART-04a
  out.keyboardScheme = ['brawlhalla', 'melee'].includes(raw.keyboardScheme) ? raw.keyboardScheme : 'brawlhalla';
  out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes) ? raw.flashes : raw.reduceFlash === true ? 'off' : 'normal';   // M3-A11Y-02a
  if (Number.isFinite(raw.shake)) out.shake = Math.max(0, Math.min(100, Math.round(raw.shake)));   // percent
  if (raw.bindings && typeof raw.bindings === 'object') {
    out.bindings = {};
    for (const set of ['1p', '2p0', '2p1']) {
      if (raw.bindings[set] && typeof raw.bindings[set] === 'object') {
        out.bindings[set] = {};
        for (const a of BIND_ACTIONS) {
          const list = raw.bindings[set][a];
          if (Array.isArray(list) && list.length >= 1 && list.length <= 4 && list.every(k => typeof k === 'string' && /^[A-Za-z0-9]{2,20}$/.test(k)))
            out.bindings[set][a] = list.slice();
        }
      }
    }
  }
  if (out.bindings && raw.bindings.pad && typeof raw.bindings.pad === 'object') { out.bindings.pad = {}; for (const a of PAD_BIND_ACTIONS) { const l = raw.bindings.pad[a]; if (Array.isArray(l) && l.length >= 1 && l.length <= 4 && l.every(i => Number.isInteger(i) && i >= 0 && i <= 15 && i !== 6 && i !== 7 && i !== 9)) out.bindings.pad[a] = l.slice(); } }   // M1-INP-02c: button lists; 6 / 7 = analog shield triggers, 9 = Start
  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;
  if (typeof raw.touchRadius === 'number' && raw.touchRadius >= 30 && raw.touchRadius <= 80) out.touchRadius = raw.touchRadius;
  if (typeof raw.touchDeadzone === 'number' && raw.touchDeadzone >= 0 && raw.touchDeadzone <= 0.4) out.touchDeadzone = raw.touchDeadzone;
  if (typeof raw.padDeadzone === 'number' && raw.padDeadzone >= 0.05 && raw.padDeadzone <= 0.4) out.padDeadzone = Math.round(raw.padDeadzone * 100) / 100;   // M3-UI-08b (exact name; absent = STICK.deadzone)
  for (const n of [1, 2, 3, 4]) if (cleanTag(raw['tag' + n])) out['tag' + n] = raw['tag' + n]; if (raw.plain && typeof raw.plain === 'object') out.plain = ownPart(sanitizeSettings(Object.assign({}, raw.plain, { plain: null })));   // M3-UI-10: who plays in each slot; the first person's usual controls while a tag is on
  out.settingsVersion = 2;   // 2 (1.0.2): the stage joins in from the start; whoever comes with older settings gets that once
  return out;
}
export function applyUiScale() { const k = settings.uiScale, s = Number.isInteger(k) && k >= 80 && k <= 150 ? k / 100 : 1; try { document.documentElement.style.setProperty('--ui', String(s)); document.documentElement.classList.toggle('bigger', s > 1); } catch (e) {} return s; }   // M3-A11Y-03a (exact name): the menus' size, one CSS variable on the page root
const autoQ = { buf: [], low: false, calm: 0 };   // M3-ART-04b: frame work times (ms) of the last 120 rendered frames, the auto state, updates in a row < 10 ms
export function lowQuality() { try { return settings.quality === 'low' || (settings.quality === 'auto' && autoQ.low); } catch (e) { return false; } }   // M3-ART-04a/b (exact name); try: resize() runs before settings / autoQ exist
export function qualityTick(ms) {   // M3-ART-04b (exact name): called by loop() once per rendered frame with its work time
  const q = autoQ, was = q.low; q.buf.push(ms); if (q.buf.length > 120) q.buf.shift();
  q.calm = ms < 10 ? q.calm + 1 : 0;
  if (!q.low && q.buf.length === 120 && q.buf.slice().sort((a, b) => a - b)[114] > 15) q.low = true;   // 95th percentile of 120 > 15 ms
  else if (q.low && q.calm >= 600) { q.low = false; q.buf.length = 0; }   // 600 frames in a row < 10 ms
  if (q.low !== was && settings.quality === 'auto') resize();
}
export function flashMode() { return settings.reduceFlash ? 'off' : (settings.flashes || 'normal'); }   // M3-A11Y-02: 'normal' | 'reduced' | 'off'; the old reduceFlash flag (M1-ART-04) = off
export function saveSettings() { const mine = aside ? Object.assign({}, settings, aside) : settings; if (mine.tag1 && keepOwn(mine, profiles)) writeProfiles(); try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(aside ? Object.assign({}, settings, aside) : settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a
export function exportSave() {   // M3-SAVE-02a
  let save = null, profiles = null;
  try { const s = localStorage.getItem(SAVE_KEYS.save); if (s) save = JSON.parse(s); } catch (e) {}
  try { const p = localStorage.getItem(SAVE_KEYS.profiles); if (p) profiles = JSON.parse(p); } catch (e) {}
  return JSON.stringify(Object.assign({ app: 'stick-melee', version: VERSION, settings, save, profiles }, readPlans().length ? { plans: readPlans() } : {}));   // M5-STG-01: the stages one has built
}
export function importSave(text) {   // M3-SAVE-02a
  let obj;
  try { obj = JSON.parse(text); } catch (e) { return false; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.app !== 'stick-melee' || !obj.settings || typeof obj.settings !== 'object' || Array.isArray(obj.settings)) return false;
  const clean = sanitizeSettings(obj.settings);
  for (const k of Object.keys(settings)) delete settings[k];
  Object.assign(settings, clean);
  saveSettings();
  for (const k of ['save', 'profiles']) {
    try {
      if (obj[k] != null) localStorage.setItem(SAVE_KEYS[k], JSON.stringify(obj[k]));
      else localStorage.removeItem(SAVE_KEYS[k]);
    } catch (e) {}
  }
  profiles = sanitizeProfiles(obj.profiles);   // M3-SAVE-01c
  if (obj.plans) { putPlans(obj.plans); writePlans(); }
  refreshMenu();
  return true;
}
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
  const clean = (src) => { const o = zero(); if (src && typeof src === 'object') for (const k of FIGHTER_KEYS) { const v = src[k]; o[k] = typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0; } return o; };
  const out = { v: 1 }; for (const k of SAVE_STATS) out[k] = clean(raw && typeof raw === 'object' ? raw[k] : null);   // M3-STAT-01b
  out.moves = {};   // M3-STAT-01e: per fighter { move name in attacks: whole count >= 1 }
  for (const f of FIGHTER_KEYS) { out.moves[f] = {}; const src = raw && raw.moves && raw.moves[f]; if (src && typeof src === 'object') for (const k of Object.keys(src)) { const v = src[k]; if (k in attacks && typeof v === 'number' && Number.isFinite(v) && v >= 1) out.moves[f][k] = Math.floor(v); } }
  const R = raw && typeof raw === 'object' ? raw : {}, num = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
  out.vs = {}; for (const f of FIGHTER_KEYS) out.vs[f] = clean(R.vs && typeof R.vs === 'object' ? R.vs[f] : null);   // M3-STAT-03a: vs[winner][loser] = wins (exact names)
  out.solo = cleanRecords(R.solo, FIGHTER_KEYS);   // M3-MODE-04: the best score per solo mode and fighter
  out.stages = {}; for (const k of STAGE_KEYS) out.stages[k] = num(R.stages && typeof R.stages === 'object' ? R.stages[k] : 0);   // M3-STAT-03a: matches per stage
  out.open = {}; for (const u of UNLOCKS) if (R.open && typeof R.open === 'object' && R.open[u.id]) out.open[u.id] = 1; out.shot = num(R.shot); out.openAll = R.openAll === true; out.cups = num(R.cups); out.tour = cleanTours(R.tour, FIGHTER_KEYS); out.star = cleanStars(R.star, FIGHTER_KEYS); out.adv = cleanAdv(R.adv); out.advp = cleanAdv(R.advp); out.learned = cleanLessons(R.learned);   // M3-UNL-01: what is open, everything opened at once, tournaments won
  return out;
}
export function isOpen(id) { return !!(saveData.openAll || saveData.open[id]) || !UNLOCKS.some(u => u.id === id); }   // (exact name)
export function openStages() { return STAGE_KEYS.filter(isOpen); }   // (exact name) the stages that can be picked: some have to be won in Adventure
function wonIt(u) { return u.any.some(c => /^advp?$/.test(c[0]) && unlockValue(c, saveData, FIGHTER_KEYS) >= c[2]); }   // (exact name) beaten on the map of Adventure: opens without another fight
export let wearer = null;   // (exact name) whose things the unlocks show; null = the fighter the first person plays
export function wearerTo(v) { return (wearer = v); }
export function hatFor(f) { const own = (settings.wear || {})[f]; return own && isOpen(own) ? own : settings.hat && isOpen(settings.hat) ? settings.hat : null; }   // (exact name) M2-COS-02: what f wears when the first person plays him
export function trailFor(f) { return (settings.trail || {})[f] && isOpen(f + 't') ? f : null; }   // (exact name)
export function openKeys() { return FIGHTER_KEYS.filter(isOpen); }   // (exact name) the fighters that can be picked
export function challenger() { const u = UNLOCKS.find(q => q.kind === 'fighter' && !isOpen(q.id) && unlockState(q, saveData, FIGHTER_KEYS).met); return u ? u.id : null; }   // (exact name) who is waiting to be beaten
export function openNews() { const L = UNLOCKS.filter(u => !isOpen(u.id) && (u.kind === 'fighter' ? wonIt(u) : unlockState(u, saveData, FIGHTER_KEYS).met)); L.forEach(u => { saveData.open[u.id] = 1; }); if (L.length) writeSave(); return L; }   // (exact name) at the end of a match: what has just opened by itself
export function startDare(id) { startMatch({ dare: id, stage: 'fd', slots: [{ f: settings.p1, alt: settings.alt1 || 0 }, { f: id, cpu: true, lv: 6 }], rules: Object.assign({}, RULES, { stocks: 3, time: 8 }) }); }   // (exact name)
export let saveData = sanitizeSave(null), storageFull = false;   // M3-SAVE-01b (exact names)
export function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }
export function tagNumbers(raw) { const q = sanitizeSave(raw), o = {}; for (const k of [...SAVE_STATS, 'moves', 'vs', 'stages']) o[k] = q[k]; return o; }   // (exact name) the part of a save file that one person can have
function sanitizeProfiles(raw) {   // M3-SAVE-01c (exact name): [{ name, fighter, bindings }], at most PROFILE_MAX, names unique
  const out = []; if (!Array.isArray(raw)) return out;
  for (const r of raw) {
    if (out.length >= PROFILE_MAX) break;
    const name = r && typeof r.name === 'string' ? r.name.trim().toUpperCase() : '';
    if (!/^[A-Z0-9 ]{1,8}$/.test(name) || out.some(o => o.name === name)) continue;
    const P = { name, fighter: FIGHTER_KEYS.includes(r.fighter) ? r.fighter : 'stick', bindings: sanitizeSettings({ bindings: r.bindings }).bindings || {} }; out.push(P);
    if (Number.isInteger(r.alt) && r.alt > 0 && r.alt < 6) P.alt = r.alt; if (r.own && typeof r.own === 'object') { P.own = ownPart(sanitizeSettings(Object.assign({}, r.own, { plain: null }))); delete P.own.bindings; } if (r.save && typeof r.save === 'object') P.save = tagNumbers(r.save);   // M3-UI-10, M3-STAT-01: the other settings of a person, and what he has done
  }
  return out;
}
export let profiles = [];   // M3-SAVE-01c (exact name)
export function profilesTo(v) { return (profiles = v); }
export let tagsOn = [], seatTags = [];   // (exact names) M3-UI-10: the names of the running match by player, '' = none; the profiles of everybody but the first person, for their controls
export function setTags(R, own) {   // (exact name) R = a replay; own = the line-up comes from the settings, else only the first one is a person with a tag
  const N = [1, 2, 3, 4].filter(n => settings['p' + n]); tagsOn = mains.map((q, i) => (R ? cleanTag((R.who[i] || {}).tag) : net.live || cupNow || isCpu(q) ? '' : own ? settings['tag' + (lineup ? N[i] : i + 1)] || '' : i ? '' : settings.tag1 || '')); seatTags = tagsOn.map((t, i) => (i && t && !R ? profiles.find(q => q.name === t) || null : null));
}
export function writeProfiles() { try { localStorage.setItem(SAVE_KEYS.profiles, JSON.stringify(profiles)); storageFull = false; } catch (e) { storageFull = true; } }   // M3-SAVE-01c (exact name)
export function matchRules() { return cleanRules(Object.assign({}, settings.rules, { items: settings.items || 'off', hazards: settings.hazards === true, teams: settings.teams === true, ff: settings.ff === true }), Object.keys(ITEM_FREQ)); }   // M3-RULE-01 (exact name): the rule set the menus ask for; items, hazards and teams have buttons of their own
export function readSaves() {   // once, at the start: what this device remembers
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVE_KEYS.settings) || localStorage.getItem('stickMeleeSettings') || '{}');   // M3-SAVE-01a: the old key is read when the new one is missing; the next save migrates it
    Object.assign(settings, sanitizeSettings(parsed)); if (!(parsed.settingsVersion > 1)) settings.hazards = true;
  } catch (e) {
    Object.assign(settings, sanitizeSettings({}));
  }
  applyUiScale();   // M3-A11Y-03a: once, right after the settings are read
  try { saveData = sanitizeSave(JSON.parse(localStorage.getItem(SAVE_KEYS.save) || 'null')); } catch (e) {}
  for (const k of ['p1', 'p2', 'p3', 'p4']) if (settings[k] && !isOpen(settings[k])) settings[k] = FIGHTER_KEYS[0];   // M3-UNL-01: a save file can name a fighter who is still shut
  if (settings.stage && !isOpen(settings.stage)) settings.stage = STAGE_KEYS[0];
  try { profiles = sanitizeProfiles(JSON.parse(localStorage.getItem(SAVE_KEYS.profiles) || 'null')); } catch (e) {}
  for (const n of [1, 2, 3, 4]) if (settings['tag' + n] && !profiles.some(q => q.name === settings['tag' + n])) delete settings['tag' + n];
}
