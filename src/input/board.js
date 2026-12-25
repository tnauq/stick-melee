// The keyboard outside a match: menus, pause, shortcuts.
import { Math } from '../sim/exact.js';
import { GAME_KEYS } from '../data/input.js';
import { SAVESTATE_KEYS } from '../data/training.js';
import { copycat, gameMode, matchState, settings, touch } from '../sim/world.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { keys } from './hands.js';
import { moment, momentsOver } from './moments.js';
import { $, handTo, TAP } from '../ui/page.js';
import { bindCapture, bindCaptureTo, bindSet, cinema, controlsOpen, debugHitboxes, debugHitboxesTo, entrance, kbNav, kbNavTo, menuSel, menuSelTo, screen } from '../ui/now.js';
import { saveSettings } from '../ui/saves.js';
import { markMenuSel, menuItems } from '../ui/menu.js';
import { again, skipEntrance, togglePause } from '../ui/flow.js';
import { boxesLabel, copyKeep, copyShow, loadState, saveState, stepFrame, trainingReset } from '../ui/drill.js';
import { closeKeys, refreshControls, showKeyTest } from '../ui/keys.js';
import { cinemaKey } from '../ui/cinema.js';
import { photo, photoKey } from '../ui/photo.js';
import { buildKey } from '../ui/builder.js';
import { closeHelp, helpFor, helpWho } from '../ui/aids.js';
import { letterKey } from '../ui/lounge.js';
import { stopCupSim } from '../ui/cups.js';
import { backFrom, openScreen } from '../ui/rooms.js';
import { closeShoot, credRun, debugTools, editing, openShoot, shotFrom, startEditor, trigger } from '../ui/extras.js';

export function moveSel(dx, dy) {
  const L = menuItems(), cur = $(L[menuSel]), box = id => { const e = $(id), r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : null; return r && r.width ? [(r.left + r.right) / 2, (r.top + r.bottom) / 2] : null; }, a = cur && box(L[menuSel]);
  if (!a) { menuSelTo(menuSel + (dx + dy)); markMenuSel(); return; } let best = -1, d = 1e9;
  L.forEach((id, i) => { const b = i === menuSel ? null : box(id); if (!b) return; const x = b[0] - a[0], y = b[1] - a[1], along = dx ? x * dx : y * dy, off = Math.abs(dx ? y : x); if (along > 6 && along + off * 2.4 < d) { d = along + off * 2.4; best = i; } });
  if (best >= 0) menuSelTo(best); markMenuSel(); const e = $(menuItems()[menuSel]); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' });
}
function pauseKey(code) {   // (exact name) the arrow keys walk through the pause menu and the results, Enter or Space press; true = used
  if (/^Arrow/.test(code)) return screenKey(code); if (!/^(Enter|Space)$/.test(code) || (!kbNav && matchState === 'gameOver')) return false; const id = kbNav ? menuItems()[menuSel] : 'p-resume'; if (TAP[id]) TAP[id]({ preventDefault() {} }); return true;
}
function screenKey(code) {   // (exact name) keys on the main menu and its screens: arrows or WASD move, Enter / Space / J press, Escape goes back; true = used
  if (screen === 'letters' && letterKey(code)) return true;
  if (screen === 'start') { if (/^(F\d+|Tab|Shift|Control|Alt|Meta|CapsLock|Audio|Media|Volume|Browser)/.test(code)) return false; TAP['st-go']({ preventDefault() {} }); return true; }   // M3-UI-14: any key that is one
  const D = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[code];
  if (D) { if (!kbNav) { kbNavTo(true); menuSelTo(0); markMenuSel(); } else moveSel(...D); return true; }
  if (code === 'Escape') { if (screen) stopCupSim(); openScreen(screen ? backFrom() : 'start'); return true; }
  if (/^(Enter|Space|KeyJ)$/.test(code)) { const id = kbNav ? menuItems()[menuSel] : screen === 'setup' ? 's-go' : !screen && code === 'Enter' ? 'm-start' : null; if (id && TAP[id]) TAP[id]({ preventDefault() {} }); return true; }
  return false;
}
export function wireBoard() {   // once, when the page is there: its buttons and listeners
  document.addEventListener('keydown', e => {
    SFX.unlock(); MUSIC.unlock(); handTo('keys');
    if (debugTools && editing) return; if (debugTools && e.code === 'KeyP' && !e.repeat) { startEditor(); return; }   // M2-ENG-07
    if (controlsOpen) {
      if (!bindCapture && e.code !== 'Escape') { keys[e.code] = true; showKeyTest(); }   // M3-UI-08c: the keyboard tester sees held keys (not a key being captured, never Escape)
      if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCaptureTo(null); refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels
      else if (bindCapture) { if (e.code !== 'Escape') { settings.bindings = settings.bindings || {}; settings.bindings[bindSet] = Object.assign({}, settings.bindings[bindSet], { [bindCapture]: [e.code] }); saveSettings(); } bindCaptureTo(null); refreshControls(); }
      else if (e.code === 'Escape') closeKeys();
      if (e.preventDefault) e.preventDefault(); return;
    }
    if (entrance && matchState === 'playing') { if (!e.repeat) skipEntrance(); if (e.preventDefault) e.preventDefault(); return; }   // M3-BOSS-02
    if (screen === 'start' && (e.ctrlKey || e.metaKey || e.altKey)) return;   // the browser's own shortcuts
    if (screen === 'shoot') { if (e.code === 'Escape') closeShoot(); else if (credRun && credRun.done && (e.code === 'Enter' || e.code === 'KeyJ' || e.code === 'Space')) openShoot(shotFrom); else trigger.keys[e.code] = true; if (e.preventDefault) e.preventDefault(); return; }   // M3-MODE-09
    if (screen === 'build' && buildKey(e.code, e.shiftKey, e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); return; }   // M5-STG-01
    if ((screen || matchState === 'menu') && screenKey(e.code)) { if (e.preventDefault) e.preventDefault(); return; }
    if (helpFor) { if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') closeHelp(); else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') helpWho(); if (e.preventDefault) e.preventDefault(); return; }   // M4-DOC-02
    if (photo.on) { if (photoKey(e.code, e.repeat) && e.preventDefault) e.preventDefault(); return; }   // M3-UI-13
    if ((matchState === 'paused' || matchState === 'gameOver') && !cinema.on && pauseKey(e.code)) { if (e.preventDefault) e.preventDefault(); return; }
    if (matchState === "gameOver" && !cinema.on && (e.code === 'KeyR' || e.code === 'Enter')) { again(); return; }
    if (cinema.on) { if (cinemaKey(e.code, e.repeat) && e.preventDefault) e.preventDefault(); return; }
    if (e.code === 'Escape') { togglePause(); return; }
    if (e.code === 'KeyR' && gameMode === 'training' && matchState === 'playing') {
      trainingReset(); return;
    }
    if (gameMode === 'training' && !e.repeat && SAVESTATE_KEYS[e.code]) {   // M3-REP-05a
      const [op, slot] = SAVESTATE_KEYS[e.code]; if (op === 'save') saveState(slot); else loadState(slot); return;
    }
    if (e.code === 'KeyU' && gameMode === 'training' && matchState === 'playing' && !e.repeat) { if (copycat.rec) copyKeep(); else copyShow(); return; }   // M3-REP-04
    if (e.code === 'KeyF' && gameMode === 'training' && matchState === 'paused') { stepFrame(); return; }   // M3-REP-05c
    if (e.code === 'KeyH' && !e.repeat) { debugHitboxesTo(!debugHitboxes); boxesLabel(); }   // M3-REP-05f: the pause button's label follows
    moment(e, e.code, e.repeat ? null : true, () => { keys[e.code] = true; });   // M5-ENG-01
    if (GAME_KEYS.has(e.code)) e.preventDefault();
  });
  document.addEventListener('keyup', e => { if (controlsOpen) { momentsOver(); keys[e.code] = false; showKeyTest(); } else moment(e, e.code, false, () => { keys[e.code] = false; }); });   // M3-UI-08c
  window.addEventListener('blur', () => {
    momentsOver(); for (let k in keys) keys[k] = false;
    touch.shield = false; touch.attack = false; touch.special = false; touch.grab = false; touch.jump = false;
  });
}
