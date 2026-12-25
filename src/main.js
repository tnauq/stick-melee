// The game: puts everything together, then turns the crank sixty times a second.
import { STAGE_KEYS } from './sim/tables.js';
import { MAX_STEPS_PER_FRAME } from './data/const.js';
import { matchSpeed } from './sim/rules.js';
import { countdown, gameMode, HOST, matchState, matchStateTo, rules, solo } from './sim/world.js';
import { freshWorld } from './sim/match.js';
import { MUSIC } from './audio/sound.js';
import { sceneryScale } from './render/backdrop.js';
import { freshSight } from './render/effects.js';
import { scenery, wireView } from './render/view.js';
import { render } from './render/frame.js';
import { netTick } from './net/play.js';
import { drainTouch, sampleP1Input } from './input/hands.js';
import { momentsOver, momentsTo } from './input/moments.js';
import { pollPadButtons, wirePads } from './input/pads.js';
import { wireTouch } from './input/touch.js';
import { wireBoard } from './input/board.js';
import { SERIES_STAGES } from './ui/series.js';
import { $, wirePage } from './ui/page.js';
import { cinema, cupNow, net, screen } from './ui/now.js';
import { openStages, qualityTick, readSaves } from './ui/saves.js';
import { refreshMenu, wireMenu } from './ui/menu.js';
import { goShown, goShownTo, togglePause, update, wireFlow } from './ui/flow.js';
import { wireDrill } from './ui/drill.js';
import { showOver, showSolo } from './ui/ending.js';
import { wireKeys } from './ui/keys.js';
import { cinemaFrame, linkAddress, newSeed, wireCinema } from './ui/cinema.js';
import { lobbyFrame, netSleep } from './ui/lounge.js';
import { cupFrame, wireCups } from './ui/cups.js';
import { readStar } from './ui/allstar.js';
import { clip, clipShot } from './ui/clips.js';
import { readTour } from './ui/journeys.js';
import { fillScreens, openScreen, wireRooms } from './ui/rooms.js';
import { crashed, halted, wireExtras } from './ui/extras.js';
import { roomNow, wireJukeroom } from './ui/jukeroom.js';
import { stagePic, unlockShots } from './ui/pictures.js';
import { wireApp } from './ui/app.js';
import { openLooks, stageAddress } from './ui/builder.js';
import { learnTongue } from './ui/words.js';

let lastTime = 0;
let accumulator = 0;
const step = 1000 / 60;
function loop(now) {   // M4-REL-03: a fault ends the match, not the game
  if (!halted) { try { loopStep(now); } catch (e) { crashed(e); } }
  requestAnimationFrame(loop);
}
function loopStep(now) {
  const t0 = performance.now();   // M3-ART-04b: work time of this frame
  if (screen === 'stages' ? stagePic('g-i-', STAGE_KEYS) : screen === 'series' ? stagePic('sr-i-', SERIES_STAGES) : screen === 'looks' ? stagePic('bl-i-', openLooks()) : screen === 'unlocks' ? unlockShots() : screen === 'tracks' && stagePic('z-i-', openStages())) scenery.busy = 2; if (screen === 'tracks') roomNow(); else if (screen === 'lobby') lobbyFrame();   // busy: a frame that has drawn a stage's picture, and the one after it, say nothing about how fast the game runs
  if (clip.phase) scenery.busy = 2; pollPadButtons();
  if (!lastTime) lastTime = now;
  let delta = now - lastTime;
  lastTime = now;
  if (delta > 100) delta = 100;
  accumulator += delta;
  // Slow motion after a KO is a sim freeze on alternate frames (counted in sim frames).
  const stepLen = step / (gameMode === 'versus' && matchState === 'playing' ? matchSpeed(rules) : 1) / (cinema.on ? cinema.speed : 1) * (net.live ? net.duel.pace() : cinema.on && cinema.rec.live && cinema.rec.len - cinema.t > 120 ? 0.94 : 1);   // M3-MODE-07: slow motion, lightning; M4-NET-02: the one who is ahead waits a little
  if (cinema.on ? cinemaFrame() : cupNow && cupNow.sim && cupFrame()) accumulator = 0;   // M3-REP-02: a replay stands still or winds; M5-MODE-01: matches nobody watches
  let steps = 0;
  while (accumulator >= stepLen && steps < MAX_STEPS_PER_FRAME && !(cinema.on && cinema.rec.live && cinema.t >= cinema.rec.len)) {
    momentsTo(accumulator < 2 * stepLen || steps === MAX_STEPS_PER_FRAME - 1 ? Infinity : now - accumulator + stepLen);   // M5-ENG-01: after a stall every update gets the presses of its own moment
    if (net.live) netTick(); else update();
    accumulator -= stepLen;
    steps++;
    if (countdown === 0 && matchState === 'playing' && !goShown) { goShownTo(true); }
  }
  if (steps === MAX_STEPS_PER_FRAME) accumulator = 0; if (!steps && (cinema.on || matchState !== 'playing')) momentsOver();   // nobody waits for these
  const calm = !(scenery.busy > 0); if (!calm) scenery.busy--; scenery.scale = sceneryScale(scenery.q, calm && (scenery.shown || scenery.scale === 0) ? delta : 0);
  render(); if (clip.phase === 'film') clipShot();
  if (calm) qualityTick(performance.now() - t0); MUSIC.rest();   // M3-ART-04b
}
export function runGame() {
  freshWorld(); Object.assign(HOST, { press: (p, i, seat) => sampleP1Input(p, i, seat), pressed: p => drainTouch(p), seed: () => newSeed(), fresh: () => freshSight(), over: () => (solo ? showSolo() : showOver()) });   // what the match asks of the page
  wireView(); readSaves(); fillScreens();
  wirePads(); wirePage(); wireMenu(); wireKeys(); wireFlow(); wireDrill();
  matchStateTo('menu'); refreshMenu(); MUSIC.start('title');
  wireTouch(); readTour(); readStar(); wireRooms(); wireExtras(); wireJukeroom(); wireCinema(); wireCups(); wireApp(); wireBoard();
  document.addEventListener('visibilitychange', () => { netSleep(document.hidden); if (document.hidden) { if (matchState === 'playing') togglePause(true); lastTime = 0; setTimeout(() => MUSIC.rest(), 300); } });   // M1-EDGE-06: a hidden tab pauses a local match; lastTime = 0 so the first frame back runs no catch-up updates
  requestAnimationFrame(loop);
  openScreen('start'); linkAddress(); stageAddress(); learnTongue();
  { const e = $('start'); if (e.classList) e.classList.add('ready'); }
}
