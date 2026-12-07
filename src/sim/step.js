// Stick Melee simStep (pure-module, further deepened M2-ENG-01 with stepAction)
import { updatePlayer } from './update.js';
import { deriveState } from './core.js';
import { applyDI, applyASDI, applyHit } from './hit.js';
import { attacks } from '../data/attacks.js';
import { stepAction } from './actions.js';

const LEDGE_HANG_MAX = 300;
const LEDGE_REGRAB_LOCK = 20;
const LEDGE_SLOW_EXTRA = 20;
const ACTIONS = { ledgegetup: {dur: 30}, ledgeroll: {dur: 40}, ledgeattack: {dur: 35} };

function ledgeSide(p) { return (p.x || 0) < 800 ? 1 : -1; }

function ledgeOptions(p) {
  const inp = p.input || {};
  const side = ledgeSide(p), toward = -side;
  let opt = null;
  if (p.ledgeT >= LEDGE_HANG_MAX) opt = 'drop';
  else if (p.ledgeT >= 6) {
    if (inp.jumpPressed) opt = 'jump';
    else if (inp.attackPressed || inp.specialPressed) opt = 'attack';
    else if (inp.shieldPressed) opt = 'roll';
    else if ((inp.move || 0) * toward > 0.3) opt = 'getup';
    else if ((inp.move || 0) * side > 0.3 || inp.down) opt = 'drop';
  }
  if (!opt) return false;
  p.ledge = false; p.fastFalling = false;
  if (opt === 'jump') { p.vy = -15; p.jumps = p.s ? p.s.airJumps : 1; p.facing = toward; }
  else if (opt === 'drop') { p.vy = 2; p.jumps = p.s ? p.s.airJumps : 1; p.noLedgeT = p.ledgeT >= LEDGE_HANG_MAX ? 30 : LEDGE_REGRAB_LOCK; }
  else {
    const type = opt === 'getup' ? 'ledgegetup' : opt === 'roll' ? 'ledgeroll' : 'ledgeattack';
    p.action = { type, dur: ACTIONS[type].dur + (p.hp >= 100 ? LEDGE_SLOW_EXTRA : 0), t: 0 };
    p.facing = toward;
  }
  return true;
}

function activeHitboxes(p) {
  if (!p.attackFrame || !p.attackType || !attacks[p.attackType]) return [];
  const atk = attacks[p.attackType];
  if (p.attackFrame <= (atk.startup || 0) || p.attackFrame > (atk.startup || 0) + (atk.active || 0)) return [];
  const list = (atk.hitboxes || []).map(h => ({
    x: (p.x || 0) + (h.dx || 0) * (p.facing || 1),
    y: (p.y || 0) + (h.dy || 0),
    r: h.r || 10
  }));
  return list;
}

function resolveHits(players) {
  for (let i = 0; i < players.length; i++) {
    const att = players[i];
    const hbs = activeHitboxes(att);
    if (!hbs.length || att.hitThisMove) continue;
    for (let j = 0; j < players.length; j++) {
      if (i === j) continue;
      const vic = players[j];
      if (vic.intangible > 0 || vic.invincible > 0) continue;
      for (const hb of hbs) {
        const dx = (vic.x || 0) - hb.x, dy = (vic.y || 0) - hb.y;
        if (dx*dx + dy*dy < (hb.r + 20)*(hb.r + 20)) {
          const atk = attacks[att.attackType] || {};
          applyHit(att, vic, atk.dmg || 5, atk.bkb || 20, atk.angle || 45, atk.kbg || 100, { move: att.attackType });
          att.hitThisMove = true;
          break;
        }
      }
    }
  }
}

export function simStep(players, inputs, blast, frame) {
  if (frame === undefined) frame = 0;
  players.forEach(p => {
    deriveState(p);
    const inp = inputs[p.id] || inputs[0] || {};
    p.input = inp;
    if (p.hitstop > 0) {
      if (p.hitstop === 1) {
        if (p.diPending) { applyDI(p); p.diPending = false; }
        if (p.asdiPending) { applyASDI(p); p.asdiPending = false; }
      }
      p.hitstop--;
      return;
    }
    if (p.ledge) {
      p.vx = 0; p.vy = 0;
      p.ledgeT = (p.ledgeT || 0) + 1;
      ledgeOptions(p);
      return;
    }
    // Integrate stepAction for actions (rolls, tech, etc.)
    if (p.action) {
      stepAction(p);
      if (p.action) return; // continue action, skip other
    }
    if (p.attackFrame > 0 && p.attackType) {
      p.attackFrame++;
      if (p.attackFrame > 30) { p.attackFrame = 0; p.attackType = null; p.hitThisMove = false; }
    }
    updatePlayer(p, inp, blast);
  });
  resolveHits(players);
  return { players, frame: frame + 1 };
}
