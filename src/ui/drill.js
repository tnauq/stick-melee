// Training: savestates, the partner who repeats, what the pause menu offers there.
import { Math } from '../sim/exact.js';
import { HUD_FACE } from '../data/hud.js';
import { TRAINING_DI, TRAINING_OOS, TRAINING_PCTS, TRAINING_RECOVER, TRAINING_SPEEDS, TRAINING_TECH } from '../data/training.js';
import { copycat, copycatTo, cpuSlot, currentStage, frame, gameMode, isCpu, matchState, matchStateTo, players, settings, training } from '../sim/world.js';
import { momentsOver } from '../input/moments.js';
import { resetPositions } from '../sim/match.js';
import { restore, snapshot } from '../sim/snapshot.js';
import { newCopycat, roundOver, roundStart, TAKE_LEN, takeEnd, takeModes, TAKES, takeStart } from '../modes/copycat.js';
import { hudPlace, hudScale, hudSpots } from '../render/hud.js';
import { MOVE_NAMES } from './home.js';
import { drawPractice, PRACTICE_W, practiceRows } from './practice.js';
import { $, bindTap, cssH, cssW, ctx, isTouch, show } from './page.js';
import { debugHitboxes, debugHitboxesTo } from './now.js';
import { togglePause, update } from './flow.js';

// Training: put both players back at spawn, 0%, with no action, grab, attack or shield in progress.
export function trainingReset() {
  players.forEach(p => { p.action = null; p.grabInfo = null; p.pending = null; p.helpless = false; p.shielding = false; p.shieldHP = 60;
    p.intangible = 0; p.invincible = 0; p.hitstop = 0; p.attackType = null; p.heavy = false; p.chargeMult = 1; p.jumpsquat = 0; });
  resetPositions();
  players.forEach(p => { p.onGround = true; p.wasGround = true; p.landT = 0; p.lcancelT = 0; p.techT = 0; });   // reset from the air: actionable on the next frame
  training.combo = 0; training.comboDmg = 0; training.adv = null;
}
export let trainingStates = [null, null];   // M3-REP-05a (exact name): 2 training savestate slots (snapshot() objects)
export function trainingStatesTo(v) { return (trainingStates = v); }
export function saveState(slot) {   // M3-REP-05a (exact name)
  if (gameMode !== 'training' || (matchState !== 'playing' && matchState !== 'paused')) return false;
  trainingStates[slot] = snapshot(); return true;
}
export function loadState(slot) {   // M3-REP-05a (exact name): the training options and the pause state stay as they are
  const S = trainingStates[slot];
  if (!S || gameMode !== 'training' || (matchState !== 'playing' && matchState !== 'paused')) return false;
  trainRestore(S); return true;
}
function trainRestore(S) { const ms = matchState, keep = { cpuMode: training.cpuMode, speed: training.speed, tech: training.tech, di: training.di, oos: training.oos, recover: training.recover }; restore(S); matchStateTo(ms); Object.assign(training, keep); training.speedAcc = 0; }   // (exact name) back to S; the training options and the pause state stay as they are
const copySide = () => Math.sign(players[1 - cpuSlot].x - players[cpuSlot].x), copyScene = () => players.map(p => p.fighter).join() + ' ' + currentStage;   // where the player stands from him; a take belongs to these fighters on this stage
export function copyBefore() {   // (exact name) before every update of training: a take remembers how it all stood when it began, a new round puts everything back there
  if (copycat.full) { copycat.full = false; copyKeep(); }   // the take of the update before was the longest there is
  const C = copycat; if (C.rec) { if (!C.rec.n) { C.rec.snap = snapshot(); C.rec.side = copySide(); } return; }
  if (!C.play || !roundOver(C)) return; const S = roundStart(C, copySide()); if (C.fresh) trainRestore(S.snap);
}
export function copyNew() { const at = copyScene(); if (gameMode !== 'training' || copycat.scene !== at) { copycatTo(newCopycat(frame)); copycat.scene = at; } copycat.rec = copycat.run = null; copyLabels(); }   // (exact name) a match begins: the takes stay for as long as the same two train on the same stage
export function copyShow() { if (gameMode !== 'training') return; takeStart(copycat); copyLabels(); }   // (exact name) from now on the controls move him
export function copyKeep() {   // (exact name) the take is over: he repeats it at once
  const R = copycat.rec; if (!R) return; takeEnd(copycat, { side: R.side }); copyLabels();
}
function copyLabels() {   // (exact name)
  const C = copycat, T = (id, t) => { const e = $(id); if (e) e.textContent = t; }; T('p-show', 'Show him: take ' + (C.next + 1)); T('p-play', 'He repeats: ' + (!C.play ? 'nothing' : C.play > TAKES ? 'any take' : 'take ' + C.play)); T('p-fresh', 'Each round: ' + (C.fresh ? 'fresh' : 'goes on')); for (const id of ['p-play', 'p-fresh']) show(id, gameMode === 'training' && C.takes.some(Boolean));
}
export function drawPracticePanel() {   // (exact name) training: what the last hit was worth, and what is pressed (M1-HUD-04c, -04d, M3-RULE-05); in the corner, or under the plates where they reach that far
  const hum = players.find(p => !isCpu(p)) || players[0], F = hum.s, k = Math.min(1.5, Math.max(1, cssH / 640)), q = hudPlace(hudSpots(2))[0], z = hudScale(), edge = isTouch ? Math.max(12, $('ui').offsetLeft - 8) : 12, low = settings.hudPos === 'bottom' || q.x - q.w * z - 10 > edge + PRACTICE_W * k;
  drawPractice(ctx, { x: edge, y: low ? 12 : q.y + (cssH < 460 || cssW < 520 ? 58 : 72) * z + 8, k, face: HUD_FACE, input: settings.inputDisplay ? hum.input || {} : null, rows: practiceRows(training, players.map(p => p.ledgeGrabs || 0), m => (F.info && F.info.moves[m]) || MOVE_NAMES[m] || m) });
}
export function drawCopycat() {   // (exact name) what he is doing, under the plates
  const C = copycat; if (!C.rec && !C.play) return; const R = C.rec, w = ctx.measureText.bind(ctx), y = 54, line = R ? (R.n ? (R.n / 60).toFixed(1) + ' of ' + TAKE_LEN / 60 + ' s' : 'You move him now') : 'Take ' + ((C.run ? C.run.i : C.play - 1) + 1) + (C.run ? ', round ' + C.run.count : ''), more = R ? 'Pause ends it, then he repeats it' : '';
  ctx.save(); ctx.textAlign = 'center'; ctx.font = '800 17px ' + HUD_FACE; const x = cssW / 2, W = w(line).width / 2 + 26; ctx.fillStyle = 'rgba(11, 14, 34, 0.8)'; ctx.fillRect(x - W, y + 22, W * 2, 26); ctx.fillStyle = R ? '#ff5a4f' : '#ffd23f'; ctx.beginPath(); if (R) ctx.arc(x - W + 14, y + 35, 6, 0, 7); else { ctx.moveTo(x - W + 9, y + 28); ctx.lineTo(x - W + 20, y + 35); ctx.lineTo(x - W + 9, y + 42); } ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(line, x + 7, y + 41);
  if (more) { ctx.font = '700 13px ' + HUD_FACE; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(11, 14, 34, 0.9)'; ctx.strokeText(more, x, y + 64); ctx.fillText(more, x, y + 64); } ctx.restore();
}
export function stepFrame() {   // M3-REP-05c (exact name): training frame advance: exactly one sim update while paused
  momentsOver();   // M5-ENG-01: what was pressed for this step counts in it
  if (gameMode !== 'training' || matchState !== 'paused') return false;
  const sp = training.speed; training.speed = 1; matchStateTo('playing');
  update();
  training.speed = sp; if (matchState === 'playing') matchStateTo('paused');
  show('pause', false); return true;   // the match stays paused; the menu hides so the step can be seen (Escape / the pause button resume)
}
export function boxesLabel() { const b = document.getElementById('p-boxes'); if (b) b.textContent = 'Hitboxes: ' + (debugHitboxes ? 'on' : 'off'); }   // M3-REP-05f (exact name)
export function wireDrill() {   // once, when the page is there: its buttons and listeners
  bindTap('p-reset', () => { if (gameMode === 'training') { trainingReset(); togglePause(); } });
  bindTap('p-pct', () => {
    if (gameMode !== 'training') return;
    const cpu = players[cpuSlot];
    let i = TRAINING_PCTS.indexOf(cpu.hp);
    if (i < 0) i = 0;
    cpu.hp = TRAINING_PCTS[(i + 1) % TRAINING_PCTS.length];
    const btn = document.getElementById('p-pct');
    if (btn) btn.textContent = 'CPU %: ' + cpu.hp;
  });
  bindTap('p-speed', () => {
    if (gameMode !== 'training') return;
    let i = TRAINING_SPEEDS.indexOf(training.speed);
    if (i < 0) i = 0;
    training.speed = TRAINING_SPEEDS[(i + 1) % TRAINING_SPEEDS.length];
    training.speedAcc = 0;
    const btn = document.getElementById('p-speed');
    if (btn) btn.textContent = 'Speed: x' + training.speed;
  });
  bindTap('p-boxes', () => { debugHitboxesTo(!debugHitboxes); boxesLabel(); });   // M3-REP-05f: the H key's hitbox view, from the training pause menu (touch, pad)
  bindTap('p-input', () => {   // M1-HUD-04d: training input display on / off (bindTap saves the settings)
    settings.inputDisplay = !settings.inputDisplay;
    const btn = document.getElementById('p-input');
    if (btn) btn.textContent = 'Inputs: ' + (settings.inputDisplay ? 'on' : 'off');
  });
  bindTap('p-tech', () => {   // M1-CPU-10a
    if (gameMode !== 'training') return;
    training.tech = TRAINING_TECH[(TRAINING_TECH.indexOf(training.tech) + 1) % TRAINING_TECH.length];
    const btn = document.getElementById('p-tech');
    if (btn) btn.textContent = 'Tech: ' + training.tech;
  });
  bindTap('p-di', () => {   // M1-CPU-10b
    if (gameMode !== 'training') return;
    training.di = TRAINING_DI[(TRAINING_DI.indexOf(training.di) + 1) % TRAINING_DI.length];
    const btn = document.getElementById('p-di');
    if (btn) btn.textContent = 'DI: ' + training.di;
  });
  bindTap('p-oos', () => {   // M1-CPU-10c
    if (gameMode !== 'training') return;
    training.oos = TRAINING_OOS[(TRAINING_OOS.indexOf(training.oos) + 1) % TRAINING_OOS.length];
    const btn = document.getElementById('p-oos');
    if (btn) btn.textContent = 'OoS: ' + training.oos;
  });
  bindTap('p-rec', () => {   // M1-CPU-10e
    if (gameMode !== 'training') return;
    training.recover = TRAINING_RECOVER[(TRAINING_RECOVER.indexOf(training.recover) + 1) % TRAINING_RECOVER.length];
    const btn = document.getElementById('p-rec');
    if (btn) btn.textContent = 'Recover: ' + training.recover;
  });
  bindTap('p-cpumode', () => {
    if (gameMode === 'training') {
      const modes = ['stand', 'shield', 'jump', 'attack', 'dashdance', 'cpu', 'runaway'];
      training.cpuMode = modes[(modes.indexOf(training.cpuMode) + 1) % modes.length];
      $('p-cpumode').textContent = 'CPU: ' + training.cpuMode;
    }
  });
  bindTap('p-save', () => { if (saveState(0)) togglePause(); });   // M3-REP-05b: slot 0, then resume
  bindTap('p-load', () => { if (loadState(0)) togglePause(); });   // M3-REP-05b
  bindTap('p-show', () => { copyShow(); togglePause(); });
  bindTap('p-play', () => { const L = takeModes(copycat); copycat.play = L[(L.indexOf(copycat.play) + 1) % L.length]; copycat.run = null; copyLabels(); });
  bindTap('p-fresh', () => { copycat.fresh = !copycat.fresh; copycat.run = null; copyLabels(); });   // M3-REP-04
  bindTap('p-step', () => stepFrame());   // M3-REP-05c: one update, stays paused
}
