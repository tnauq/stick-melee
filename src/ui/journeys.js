// Classic and Adventure: the map, the way, the endings.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { WIRE_COL } from '../data/fx.js';
import { HUD_FACE } from '../data/hud.js';
import { TOUR_KEY } from '../data/save.js';
import { STAGES } from '../data/stages.js';
import { emit, matchFrames, PLAYER_INIT, players, setFighter, settings, solo } from '../sim/world.js';
import { updateArms, updateLegs } from '../sim/body.js';
import { ADV_LAST, ADV_PAGES, ADVENTURE, advMap, advOpen, advPage, advParWords, advPlace, advResult, advStars } from '../modes/adventure.js';
import { BOSS } from '../modes/boss.js';
import { cleanTour, newTour, TOUR_LEVELS, tourAgain, tourRecord, tourStep } from '../modes/classic.js';
import { betterScore, SOLO_MODES, soloTime } from '../modes/solo.js';
import { drawBoss } from '../render/boss.js';
import { INK } from '../render/fighters.js';
import { drawStick, pictureTo, silhouette, silhouetteTo, stepFlair } from '../render/figure.js';
import { advGift, advWho } from './adventure.js';
import { endingOf, levelWords, tourWords } from './classic.js';
import { $, canvas, ctx, show } from './page.js';
import { hatFor, isOpen, openKeys, openStages, saveData, writeSave } from './saves.js';
import { openMenu, startMatch } from './flow.js';
import { starNews } from './allstar.js';
import { openOver, overButtons, overTTo, poser, winners, winnersTo } from './ending.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic, picTo } from './pictures.js';

// A tour of eleven stages: src/modes/classic.js; its screen: src/ui/classic.js. The tour that is going on is saved between the stages, so a phone may close the page.
export let tour = null, tourDiff = 3;   // (exact names) the tour that is going on (null = none); how hard the next one will be
export function tourDiffTo(v) { return (tourDiff = v); }
function saveTour() { try { if (tour && tour.over !== 'won') localStorage.setItem(TOUR_KEY, JSON.stringify(tour)); else localStorage.removeItem(TOUR_KEY); } catch (e) {} }
export function nextTour() { openMenu(); openScreen('tour'); }   // (exact name) from the results back to the screen between the stages
export function goTour() {   // (exact name) the big button: a new tour, the next stage, a continue, or done
  if (tour && tour.over === 'won') { tour = null; saveTour(); openScreen('solo'); return; } if (!tour) tour = newTour({ f: settings.p1, alt: settings.alt1 || 0, diff: tourDiff, keys: openKeys(), stages: openStages(), rnd: Math.random }); else if (tour.over === 'lost') tourAgain(tour);
  saveTour(); startMatch({ mode: 'classic', f: tour.f, alt: tour.alt, tour });
}
export function dropTour() { if (!tour) return; if (tour.score > 0) keepTour(); tour = null; saveTour(); refreshScreen(); }   // (exact name) given up: the points still count
function keepTour() {   // (exact name) a tour is over: its points and how far it went into the records; true = a new best
  const all = saveData.solo.classic || (saveData.solo.classic = {}), best = betterScore(SOLO_MODES.classic, tour.score, all[tour.f]); if (best) all[tour.f] = tour.score; if (tour.over === 'won') tourRecord(saveData.tour, tour); writeSave(); return best;
}
export function showTour() {   // (exact name) the end of a stage: what it was worth; the last one closes the tour
  const T = solo.tour, S = solo.S, me = players[0], q = T.list[T.at], at = T.at, st = me.stats, W = { kind: q.kind, won: q.kind === 'targets' || !S.done.lost, s: matchFrames / 60, given: st.dealt, taken: st.taken, falls: q.kind === 'targets' ? 0 : T.stocks - Math.max(0, me.stocks), stocks: me.stocks, sds: st.sds, peak: me.tally.peak, combo: me.tally.combo, comboDmg: me.tally.comboDmg, shield: me.tally.shield, moves: st.moves, broken: S.targets ? S.targets.filter(k => !k.on).length : 0, mate: q.kind === 'team' && players[1].stocks > 0, snap: (S.snapAt || 0) / 60 };
  const P = tourStep(T, W), plus = v => (v < 0 ? '\u2212' : '+') + Math.abs(v).toLocaleString('en-US'), rows = P.rows.map(([l, v]) => [l, plus(v)]).concat(P.x > 1 && P.rows.length ? [[TOUR_LEVELS[T.diff - 1].name, '\u00d7 ' + P.x]] : [], (P.end || []).map(([l, v]) => [l, plus(v)]), [['Score', T.score.toLocaleString('en-US')]]), O = $('o-table'); overTTo(0);
  const fresh = T.over === 'won' && !(saveData.tour[T.f] || {}).diff; if (T.over === 'won') solo.best = keepTour(); saveTour(); if (!W.won) emit('sfx', 'shieldBreak');
  $('over-title').textContent = !W.won ? 'Continue?' : T.over === 'won' ? 'CPU is shut down!' : q.kind === 'targets' ? W.broken + ' of 10 targets' : 'Stage ' + (at + 1) + ' cleared'; $('over-sub').textContent = solo.M.name + ', ' + me.s.name + (W.won ? '' : '. A continue costs half of the points.');
  if (O && O.style) { O.style.gridTemplateColumns = 'auto minmax(0, 1fr)'; O.innerHTML = rows.map(([l, v]) => `<span class="l">${l}</span><span>${v}</span>`).join(''); }
  winnersTo(W.won ? [me].map(poser) : []); { const e = $('o-pic'), c = e && e.getContext && !winners.length ? e.getContext('2d') : null; if (c && c.clearRect) c.clearRect(0, 0, e.width, e.height); }
  overButtons(); { const b = $('o-rematch'); if (b) b.textContent = W.won ? 'Next' : 'Continue'; } show('o-modes', false); if (T.over === 'won' && fresh) starNews(); openOver();
}
function tourPic(id, f, alt, slot, how) {   // (exact name) somebody on the screen between the stages; how = 'giant' | 'metal' | 'small'; f = 'boss' | 'many' | 'targets' for what is no fighter
  const c = picTo(id, [f, alt, slot, how].join()); if (!c) return; const cv = $(id), W = cv.width, H = cv.height;
  if (f === 'boss') { c.save(); c.translate(W / 2, H / 2); c.scale(W / 285, W / 285); drawBoss(c, how === 'end' ? { x: 0, y: 0, broke: true, dead: 120 } : { x: 0, y: 0 }, { me: { x: -300, y: 60 }, t: 60, face: HUD_FACE }); c.restore(); return; }
  if (f === 'targets') { [[1, '#ff4d4d'], [0.72, '#ffffff'], [0.46, '#ff4d4d'], [0.2, '#ffffff']].forEach(([k, col], i) => { c.beginPath(); c.arc(W / 2, H / 2, 92 * k, 0, Math.PI * 2); if (!i) { c.strokeStyle = INK; c.lineWidth = 12; c.stroke(); } c.fillStyle = col; c.fill(); }); return; }
  const put = (key, x, z, wire) => { const d = Object.assign(JSON.parse(PLAYER_INIT[slot]), { x: 0, y: 0, facing: slot < 2 ? 1 : -1, onGround: true, wasGround: true, trail: [], alt }); setFighter(d, key); if (slot === 0) d.hat = hatFor(key); if (how === 'metal') d.color = '#c3cbe0'; for (let i = 0; i < 40; i++) { updateArms(d); updateLegs(d); stepFlair([d]); }
    const k = H / 172 * z; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2 + x, H * 0.92 - 40 * k); ctx.scale(k, k); pictureTo(true); const was = silhouette; if (wire) silhouetteTo(WIRE_COL); drawStick(d); silhouetteTo(was); pictureTo(false); ctx.restore(); c.drawImage(canvas, 0, 0, W, H, 0, 0, W, H); ctx.clearRect(0, 0, W, H); };
  if (f === 'many') { [['brick', -62, 0.62], ['zip', 62, 0.62], ['stick', 0, 0.78]].forEach(([k, x, z]) => put(k, x, z, true)); return; } put(f, 0, how === 'giant' ? 1.28 : how === 'small' ? 0.8 : 1);
}
export function refreshTour() {
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, on = !!tour, end = on && tour.over === 'won', lost = on && tour.over === 'lost', f = on ? tour.f : settings.p1, alt = on ? tour.alt : settings.alt1 || 0, q = on && !end ? tour.list[tour.at] : null, R = saveData.tour[f], best = (saveData.solo.classic || {})[f], name = k => FIGHTERS[k].name, num = v => v.toLocaleString('en-US');
  tourPic('j-p0', f, alt, 0); const mate = q && q.mates ? q.mates[0] : null, foes = q && q.foes ? q.foes : []; show('j-p1', !!mate); if (mate) tourPic('j-p1', mate, 0, 1, 'small'); show('j-p3', foes.length > 1);
  tourPic('j-p2', !on || end ? 'boss' : foes[0] || q.kind, 0, 2, foes.length > 1 ? 'small' : q ? q.kind : end ? 'end' : ''); if (foes.length > 1) tourPic('j-p3', foes[1], 0, 3, 'small');
  const w = q ? tourWords(tour, name, k => STAGES[k].name) : { no: end ? 'The end' : '', kind: end ? 'He is off' : 'Eleven stages', words: end ? endingOf(f) : 'One set of stocks, and whoever moved all your opponents at the end.', where: end ? '' : R && R.diff ? 'Cleared on ' + TOUR_LEVELS[R.diff - 1].name + (R.pure ? ', without a continue on ' + TOUR_LEVELS[R.pure - 1].name : '') : 'Not cleared yet', foes: '' };
  T('j-no', w.no); T('j-kind', lost ? 'Knocked out' : w.kind); T('j-words', lost ? 'A continue costs half of the points.' : w.words); T('j-where', w.where); T('j-n0', name(f) + (mate ? ' and ' + name(mate) : '')); T('j-n1', w.foes || (q && q.kind !== 'boss' ? '' : BOSS.name));
  T('j-score', on ? num(tour.score) + ' points' : best ? 'Best: ' + num(best) : ''); T('j-lives', on && !end ? (lost ? 0 : tour.stocks) + (tour.stocks === 1 && !lost ? ' stock' : ' stocks') : ''); show('j-drop', on && !end); show('j-levels', !on);
  for (let i = 0; i < 11; i++) { const e = $('j-s' + i); if (e) { e.classList.toggle('done', on && (end || i < tour.at)); e.classList.toggle('now', !!q && i === tour.at); } } TOUR_LEVELS.forEach((k, i) => { const e = $('j-l' + (i + 1)); if (e) e.classList.toggle('cur', i + 1 === tourDiff); });
  show('j-run', end); T('j-go', end ? 'Done' : lost ? 'Continue' : on ? 'Fight!' : 'Start: ' + levelWords(tourDiff));
}
// The map of fights: src/modes/adventure.js; its screen: src/ui/adventure.js. What is won is in saveData.adv and .advp (Adventure+).
export let advPlus = false, advAt = 'a1', advLook = 0;   // (exact names) which round is on the screen, the chosen place, the page that lies open
export function advPlusTo(v) { return (advPlus = v); }
export function advAtTo(v) { return (advAt = v); }
export function advLookTo(v) { return (advLook = v); }
export const advDone = () => (advPlus ? saveData.advp : saveData.adv), plusOpen = () => !!(saveData.adv[ADV_LAST] || saveData.openAll);   // (exact names)
export function goAdv() { startMatch({ mode: 'adventure', f: settings.p1, adv: { id: advAt, plus: advPlus } }); }   // (exact name)
export function toMap() {   // (exact name) back on the map after a win: on to the next place that is open and not won yet
  const D = advDone(), L = advMap(advPlus, D).filter(q => advOpen(q, D, advPlus) && !D[q.id]), q = L.find(k => (k.from || []).includes(advAt)) || L[0]; if (q) { advAt = q.id; advLook = advPage(q); } openMenu(); openScreen('adv');
}
export function showAdv() {   // (exact name) the end of a fight on the map: the stars of this try, what is new
  const { id, plus } = solo.adv, q = advPlace(id), S = solo.S, D = S.done, me = players[0], st = me.stats, sum = p => p.stats.kos - p.stats.falls - p.stats.sds, W = { won: !D.lost && D.score !== null, falls: st.falls + st.sds, s: matchFrames / 60, taken: st.taken, ahead: q.goal === 'points' ? sum(me) - Math.max(...players.slice(1).map(sum)) : 0 };
  const stars = advResult(q, plus, W), all = plus ? saveData.advp : saveData.adv, was = all[id] || { s: 0, t: 0 }, first = !was.s, O = $('o-table'); overTTo(0); solo.won = W.won;
  if (W.won) { all[id] = { s: was.s | stars, t: was.t ? Math.min(was.t, matchFrames) : matchFrames }; writeSave(); solo.best = first; }
  $('over-title').textContent = W.won ? (id === ADV_LAST ? 'CPU is shut down!' : 'Won!') : 'Not this time'; $('over-sub').textContent = q.name + ', ' + me.s.name + (plus ? ', Adventure+' : '');
  const row = (n, l) => [l, stars & n ? '\u2605' : was.s & n ? '\u2606' : '\u2013'], rows = [row(1, 'Win'), row(2, 'Lose no stock'), row(4, advParWords(q, plus)), ['Time', soloTime(matchFrames)]]; if (O && O.style) { O.style.gridTemplateColumns = 'auto minmax(0, 1fr)'; O.innerHTML = rows.map(([l, v]) => `<span class="l">${l}</span><span>${v}</span>`).join(''); }
  winnersTo(W.won ? [me].map(poser) : []); { const e = $('o-pic'), c = e && e.getContext && !winners.length ? e.getContext('2d') : null; if (c && c.clearRect) c.clearRect(0, 0, e.width, e.height); }
  overButtons(); { const a = $('o-rematch'), b = $('o-modes'); if (a) a.textContent = W.won ? 'Map' : 'Retry'; if (b) b.textContent = W.won ? 'Retry' : 'Map'; } if (W.won && id === ADV_LAST) $('over-title').textContent = 'CPU is shut down!'; if (W.won && first && id === ADV_LAST && !plus) { const e = $('o-news'); if (e) e.textContent = 'Adventure+ is open. ' + e.textContent; } openOver();
}
export function refreshAdv() {
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, cls = (id, c, on) => { const e = $(id); if (e) e.classList.toggle(c, !!on); }, D = advDone(), nm = k => FIGHTERS[k].name; if (advPlus && !plusOpen()) advPlus = false; let q = advPlace(advAt); if (!q || !advOpen(q, D, advPlus)) { q = ADVENTURE[0]; advAt = q.id; }
  const reach = Math.max(...advMap(advPlus, D).filter(k => advOpen(k, D, advPlus)).map(advPage)); advLook = Math.min(advLook, reach); ADV_PAGES.forEach((n, i) => show('x-p' + i, i === advLook)); T('x-page', ADV_PAGES[advLook]); show('x-prev', advLook > 0); show('x-next', advLook < reach);
  for (const k of ADVENTURE) { const open = advOpen(k, D, advPlus), r = D[k.id], n = 'x-' + k.id; show(n, (advPlus || !k.plus) && (open || !k.hide)); cls(n, 'shut', !open); cls(n, 'done', r); cls(n, 'cur', k.id === advAt); T('x-s-' + k.id, r ? [1, 2, 4].map(b => (r.s & b ? '\u2605' : '\u2606')).join('') : ''); for (const a of k.from || []) { cls('x-w-' + a + '-' + k.id, 'done', open && D[a]); cls('x-w-' + a + '-' + k.id, 'none', (k.plus && !advPlus) || (k.hide && !open)); } }
  const r = D[q.id], g = advGift(q.id, advPlus), known = g && isOpen(g.id); T('x-name', q.name); T('x-words', q.words); T('x-who', advWho(q, advPlus, nm, k => STAGES[k].name)); [1, 2, 4].forEach((b, i) => cls('x-g' + (i + 1), 'on', r && r.s & b)); T('x-g3', advParWords(q, advPlus)); T('x-gift', g ? (known ? 'Won here: ' + g.name : 'To win here: ' + { hat: 'a hat', stage: 'a stage', fighter: 'a fighter' }[g.kind]) : ''); show('x-gift', !!g);
  T('x-sum', '\u2605 ' + advStars(D, advPlus) + ' / ' + advMap(advPlus, D).length * 3); show('x-plus', plusOpen()); cls('x-plus', 'cur', advPlus); cls('adv', 'plus', advPlus); const E = q.who ? [{ f: q.who }] : q.boss ? [null] : q.foes; [0, 1, 2].forEach(i => { const k = E[i]; show('x-foe' + i, i < E.length); if (i < E.length) tourPic('x-foe' + i, k ? k.f : 'boss', 0, i + 1, k ? (k.giant ? 'giant' : k.metal ? 'metal' : q.tiny || E.length > 1 ? 'small' : '') : ''); }); T('x-f', '< ' + nm(settings.p1) + ' >'); fighterPic('x-pic', settings.p1, settings.alt1 || 0, 0);
}
export function readTour() {   // once, at the start: a Classic tour that was left standing
  try { tour = cleanTour(JSON.parse(localStorage.getItem(TOUR_KEY) || 'null'), FIGHTER_KEYS, STAGE_KEYS); } catch (e) {}
}
