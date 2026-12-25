// A match begins, stands still, goes on, ends; and the way back to the title.
import { Math } from '../sim/exact.js';
import { FIGHTER_KEYS } from '../sim/tables.js';
import { ITEM_FREQ } from '../data/items.js';
import { STAGES } from '../data/stages.js';
import { cleanSlots, TEAMS } from '../sim/lineup.js';
import { layText } from '../sim/plan.js';
import { cleanRules, presetOf, RULES } from '../sim/rules.js';
import { copycat, countdown, countdownTo, currentStage, currentStageTo, emit, frame, gameMode, gameModeTo, isCpu, leadOf, lineup, mains, matchState, matchStateTo, players, rules, rulesTo, settings, slotOf, solo, soloTo, teamOf, training, winSide } from '../sim/world.js';
import { restartMatch, setLineup, simStep, soloApi } from '../sim/match.js';
import { advMode } from '../modes/adventure.js';
import { BOSS, sceneStep } from '../modes/boss.js';
import { classicMatch } from '../modes/classic.js';
import { lessonMode } from '../modes/lessons.js';
import { seriesOver } from '../modes/series.js';
import { CROWD_MODES, SOLO_MODES } from '../modes/solo.js';
import { starMatch } from '../modes/star.js';
import { MUSIC } from '../audio/sound.js';
import { stepFlair } from '../render/figure.js';
import { effectsTo, particlesTo, presentEvents, shakeTo } from '../render/effects.js';
import { dolls, follow, resetFollow, stepDolls, stepFollow } from '../render/view.js';
import { lobby, netReady } from '../net/party.js';
import { desyncTick, netAsk, netName } from '../net/play.js';
import { randomStages } from './screens.js';
import { $, bindTap, cssH, cssW, isTouch, msgEl, padConnected, show, tellReader } from './page.js';
import { cinema, cup, cupNow, dare, dareTo, entrance, entranceSeen, entranceSeenTo, entranceTo, kbNav, kbNavTo, menuSelStateTo, net, newReel, PRESENT, reel, screen, series, seriesTo } from './now.js';
import { hatFor, matchRules, openKeys, openStages, setTags, startDare, tagsOn, trailFor } from './saves.js';
import { stepStart } from './opening.js';
import { markMenuSel, refreshMenu } from './menu.js';
import { boxesLabel, copyBefore, copyKeep, copyNew, trainingStatesTo } from './drill.js';
import { stepWinners } from './ending.js';
import { cinemaPlay, closeCinema, loadReel, stepBack, tapeTick } from './cinema.js';
import { photo } from './photo.js';
import { helpForTo, taughtTo } from './aids.js';
import { endCupMatch, leaveCupMatch, playCup } from './cups.js';
import { openSeries, seriesPlay, showSeries, stepSeries } from './sets.js';
import { toStar } from './allstar.js';
import { goAdv, nextTour, toMap, tour } from './journeys.js';
import { closeScreen, openScreen, wipe } from './rooms.js';
import { simpleOn } from '../input/simple.js';
import { stepGallery, stepShot } from './extras.js';
import { build, tryPlan } from './builder.js';

function beginEntrance() { entranceTo({ t: 0, held: true }); entranceSeenTo(true); show('ui', false); show('pausebtn', false); stepFollow(); }   // (exact name)
function endEntrance() { if (!entrance) return; const early = entrance.t < BOSS.scene; entranceTo(null); show('ui', isTouch && !padConnected); show('pausebtn', true); if (early) { particlesTo([]); effectsTo([]); shakeTo(0); resetFollow(); const V = soloView(); if (V) Object.assign(follow, { x: V.x, y: V.y, h: Math.max(V.h, (V.w || 0) / (cssW / cssH)) }); wipe(); } }   // (exact name)
export function skipEntrance() { if (!entrance || entrance.t < 12) return !!entrance; endEntrance(); return true; }   // (exact name) true = the press was for the entrance
function stepEntrance() { entrance.t++; sceneStep(entrance.t, soloApi); if (entrance.t > 178) emit('music', 'tick'); emit('age'); if (entrance.t >= BOSS.scene) endEntrance(); }   // (exact name) one update of it; the music starts when he is out
export function soloView() { const M = solo && matchState !== 'menu' ? solo.M : null; return M && M.view ? M.view(solo.S, soloApi) : null; }   // (exact name) a camera of the mode's own, or null
export function update() { const live = matchState === 'playing'; if (live && gameMode === 'training') copyBefore(); if (entrance && live) stepEntrance(); else { simStep(); if (live) { tapeTick(); desyncTick(); } } presentEvents(); if (matchState === 'gameOver' && (PRESENT.on || !cinema.on)) stepWinners(); if (PRESENT.on) { if (matchState === 'menu') { if (screen === 'start') stepStart(); else { if (screen === 'gallery' || (screen === 'tour' && tour && tour.over === 'won')) stepGallery(); if (screen === 'shoot') stepShot(); if (screen === 'series') stepSeries(); stepDolls(); stepFlair(dolls); } } else if (matchState !== 'paused') { stepFollow(); stepFlair(players); } } }
export let goShown = true;
export function goShownTo(v) { return (goShown = v); }
// Start a match with the current settings. opts.countdown: frames of 3-2-1 (tests pass 0).
export function matchSlots(roll) {   // M3-ENG-01 (exact name): the line-up the title asks for, or null for the classic match; roll = pick the random fighters now
  const S = settings, any = [1, 2, 3, 4].some(n => S['p' + n] && S['rnd' + n]), out = [1, 2, 3, 4].map(n => ({ f: roll && S['p' + n] && S['rnd' + n] ? openKeys()[Math.floor(Math.random() * openKeys().length)] : S['p' + n], alt: S['alt' + n] || 0, cpu: n === 1 ? S.ctl1 === 'cpu' : n === 2 ? S.players !== 2 : S['ctl' + n] !== 'human', lv: S['lv' + n] || 0, team: S.teams ? (S['team' + n] ?? (n - 1) % 2) : -1 })).filter(q => FIGHTER_KEYS.includes(q.f));
  return any || out.length > 2 || S.ctl1 === 'cpu' || S.teams || out.some(q => q.cpu && q.lv) ? cleanSlots(out, FIGHTER_KEYS) : null;
}
export function startMatch(opts = {}) {
  if (!net.live) net.me = -1; seriesTo(null);   // M4-NET-08: seriesGo puts it back
  const R = opts.replay || null; if (!R) closeCinema(); if (!opts.cup && cupNow) endCupMatch(); newReel(R || opts.mode === 'training' || opts.mode === 'learn' || (opts.cup && opts.cup.sim) || (opts.star && opts.star.camp) ? null : { seeds: [], prints: [], tapes: [], t: 0, frame });   // M3-REP-01: every match is recorded, training is not
  dareTo(opts.dare || null); gameModeTo(opts.mode || 'versus'); const LM = gameMode === 'learn' ? lessonMode(opts.lesson) : null; soloTo(LM || SOLO_MODES[gameMode] ? { key: gameMode, M: LM ? LM : opts.tour ? classicMatch(opts.tour) : opts.adv ? advMode(opts.adv.id, opts.adv.plus) : opts.star ? starMatch(opts.star) : SOLO_MODES[gameMode], f: (LM || SOLO_MODES[gameMode]).f || (FIGHTER_KEYS.includes(opts.f) ? opts.f : settings.p1), alt: opts.alt === undefined ? settings.alt1 || 0 : opts.alt, S: {}, best: false, tour: opts.tour || null, adv: opts.adv || null, star: opts.star || null } : null);
  trainingStatesTo([null, null]);   // M3-REP-05a: a new match starts with empty slots
  show('p-save', gameMode === 'training'); show('p-load', gameMode === 'training');   // M3-REP-05b
  show('p-step', gameMode === 'training');   // M3-REP-05c
  show('p-cpumode', gameMode === 'training'); show('p-reset', gameMode === 'training'); show('p-pct', gameMode === 'training'); show('p-speed', gameMode === 'training'); training.speed = 1; training.speedAcc = 0;
  show('p-di', gameMode === 'training'); training.di = 'cpu'; { const b = document.getElementById('p-di'); if (b) b.textContent = 'DI: cpu'; }   // M1-CPU-10b
  show('p-oos', gameMode === 'training'); training.oos = 'none'; { const b = document.getElementById('p-oos'); if (b) b.textContent = 'OoS: none'; }   // M1-CPU-10c
  show('p-rec', gameMode === 'training'); training.recover = 'none'; { const b = document.getElementById('p-rec'); if (b) b.textContent = 'Recover: none'; }   // M1-CPU-10e
  show('p-tech', gameMode === 'training'); training.tech = 'cpu'; { const b = document.getElementById('p-tech'); if (b) b.textContent = 'Tech: cpu'; }   // M1-CPU-10a
  show('p-input', gameMode === 'training'); { const b = document.getElementById('p-input'); if (b) b.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off'); }   // M1-HUD-04d
  show('p-boxes', gameMode === 'training'); boxesLabel();   // M3-REP-05f
  show('p-train', gameMode === 'training'); $('pause').classList.toggle('train', gameMode === 'training'); show('p-show', gameMode === 'training');   // M3-REP-04
  Object.assign(settings, opts.settings || {});
  rulesTo(R ? JSON.parse(JSON.stringify(R.rules)) : gameMode === 'versus' ? cleanRules(Object.assign(matchRules(), opts.rules), Object.keys(ITEM_FREQ)) : Object.assign({}, RULES, solo ? { time: 0, stocks: 1 } : {}));
  if (!R && rules.handicap !== 'off') rules.hc = opts.handicaps || [1, 2, 3, 4].filter(n => settings['p' + n]).map(n => settings['hc' + n] || 5);   // M3-RULE-07: by player
  setLineup(R && !solo ? R.slots : gameMode === 'versus' ? cleanSlots(opts.slots, FIGHTER_KEYS) || matchSlots(true) : solo ? solo.M.slots(solo.f, solo.alt).map(q => Object.assign({ alt: 0, cpu: true, lv: 0, team: -1 }, q)) : null, solo ? false : R ? R.ff : opts.ff);
  currentStageTo(STAGES[settings.stage] ? settings.stage : 'battlefield'); if (settings.rndStage && !(opts.settings && opts.settings.stage) && gameMode === 'versus') { const L = randomStages(settings, openStages(), presetOf(rules) === 'competitive'); currentStageTo(L[Math.floor(Math.random() * L.length)]); }   // M2-STG-11
  if (R || opts.stage) currentStageTo(R ? R.stage : opts.stage); build.trial = !!opts.trial; $('p-menu').textContent = build.trial ? 'Back to building' : 'Quit to menu'; if (currentStage === 'own' && !solo) layText(R ? R.plan : opts.plan || settings.plan); if (solo) currentStageTo(solo.M.stage(solo.f)); { const b = $('p-restart'); if (b) b.textContent = solo ? 'Retry' : 'Restart'; show('p-restart', !(solo && (solo.tour || solo.star))); }   // M3-UI-04
  if (!(opts.cup && opts.cup.sim)) MUSIC.start((solo && solo.M.music) || (gameMode === 'training' && !build.trial ? 'training' : STAGES[currentStage].music || currentStage));   // M3-AUD-02
  restartMatch(); copyNew(); setTags(R, !solo && !opts.slots);
  countdownTo(opts.countdown !== undefined ? opts.countdown : 180); entranceTo(null); const enter = !!(solo && solo.M.entrance && countdown > 0 && !R && !entranceSeen && PRESENT.on); if (enter) countdownTo(60);   // M3-BOSS-02
  goShown = countdown === 0;
  matchStateTo('playing'); { const q = players.find(p => !isCpu(p)); players.forEach(p => { p.hat = p === q && !R ? hatFor(p.fighter) : null; p.trailSet = q && leadOf(p) === q && !R ? trailFor(p.fighter) : null; }); }   // M2-COS-02
  if (reel) loadReel(); if (opts.cup && opts.cup.sim) return;   // nobody watches: the screen of the tournament stays open
  photo.on = false; show('photo', false); helpForTo(''); show('help', false); closeScreen(); show('menu', false); show('pause', false); show('over', false); show('teach', !!(solo && solo.M.learn)); taughtTo(''); show('ui', isTouch && !padConnected); { const e = $('ui'); if (e && e.classList) e.classList.toggle('simple', simpleOn(0)); } show('pausebtn', true); wipe(); if (enter) beginEntrance();
}
export function openMenu() {
  show('teach', false);
  entranceTo(null); closeCinema(); if (!series || series.how !== 'net' || lobby.state !== 'room') seriesTo(null); if (cupNow) endCupMatch(); if (net.me >= 0) { net.live = false; net.me = -1; net.reel = null; msgEl.textContent = ''; stepBack(); } dareTo(null); newReel(null); matchStateTo('menu'); soloTo(null); closeScreen(); refreshMenu(); menuSelStateTo(null); wipe();
  MUSIC.start('title');
  photo.on = false; show('photo', false); helpForTo(''); show('help', false); show('menu', true); show('pause', false); show('over', false); show('ui', false); show('pausebtn', false);
}
export let pauseAsk = -999;   // M3-UI-04: the update of the first press while the rules switch pausing off; a second one within 2 seconds pauses after all
export function togglePause(force) {
  if (net.live) { if (!force) netAsk(); return; }   // M4-NET-07: an online match cannot stand still
  if (cinema.on) { cinemaPlay(force ? true : undefined); return; }
  if (matchState === 'playing' && copycat.rec && gameMode === 'training') { copyKeep(); return; }   // M3-REP-04: the first press ends the take
  if (matchState === 'playing' && !rules.pause && gameMode === 'versus' && !force && frame - pauseAsk > 120) { pauseAsk = frame; return; }
  if (matchState === 'playing') { pauseAsk = -999; matchStateTo('paused'); show('pause', true); kbNavTo(false); tellReader('Paused'); }
  else if (matchState === 'paused') { matchStateTo('playing'); show('pause', false); if (kbNav) { kbNavTo(false); markMenuSel(true); } }
}
export function farAway(p) { return net.me >= 0 && leadOf(p).id !== net.me; }   // (exact name) M4-NET-06: somebody on the other device moves p
export function hasWon(p) { return winSide !== null ? teamOf(p) === winSide : p.stocks > 0 || (!!lineup && lineup.teams && mains.some(q => q.stocks > 0 && teamOf(q) === teamOf(p))); }   // M3-ENG-01 (exact name)
export function sideColor(p) { return lineup && lineup.teams && !solo ? TEAMS[slotOf(p).team].color : p.color; }   // (exact name) the colour of p's side: its team's, or its own
export function stranger(p) { return !!dare && p.id === 1 && countdown > 0 && matchState === 'playing'; }   // (exact name) M3-UNL-01: only an outline until the match begins
export function slotName(p) { if (net.me >= 0) return !farAway(p) ? 'You' : leadOf(p).auto ? 'CPU ' + (leadOf(p).id + 1) : netName(leadOf(p).id).split(' ').pop(); if (cupNow && cup) return cup.who[cup.matches[cupNow.id].p[p.id]].name; return isCpu(p) ? (lineup ? 'CPU ' + (p.id + 1) : 'CPU') : tagsOn[p.id] || 'P' + (p.id + 1); }   // (exact name)
export function overText() {   // M3-ENG-01 (exact name): [headline, line below] of a line-up match
  const W = mains.filter(hasWon), hum = mains.filter(p => !isCpu(p)), S = lineup.slots;
  const win = net.me >= 0 && hasWon(players[net.me]) ? 'YOU WIN!' : net.me >= 0 && !lineup.teams ? (W[0].auto ? slotName(W[0]) : netName(W[0].id)).toUpperCase() + ' WINS!' : net.me < 0 && hum.length === 1 && hasWon(hum[0]) && !cupNow ? 'YOU WIN!' : lineup.teams ? TEAMS[S[W[0].id].team].name.toUpperCase() + ' TEAM WINS!' : (cupNow ? slotName(W[0]).toUpperCase() : slotName(W[0])) + ' WINS!';
  const names = lineup.teams ? TEAMS.map((T, k) => mains.filter(p => S[p.id].team === k).map(p => p.s.name).join(' + ')).filter(Boolean).join(' vs ') : mains.map(p => p.s.name).join(' vs ');
  return [win, names];
}
export function again() { if (net.me >= 0) { netReady(); return; } if (series) { if (seriesOver(series.S) < 0) showSeries(series); else openSeries(); return; } if (dare) { startDare(dare); return; } if (solo && solo.tour) { nextTour(); return; } if (solo && solo.star) { toStar(); return; } if (solo && solo.adv) { if (solo.won) toMap(); else goAdv(); return; } if (cupNow) { if (cupNow.done) leaveCupMatch(); else playCup(cupNow.id); return; } startMatch(solo ? { mode: solo.key, f: solo.f, alt: solo.alt, lesson: solo.S.i } : {}); }   // (exact name) the same once more
function soloHome() { return solo && solo.M.learn ? 'learn' : solo && solo.tour ? 'tour' : solo && solo.adv ? 'adv' : solo && solo.star ? 'star' : solo && solo.M.event ? 'events' : solo && CROWD_MODES.includes(solo.key) ? 'crowd' : 'solo'; }   // the screen a solo match came from
export function wireFlow() {   // once, when the page is there: its buttons and listeners
  bindTap('p-resume', () => togglePause());
  bindTap('p-restart', () => (cupNow ? playCup(cupNow.id) : solo ? again() : series ? seriesPlay() : build.trial ? tryPlan() : startMatch({ mode: gameMode })));
  bindTap('p-menu', () => { const back = cupNow ? 'cup' : solo ? soloHome() : build.trial ? 'build' : gameMode === 'training' ? 'learn' : null; openMenu(); if (back) openScreen(back); });
  bindTap('o-rematch', () => again());
  bindTap('o-modes', () => { if (solo && solo.adv && solo.won) { goAdv(); return; } const back = soloHome(); openMenu(); openScreen(back); });
  bindTap('o-menu', () => { const back = cupNow ? 'cup' : net.me >= 0 ? 'online' : null; openMenu(); if (back) openScreen(back); });
  bindTap('pausebtn', () => togglePause());
}
