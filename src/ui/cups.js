// Tournaments.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { cleanRules, RULE_PRESETS } from '../sim/rules.js';
import { frame, mains, matchState, matchStateTo, players, settings } from '../sim/world.js';
import { cleanCup, CUP_BEST, CUP_KINDS, CUP_MAX, CUP_MIN, CUP_NAMES, cupGame, cupReady, newCup } from '../modes/bracket.js';
import { cleanSeries, newSeries, seriesTurn, seriesWon } from '../modes/series.js';
import { MUSIC } from '../audio/sound.js';
import { CUP_BOX, cupDone, cupLeft, cupMap, cupPodium, cupWords } from './cup.js';
import { SIM_SETTINGS } from './replays.js';
import { randomStages } from './screens.js';
import { TAG_LETTERS, TAG_SIZE } from './tags.js';
import { $, bindTap, cycle, hand, show } from './page.js';
import { cup, cupNow, cupNowTo, cupTo, PRESENT } from './now.js';
import { matchRules, openKeys, openNews, openStages, saveData, writeSave } from './saves.js';
import { hasWon, openMenu, startMatch, update } from './flow.js';
import { stepAside, stepBack } from './cinema.js';
import { askWord } from './lounge.js';
import { showSeries } from './sets.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic } from './pictures.js';

// The bracket: src/modes/bracket.js; the screen: src/ui/cup.js. A match between CPUs can be watched or skipped: skipped means played at full speed behind the screen, not thrown with dice.
const cupSet = { n: 8, who: [], kind: 'double', best: 1, rules: 'competitive', sel: 0, past: [], pick: null };   // the next tournament while it is put together; past = the last winners; pick = the match chosen in the bracket
const CUP_KEY = 'sm.cup', RULES_OF_CUP = { competitive: () => cleanRules(RULE_PRESETS.competitive.set), mine: () => Object.assign(matchRules(), { teams: false, handicap: 'off' }) };
export const pickOne = L => L[Math.floor(Math.random() * L.length)], drawn = L => L.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
function cupCpu(i) { const free = CUP_NAMES.filter(n => !cupSet.who.some(w => w && w.name === n)); return { name: pickOne(free.length ? free : CUP_NAMES), f: openKeys()[i % openKeys().length], alt: Math.floor(i / openKeys().length) % 6, cpu: true, lv: 5 + Math.floor(Math.random() * 5) }; }   // (exact name) an entrant for place i
function fillCup(all) { if (all) cupSet.who = cupSet.who.filter(w => !w.cpu); while (cupSet.who.length < CUP_MAX) cupSet.who.push(cupCpu(cupSet.who.length)); if (all) { const n = cupSet.n; cupSet.who = drawn(cupSet.who.slice(0, n)).concat(cupSet.who.slice(n)); } }
function saveCup() { try { localStorage.setItem(CUP_KEY, JSON.stringify({ set: { n: cupSet.n, who: cupSet.who, kind: cupSet.kind, best: cupSet.best, rules: cupSet.rules, struck: cupSet.struck }, past: cupSet.past, now: cup, by: cup && cup.rules })); } catch (e) {} }   // (exact name)
function loadCup() {   // (exact name) what is stored, checked: the entrants, the last winners, a tournament that is going on
  let o = {}; try { o = JSON.parse(localStorage.getItem(CUP_KEY) || '{}') || {}; } catch (e) {} const S = o.set || {}, probe = cleanCup({ kind: 'single', best: 1, who: S.who, seeds: (Array.isArray(S.who) ? S.who : []).map((_, i) => i), matches: [] }, FIGHTER_KEYS);
  if (probe) cupSet.who = probe.who; if (Number.isInteger(S.n) && S.n >= CUP_MIN && S.n <= CUP_MAX) cupSet.n = S.n; if (CUP_KINDS[S.kind]) cupSet.kind = S.kind; if (CUP_BEST.includes(S.best)) cupSet.best = S.best; if (RULES_OF_CUP[S.rules]) cupSet.rules = S.rules;
  cupSet.past = (Array.isArray(o.past) ? o.past : []).slice(0, 5).map(q => ({ name: String((q && q.name) || '?').slice(0, 16), f: FIGHTER_KEYS.includes(q && q.f) ? q.f : FIGHTER_KEYS[0], n: (q && q.n) | 0, at: +(q && q.at) || 0 })); cupTo(o.now ? cleanCup(o.now, FIGHTER_KEYS) : null); if (cup) { cup.rules = RULES_OF_CUP[o.by] ? o.by : 'competitive'; cup.struck = o.now.struck === true; cup.matches.forEach((m, i) => { const q = (o.now.matches || [])[i], set = m.win === null && q ? cleanSeries(q.set, cup.best, STAGE_KEYS, m.score) : null; if (set) m.set = set; }); } cupSet.struck = S.struck === true; fillCup();
}
function startCup() {   // (exact name) the draw
  cupTo(newCup({ who: cupSet.who.slice(0, cupSet.n).map(w => Object.assign({}, w)), kind: cupSet.kind, best: cupSet.best, seeds: drawn(Array.from({ length: cupSet.n }, (_, i) => i)) })); cup.rules = cupSet.rules; cup.struck = !!cupSet.struck; cupSet.pick = null; saveCup();
}
function cupNext() { const L = cupReady(cup); return L.find(m => m.id === cupSet.pick) || L[0] || null; }   // (exact name) the match the big button starts
export function playCup(id, sim, all) {   // (exact name) one game of match id; sim = behind the screen, all = then the next one between CPUs
  const m = cup.matches[id], R = RULES_OF_CUP[cup.rules](), L = randomStages(settings, openStages(), cup.rules === 'competitive'), struck = !sim && cup.struck && m.p.some(e => !cup.who[e].cpu);
  if (struck) { if (!m.set) m.set = newSeries({ best: cup.best, first: Math.floor(Math.random() * 2), stages: openStages(), fixed: true }); if (seriesTurn(m.set)) { showSeries({ how: 'cup', S: m.set, id }); return; } }   // M4-NET-08: people strike the stages themselves
  stepBack(); const own = Object.fromEntries(SIM_SETTINGS.map(k => [k, settings[k]])); cupNowTo({ id, sim: !!sim, all: !!all, done: false });
  stepAside(Object.assign(own, { players: 1, items: R.items, hazards: R.hazards }, cup.rules === 'competitive' ? { autoLCancel: false } : {})); startMatch({ cup: cupNow, slots: m.p.map(e => { const w = cup.who[e]; return { f: w.f, alt: w.alt, cpu: w.cpu, lv: w.lv }; }), rules: R, stage: struck ? m.set.stage : pickOne(L), countdown: sim ? 0 : 180 });
}
export function tellCup() {   // (exact name) the game is over: into the bracket
  const seat = hasWon(players[0]) ? 0 : 1, over = cupGame(cup, cupNow.id, seat), set = cup.matches[cupNow.id].set; if (set && set.stage) seriesWon(set, seat); cupNow.done = over; if (over) cupSet.pick = null; const best = cupDone(cup); if (best && over && !best.cpu) { saveData.cups++; openNews(); writeSave(); }   // M3-UNL-01
  if (best && over) { cupSet.past.unshift({ name: best.name, f: best.f, n: cup.who.length, at: Date.now() }); cupSet.past.length = Math.min(5, cupSet.past.length); } saveCup();
}
export function endCupMatch() { cupNowTo(null); PRESENT.on = true; stepBack(); }
export function leaveCupMatch() { openMenu(); openScreen('cup'); }
export function stopCupSim() { if (!cupNow || !cupNow.sim) return; endCupMatch(); matchStateTo('menu'); refreshScreen(); }
export function cupFrame() {   // (exact name) once per picture: 24 ms of the match behind the screen
  const t0 = performance.now(); PRESENT.on = false; while (matchState === 'playing' && performance.now() - t0 < 24) update(); PRESENT.on = true; MUSIC.tick(); if (matchState === 'playing') { if (frame % 30 < 8) refreshScreen(); return true; }
  const all = cupNow.all; tellCup(); const more = all || !cupNow.done ? cupReady(cup).find(m => (cupNow.done ? true : m.id === cupNow.id) && m.p.every(p => cup.who[p].cpu)) : null; endCupMatch(); matchStateTo('menu'); if (more) playCup(more.id, true, all); refreshScreen(); return true;
}
export function showCup() {   // (exact name) refreshScreen's part for this screen
  if (!cupSet.who.length) loadCup();   // the first look at the screen
  const on = !!cup, T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, C = (id, c, v) => { const e = $(id); if (e && e.classList) e.classList.toggle(c, !!v); }, nm = k => FIGHTERS[k].name; show('u-set', !on); show('u-run', on); show('u-quit', on); show('u-fill', !on);
  if (!on) {
    T('u-count', cupSet.n + ' entrants'); T('u-kind', CUP_KINDS[cupSet.kind]); T('u-best', 'Best of ' + cupSet.best); T('u-struck', 'Stages: ' + (cupSet.struck ? 'Struck' : 'Drawn')); T('u-rules', 'Rules: ' + (cupSet.rules === 'mine' ? 'as in Versus' : 'Competitive')); cupSet.sel = Math.min(cupSet.sel, cupSet.n - 1);
    cupSet.who.forEach((w, i) => { const vis = i < cupSet.n; show('u-e' + i, vis); if (!vis) return; T('u-n' + i, w.name); T('u-c' + i, w.cpu ? 'CPU ' + w.lv : 'Person'); C('u-e' + i, 'cur', i === cupSet.sel); C('u-e' + i, 'own', !w.cpu); fighterPic('u-i' + i, w.f, w.alt, i % 4, true); });
    const w = cupSet.who[cupSet.sel]; T('u-f', nm(w.f)); T('u-o', 'Outfit ' + (w.alt + 1)); T('u-ctl', w.cpu ? 'CPU' : 'Person'); T('u-lv', 'Lv ' + w.lv); show('u-lv', w.cpu); T('u-past', cupSet.past.length ? 'Last winners: ' + cupSet.past.map(q => q.name + ' (' + nm(q.f) + ')').join(', ') : 'Tap somebody to change the fighter, the name, or to play yourself.'); return;
  }
  const M = cupMap(cup), next = cupNow ? cup.matches[cupNow.id] : cupNext(), won = cupDone(cup), paper = $('u-paper'), svg = $('u-lines'), used = m => !(m.free || m.p.includes(-1) || (m.side === 'F' && m.round === 2 && m.p[0] === null));   // not drawn: a match with nobody on one side (-1), and the second final until it is needed
  if (paper && paper.style) { paper.style.width = M.w + 'px'; paper.style.height = M.h + 'px'; }
  if (svg && svg.setAttribute) { svg.setAttribute('width', M.w); svg.setAttribute('height', M.h); const L = cup.matches.filter(m => m.next).map((m, i) => (used(m) && used(cup.matches[m.next[0]]) ? `<path d="${M.lines[i]}"/>` : '')).join(''); if (svg.innerHTML !== L) svg.innerHTML = L; }
  for (let i = 0; i < 2 * CUP_MAX - 1; i++) { const m = cup.matches[i], vis = !!m && used(m), e = $('u-m' + i); show('u-m' + i, vis); if (!vis) continue; if (e && e.style) { e.style.left = M.at[i][0] + 'px'; e.style.top = M.at[i][1] + 'px'; } const name = k => (cup.who[m.p[k]] || { name: '' }).name, num = k => (m.p.includes(null) ? '' : String(m.score[k]));
    T('u-a' + i, name(0)); T('u-b' + i, name(1)); T('u-x' + i, num(0)); T('u-y' + i, num(1)); ['a', 'b'].forEach((c, k) => { C('u-' + c + i, 'won', m.win === k); C('u-' + c + i, 'out', m.win === 1 - k); }); C('u-m' + i, 'cur', next && next.id === i && !won); C('u-m' + i, 'due', m.win === null && !m.p.includes(null)); C('u-m' + i, 'lost', m.side === 'L'); }
  const sim = !!(cupNow && cupNow.sim), both = !!next && next.p.every(q => cup.who[q].cpu); T('u-play', sim ? 'Stop' : both ? 'Watch' : 'Play'); T('u-skip', 'Skip'); T('u-all', 'Skip all CPU matches'); show('u-play', !won); show('u-skip', !won && both && !sim); show('u-all', !won && !sim && cupLeft(cup) > 0); show('u-new', !!won); show('u-quit', !won); show('u-p1', !won);
  if (won) { fighterPic('u-p0', won.f, won.alt, 0, true); T('u-vs', won.name + ' wins the tournament!'); T('u-round', cupPodium(cup).join(' \u00b7 ')); }
  else if (next) { const [a, b] = next.p.map(q => cup.who[q]); fighterPic('u-p0', a.f, a.alt, 0, true); fighterPic('u-p1', b.f, b.alt, 1, true); T('u-vs', a.name + ' vs ' + b.name); T('u-round', sim ? mains.map(q => Math.floor(q.hp) + '%').join(' : ') + ', stocks ' + mains.map(q => q.stocks).join(' : ') : cupWords(cup, next)); }
  const map = $('u-map'), at = next && !won ? M.at[next.id] : null, key = at ? next.id : -1; if (map && map.scrollTo && at && cupSet.seen !== key) { cupSet.seen = key; map.scrollTo({ left: at[0] + CUP_BOX.w / 2 - map.clientWidth / 2, top: at[1] + CUP_BOX.h / 2 - map.clientHeight / 2, behavior: sim ? 'auto' : 'smooth' }); }
}
const cupEdit = f => () => { f(cupSet.who[cupSet.sel], cupSet.sel); saveCup(); refreshScreen(); }, stopThen = f => () => { stopCupSim(); f(); refreshScreen(); };
export function wireCups() {   // once, when the page is there: its buttons and listeners
  bindTap('m-cup', () => { cupSet.seen = null; openScreen('cup'); });
  bindTap('u-back', stopThen(() => openScreen('more')));
  bindTap('u-less', cupEdit(() => { cupSet.n = Math.max(CUP_MIN, cupSet.n - 1); }));
  bindTap('u-more', cupEdit(() => { cupSet.n = Math.min(CUP_MAX, cupSet.n + 1); }));
  bindTap('u-count', cupEdit(() => { cupSet.n = [4, 8, 16, 32].find(n => n > cupSet.n) || 4; }));
  bindTap('u-kind', cupEdit(() => { cupSet.kind = cycle(Object.keys(CUP_KINDS), cupSet.kind); }));
  bindTap('u-best', cupEdit(() => { cupSet.best = cycle(CUP_BEST, cupSet.best); }));
  bindTap('u-struck', cupEdit(() => { cupSet.struck = !cupSet.struck; }));
  bindTap('u-rules', cupEdit(() => { cupSet.rules = cycle(Object.keys(RULES_OF_CUP), cupSet.rules); }));
  bindTap('u-fill', cupEdit(() => fillCup(true)));
  for (let i = 0; i < CUP_MAX; i++) bindTap('u-e' + i, () => { cupSet.sel = i; refreshScreen(); });
  bindTap('u-f', cupEdit(w => { w.f = cycle(openKeys(), w.f); }));
  bindTap('u-o', cupEdit(w => { w.alt = (w.alt + 1) % 6; }));
  bindTap('u-lv', cupEdit(w => { w.lv = w.lv % 10 + 1; }));
  bindTap('u-ctl', cupEdit((w, i) => { if (w.cpu) { w.cpu = false; w.name = 'Player ' + (cupSet.who.slice(0, cupSet.n).filter(q => !q.cpu).length); } else cupSet.who[i] = Object.assign(cupCpu(i), { f: w.f, alt: w.alt }); }));
  bindTap('u-name', () => { const w = cupSet.who[cupSet.sel]; if (hand === 'pad') { askWord({ title: 'Name', note: 'Up to eight letters or numbers.', size: TAG_SIZE, set: TAG_LETTERS, back: 'cup', done: t => { if (t) w.name = t; openScreen('cup'); saveCup(); } }); return; } cupEdit(q => { const t = typeof prompt === 'function' ? prompt('Name', q.name) : null; if (t && t.trim()) q.name = t.replace(/[^\p{L}\p{N} .'!?+-]/gu, '').trim().slice(0, 16) || q.name; })(); });
  bindTap('u-go', () => { startCup(); cupSet.seen = null; refreshScreen(); });
  bindTap('u-new', () => { cupTo(null); saveCup(); refreshScreen(); });
  bindTap('u-quit', stopThen(() => { if (typeof confirm === 'function' && !confirm('Give up this tournament?')) return; cupTo(null); saveCup(); }));
  bindTap('u-play', () => { if (cupNow) { stopCupSim(); return; } const m = cupNext(); if (m) playCup(m.id); });
  bindTap('u-skip', () => { const m = cupNext(); if (m && !cupNow) { playCup(m.id, true); refreshScreen(); } });
  bindTap('u-all', () => { const m = cupReady(cup).find(q => q.p.every(e => cup.who[e].cpu)); if (m && !cupNow) { playCup(m.id, true, true); refreshScreen(); } });
  for (let i = 0; i < 2 * CUP_MAX - 1; i++) bindTap('u-m' + i, () => { if (!cupNow && cup && cupReady(cup).some(m => m.id === i)) { cupSet.pick = i; refreshScreen(); } });
}
