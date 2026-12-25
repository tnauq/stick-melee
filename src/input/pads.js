// Pads in the menus, and joining with one.
import { Math } from '../sim/exact.js';
import { STICK } from '../data/thresholds.js';
import { gameMode, matchState, settings } from '../sim/world.js';
import { padTestText } from './hands.js';
import { moveSel } from './board.js';
import { nextControl, nextOutfit, slotInfo, stepFighter } from '../ui/screens.js';
import { handPadTo, handTo, isTouch, padConnectedTo, show, TAP } from '../ui/page.js';
import { bindCapture, bindCaptureTo, bindSet, cinema, controlsOpen, entrance, kbNav, menuSel, menuSelState, menuSelStateTo, menuSelTo, padMenuLockTo, prevNav, prevNavTo, screen } from '../ui/now.js';
import { openKeys, saveSettings } from '../ui/saves.js';
import { startHeld, startHeldTo } from '../ui/opening.js';
import { markMenuSel, menuItems } from '../ui/menu.js';
import { again, skipEntrance, startMatch, togglePause } from '../ui/flow.js';
import { refreshControls } from '../ui/keys.js';
import { cinemaPad, cinemaPlay } from '../ui/cinema.js';
import { closePhoto, photo, photoPad } from '../ui/photo.js';
import { buildPad, stepOut } from '../ui/builder.js';
import { closeHelp, helpFor } from '../ui/aids.js';
import { stopCupSim } from '../ui/cups.js';
import { backFrom, openScreen, refreshScreen, saveNow, seatSelTo } from '../ui/rooms.js';
import { shootPad } from '../ui/extras.js';

let prevStart = false, padCapArmed = false;   // M1-INP-02e: padCapArmed = every pad button was up since the capture began
let padPrev = [], padJoined = false;   // the buttons of each pad an update ago; Start has just joined somebody
function padSeats(pads) {   // M3-UI-01 (exact name): on the character screen the n-th pad is the n-th person: left / right = fighter, X = outfit; Start on a pad without a slot joins the first CPU or empty one
  const L = Array.prototype.filter.call(pads || [], Boolean), down = (gp, i) => { const b = gp.buttons && gp.buttons[i]; return !!(b && (b.pressed || (b.value || 0) > STICK.button)); }; padJoined = false;
  L.forEach((gp, i) => {
    const ax = gp.axes && gp.axes.length ? gp.axes[0] : 0, now = { l: ax < -STICK.smash || down(gp, 14), r: ax > STICK.smash || down(gp, 15), x: down(gp, 2), s: down(gp, 9) }, was = padPrev[i] || now, hit = k => now[k] && !was[k]; padPrev[i] = now;
    const humans = [1, 2, 3, 4].filter(n => slotInfo(settings, n).ctl === 'human'), n = humans[i];
    if (!n) { const free = [2, 3, 4].find(k => slotInfo(settings, k).ctl !== 'human'); if (hit('s') && free) { for (let t = 0; t < 2 && slotInfo(settings, free).ctl !== 'human'; t++) nextControl(settings, free, openKeys()); seatSelTo(free); padJoined = true; saveNow(); } return; }
    if (i === 0) return; const d = (hit('r') ? 1 : 0) - (hit('l') ? 1 : 0); if (d) stepFighter(settings, n, d, openKeys()); if (hit('x')) nextOutfit(settings, n); if (d || hit('x')) saveNow();
  });
  padPrev.length = L.length;
}
export function pollPadButtons() {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  let start = false;
  if (controlsOpen) { const el = document.getElementById('c-padtest'); if (el) el.textContent = padTestText(); }   // M3-UI-08a: the live pad tester while the KEYS screen is open
  for (let i = 0; i < (pads ? pads.length : 0); i++) {
    const gp = pads[i];
    if (!gp) continue;
    const b = gp.buttons && gp.buttons[9];
    if (b && (b.pressed || (b.value || 0) > STICK.button)) start = true;   // Start on any connected pad (P2's pad too)
    if ((gp.buttons || []).some(q => q && (q.pressed || (q.value || 0) > STICK.button)) || Math.hypot((gp.axes || [])[0] || 0, (gp.axes || [])[1] || 0) > STICK.smash) { handTo('pad'); handPadTo(gp.id || ''); }
  }
  if (controlsOpen && bindCapture && bindSet === 'pad') {   // M1-INP-02e: pad button capture; the menu does not move meanwhile
    let hit = -1, any = false;
    for (let i = 0; i < (pads ? pads.length : 0); i++) { const gp = pads[i]; if (!gp || !gp.buttons) continue;
      for (let j = 0; j < Math.min(16, gp.buttons.length); j++) { const bj = gp.buttons[j]; if (bj && (bj.pressed || (bj.value || 0) > STICK.button)) { any = true; if (hit < 0 && j !== 6 && j !== 7 && j !== 9) hit = j; } } }
    if (!padCapArmed) padCapArmed = !any;   // the A press that opened the capture must be released first
    else if (start && !prevStart) { bindCaptureTo(null); refreshControls(); }   // Start cancels
    else if (hit >= 0) { settings.bindings = settings.bindings || {}; settings.bindings.pad = Object.assign({}, settings.bindings.pad, { [bindCapture]: [hit] }); saveSettings(); bindCaptureTo(null); refreshControls(); }
    prevStart = start; prevNavTo({ up: true, down: true, a: true, b: true }); return;   // a button still held after the capture is not a new menu press
  }
  padCapArmed = false;
  const down = (entrance || screen === 'start') && !!pads && Array.prototype.some.call(pads, gp => gp && (gp.buttons || []).some(q => q && (q.pressed || (q.value || 0) > STICK.button)));   // any button at all
  if (screen === 'start') { markMenuSel(!pads || !Array.prototype.some.call(pads, gp => gp && gp.connected !== false)); if (down && !startHeld) { TAP['st-go']({ preventDefault() {} }); markMenuSel(); } startHeldTo(down); prevStart = start; prevNavTo({ up: true, down: true, a: true, b: true }); return; }   // M3-UI-14
  if (entrance && matchState === 'playing') { if (down && !entrance.held) skipEntrance(); else entrance.held = down; prevStart = start; prevNavTo({ up: true, down: true, a: true, b: true }); return; }   // M3-BOSS-02
  if (screen === 'setup') padSeats(pads);   // M3-UI-01: the second to fourth pad work their own slot
  if (start && !prevStart && !controlsOpen && !(screen === 'setup' && padJoined)) {
    if (cinema.on) cinemaPlay(); else if (photo.on) closePhoto(); else if (helpFor) closeHelp(); else if (matchState === 'menu') startMatch(); else if (matchState === 'gameOver') again();
    else if (matchState === 'playing' || matchState === 'paused') togglePause();
  }
  prevStart = start;
  // Menu navigation on any pad: left stick / D-pad up-down moves the highlight, A presses it, B resumes from pause.
  const nav = { up: false, down: false, a: false, b: false, x: false, y: false, L: false, R: false, U: false, D: false };
  const btn = (gp, i) => { const b = gp.buttons && gp.buttons[i]; return !!(b && (b.pressed || (b.value || 0) > STICK.button)); };
  for (let i = 0; i < (pads ? pads.length : 0); i++) {
    const gp = pads[i]; if (!gp || (screen === 'setup' && Array.prototype.slice.call(pads, 0, i).some(Boolean))) continue;
    const ay = gp.axes && gp.axes.length > 1 ? gp.axes[1] : 0;
    if (ay < -STICK.smash || btn(gp, 12)) nav.up = nav.U = true;
    if (ay > STICK.smash || btn(gp, 13)) nav.down = nav.D = true;
    const ax = gp.axes && gp.axes.length ? gp.axes[0] : 0;   // the title is laid out in rows: left / right step through it too
    if (ax < -STICK.smash || btn(gp, 14)) nav.up = nav.L = true;
    if (ax > STICK.smash || btn(gp, 15)) nav.down = nav.R = true;
    if (btn(gp, 0)) nav.a = true;
    if (btn(gp, 1)) nav.b = true;
    if (btn(gp, 2)) nav.x = true; if (btn(gp, 3)) nav.y = true;   // M2-COS-01: X / Y on the title = the next outfit of the left / right fighter
  }
  const anyPad = !!pads && Array.prototype.some.call(pads, gp => gp && gp.connected !== false);   // highlight only while a pad is plugged in
  if (cinema.on) { cinemaPad(pads, nav); prevNavTo(nav); return; }
  if (photo.on) { photoPad(pads, nav); prevNavTo(nav); return; }
  if (screen === 'shoot') { shootPad(pads, nav); prevNavTo(nav); return; }
  if (screen === 'build') buildPad(pads);   // M5-STG-01: beside the buttons, which it walks like on every screen
  const items = anyPad ? menuItems() : [];
  if (items.length) {
    const curState = controlsOpen ? 'controls' : screen || matchState;
    if (menuSelState !== curState) { menuSelTo(0); menuSelStateTo(curState); prevNavTo(nav); }   // a button held while the menu opens doesn't act
    if (screen || (matchState === 'menu' && !controlsOpen) || (matchState === 'paused' && gameMode === 'training')) { for (const [k, x, y] of [['L', -1, 0], ['R', 1, 0], ['U', 0, -1], ['D', 0, 1]]) if (nav[k] && !prevNav[k]) moveSel(x, y); }
    else { if (nav.up && !prevNav.up) menuSelTo(menuSel - 1); if (nav.down && !prevNav.down) menuSelTo(menuSel + 1); }
    markMenuSel();
    const sel = menuItems()[menuSel];
    if (nav.a && !prevNav.a && sel && TAP[sel]) { TAP[sel]({ preventDefault() {} }); padMenuLockTo(true); }
    else if (nav.b && !prevNav.b && helpFor) { closeHelp(); padMenuLockTo(true); }
    else if (nav.b && !prevNav.b && matchState === 'paused') { togglePause(); padMenuLockTo(true); }
    else if (nav.b && !prevNav.b && screen) { stopCupSim(); if (screen === 'build') stepOut(); else openScreen(backFrom()); padMenuLockTo(true); }
    else if (nav.b && !prevNav.b && matchState === 'menu' && !controlsOpen) { openScreen('start'); padMenuLockTo(true); }   // M3-UI-14
    else if (nav.b && !prevNav.b && controlsOpen) { TAP['c-back']({ preventDefault() {} }); padMenuLockTo(true); }
    if (matchState === 'menu' && !controlsOpen && !screen) { if (nav.x && !prevNav.x) TAP['m-a1']({ preventDefault() {} }); if (nav.y && !prevNav.y) TAP['m-a2']({ preventDefault() {} }); }
    const afterState = controlsOpen ? 'controls' : screen || matchState;
    if (menuSelState !== afterState) { menuSelTo(0); menuSelStateTo(menuItems().length ? afterState : null); }   // the press changed screens
    markMenuSel();   // a screen that opened has its highlight at once, a closed one none
  } else if (!(kbNav && (screen || matchState !== 'playing') && !controlsOpen)) { menuSelStateTo(null); markMenuSel(!anyPad); }
  if (!nav.a && !nav.b) padMenuLockTo(false);
  prevNavTo(nav);
}
export function wirePads() {   // once, when the page is there: its buttons and listeners
  if (typeof window !== 'undefined') {
    window.addEventListener('gamepadconnected', () => {
      padConnectedTo(true);
      const ui = document.getElementById('ui');
      if (ui) ui.classList.add('hidden');
      if (screen === 'start') refreshScreen();
    });
    window.addEventListener('gamepaddisconnected', () => {
      padConnectedTo(false);
      if (isTouch && (matchState === 'playing' || matchState === 'paused')) show('ui', true);
    });
  }
}
