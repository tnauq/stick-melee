// All-Star: the wall with everybody on it, and what leads from one round to the next. The rules: src/modes/star.js; the camp itself is drawn by src/render/camp.js.
import { FIGHTER_KEYS, STAGE_KEYS } from '../sim/tables.js';
import { FIGHTERS } from '../data/fighters.js';
import { STAR_KEY } from '../data/save.js';
import { STAGES } from '../data/stages.js';
import { emit, mains, matchFrames, partnerOf, players, settings, solo } from '../sim/world.js';
import { TOUR_LEVELS } from '../modes/classic.js';
import { betterScore, SOLO_MODES, soloTime } from '../modes/solo.js';
import { cleanStar, newStar, STAR, starCount, starNames, starOpen, starReady, starRecord, starStep } from '../modes/star.js';
import { btn, screenHead } from './screens.js';
import { $, show } from './page.js';
import { openKeys, openStages, saveData, writeSave } from './saves.js';
import { openMenu, startMatch } from './flow.js';
import { openOver, overButtons, overTTo, poser, winners, winnersTo } from './ending.js';
import { openScreen, refreshScreen } from './rooms.js';
import { fighterPic } from './pictures.js';

const HEART = '<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M4 0h8v4h4V0h8v4h4v8h-4v4h-4v4h-4v4h-4v-4H8v-4H4v-4H0V4h4z"/></svg>';   // the same heart as in the game, dot by dot
export function starHtml(keys, names) {
  return screenHead('star-back', 'All-Star', `<span id="star-hearts" class="star-hearts">${HEART.repeat(STAR.hearts)}</span>` + btn('star-drop', 'Give up'))
    + `<div id="star-wall" class="star-wall">${keys.map((k, i) => `<i id="star-t-${k}" title="${names[i]}"><canvas id="star-i-${k}" width="150" height="112"></canvas></i>`).join('')}</div>`
    + `<div class="star-low"><canvas id="star-me" width="240" height="240" aria-hidden="true"></canvas><div class="star-say"><span id="star-no"></span><h3 id="star-kind"></h3><p id="star-words"></p><em id="star-best"></em></div>`
    + `<div class="star-go"><div class="row s-wrap" id="star-levels">${TOUR_LEVELS.map((q, i) => btn('star-l' + (i + 1), q.name)).join('')}</div>${btn('star-go', 'Start', 'big')}</div></div>`;
}
export function starItems() { return ['star-go', ...TOUR_LEVELS.map((q, i) => 'star-l' + (i + 1)), 'star-back', 'star-drop']; }

// The run that is going on is saved between the rounds, so a phone may close the page.
export let star = null, starDiff = 3;   // (exact names) null = none; how hard the next one will be
export function starDiffTo(v) { return (starDiff = v); }
export function readStar() { try { star = cleanStar(JSON.parse(localStorage.getItem(STAR_KEY) || 'null'), FIGHTER_KEYS, STAGE_KEYS); } catch (e) {} }   // once, at the start
function saveStar() { try { if (star && !star.over) localStorage.setItem(STAR_KEY, JSON.stringify(star)); else localStorage.removeItem(STAR_KEY); } catch (e) {} }
export function goStar() {   // (exact name) whatever comes next: a new run, a round, the camp
  if (!star || star.over) star = newStar({ f: settings.p1, alt: settings.alt1 || 0, diff: starDiff, keys: openKeys(), stages: openStages(), rnd: Math.random }); saveStar(); startMatch({ mode: 'star', f: star.f, alt: star.alt, star, countdown: star.camp ? 0 : star.at ? 120 : 180 });
}
export function dropStar() { if (!star) return; if (star.beat > 0) keepStar(star); star = null; saveStar(); refreshScreen(); }   // (exact name) given up: whom you have beaten still counts
function keepStar(T) {   // into the records; true = a new best
  const all = saveData.solo.star || (saveData.solo.star = {}); if (T.beat > 0 && betterScore(SOLO_MODES.star, T.beat, all[T.f])) all[T.f] = T.beat; const best = starRecord(saveData.star, T); writeSave(); return best && T.beat > 0;
}
export function showStar() {   // (exact name) a round, or a stay in the camp, is over. The run goes on by itself (starGoes) until somebody has beaten you, or you everybody
  const T = solo.star, me = players[0], two = partnerOf(me), C = solo.S.camp, O = $('o-table'); overTTo(0); star = T;
  starStep(T, { won: !solo.S.done.lost, beat: mains.filter(p => p.id > 0 && p.stocks <= 0).length, t: matchFrames, given: me.stats.dealt, taken: me.stats.taken, hp: me.hp, hp2: two && two.stocks > 0 ? two.hp : 0, hearts: C ? C.left : T.hearts }); saveStar(); if (!T.over) return;
  const all = starCount(T), won = T.over === 'won'; solo.best = keepStar(T); if (!won) emit('sfx', 'shieldBreak');
  $('over-title').textContent = won ? 'Everybody is beaten!' : T.beat + ' of ' + all + ' beaten'; $('over-sub').textContent = 'All-Star, ' + TOUR_LEVELS[T.diff - 1].name + ', ' + me.s.name;
  const rows = [['Round', (T.at + 1) + ' of ' + T.list.length], ['Hearts left', T.hearts], ['Time', soloTime(T.time)], ['Damage given', Math.round(T.given) + '%'], ['Damage taken', Math.round(T.taken) + '%'], ['Record', saveData.star[T.f].beat + ' beaten' + (solo.best ? ' (new)' : '')]];
  if (O && O.style) { O.style.gridTemplateColumns = 'auto minmax(0, 1fr)'; O.innerHTML = rows.map(([l, v]) => `<span class="l">${l}</span><span>${v}</span>`).join(''); }
  winnersTo(won ? [me].map(poser) : []); { const e = $('o-pic'), c = e && e.getContext && !winners.length ? e.getContext('2d') : null; if (c && c.clearRect) c.clearRect(0, 0, e.width, e.height); }
  overButtons(); { const b = $('o-rematch'); if (b) b.textContent = 'All-Star'; } show('o-modes', false); openOver();
}
export function toStar() { if (star && star.over) star = null; openMenu(); openScreen('star'); }   // (exact name) from the results back to the wall
export function starNews() { const n = starReady(saveData), e = $('o-news'); if (e && n === STAR.needs && !saveData.openAll) e.textContent = 'All-Star is open (Solo). ' + e.textContent; }   // (exact name) after the first clear of Classic with a tenth fighter

export function starTile() { const n = starReady(saveData), v = saveData.star[settings.p1]; return starOpen(saveData) ? (star && !star.over ? 'Round ' + (star.at + 1) + ' of ' + star.list.length + ' is next' : !v ? 'No record yet' : v.diff ? 'All beaten on ' + TOUR_LEVELS[v.diff - 1].name : 'Record: ' + v.beat + ' beaten') : n + ' of ' + STAR.needs; }   // (exact name) the small line on the Solo screen
export function refreshStar() {
  const T = (id, t) => { const e = $(id); if (e) e.textContent = t; }, on = !!star && !star.over, f = on ? star.f : settings.p1, alt = on ? star.alt : settings.alt1 || 0, R = saveData.star[f], open = openKeys(), name = k => FIGHTERS[k].name, q = on ? star.list[star.at] : null, hearts = on ? star.hearts : STAR.hearts;
  const place = {}; let n = 0; (on ? star.list : [{ foes: open }]).forEach((r, i) => r.foes.forEach((k, j) => { place[k] = { i, n: n++, first: on && j === 0 }; }));
  FIGHTER_KEYS.forEach(k => { const e = $('star-t-' + k), p = place[k]; show('star-t-' + k, !!p); if (!e || !p || !e.style) return; e.style.order = p.n; e.classList.toggle('first', p.first && p.i > 0); e.classList.toggle('done', on && p.i < star.at); e.classList.toggle('now', on && p.i === star.at); e.classList.toggle('late', on && p.i > star.at); fighterPic('star-i-' + k, k, 0, 0, true); });
  { const e = $('star-hearts'); if (e && e.children) [...e.children].forEach((h, i) => h.classList.toggle('gone', i < STAR.hearts - hearts)); } fighterPic('star-me', f, alt, 0); show('star-levels', !on); show('star-drop', on);
  T('star-no', on ? `Round ${star.at + 1} of ${star.list.length} \u00b7 ${TOUR_LEVELS[star.diff - 1].name}` : name(f)); T('star-kind', on ? starNames(q.foes.map(name)) : 'Everybody, on one life');
  T('star-words', on ? `${star.beat} of ${starCount(star)} beaten, ${star.hp > 0 ? Math.round(star.hp) + '% on you' : 'not a scratch on you'}. ${star.camp ? 'First the camp, then ' : ''}${STAGES[q.stage].name}.` : `${open.length} opponents: one by one, in twos, in threes. What hurts stays with you, and three hearts are for the whole way.`);
  T('star-best', !R ? '' : R.diff ? `Everybody beaten on ${TOUR_LEVELS[R.diff - 1].name}: ${soloTime(R.time)}, ${R.hearts} ${R.hearts === 1 ? 'heart' : 'hearts'} left` : `Best: ${R.beat} beaten`); T('star-go', on ? (star.camp ? 'To the camp' : 'Fight!') : 'Start');
  TOUR_LEVELS.forEach((k, i) => { const e = $('star-l' + (i + 1)); if (e) e.classList.toggle('cur', i + 1 === starDiff); });
}
