// Stick Melee input + controlPlayer (M2-ENG-01 deepen)
import { hitlagNudge } from './hit.js';

const SDI_DIST = 6;
const TECH_WINDOW = 20;
const LCANCEL_WINDOW = 7;

export function controlPlayer(p, inp) {
  if (!p || !inp) return;
  // Tech and L-cancel windows
  if (inp.shieldPressed) {
    p.techT = TECH_WINDOW;
    p.lcancelT = LCANCEL_WINDOW;
  }
  // Melee C-stick: instant smash on ground, matching aerial in air. Bypass light/heavy.
  if (inp.cstick && !(p.attackFrame > 0) && !p.pending && !p.action && !(p.hitstun > 0) && !p.helpless && (p.jumpsquat || 0) === 0) {
    const cs = inp.cstick;
    const ax = Math.abs(cs.x || 0), ay = Math.abs(cs.y || 0);
    // Out of shield: roll (side) / spotdodge (down)
    if (p.shielding && p.onGround) {
      if (ax >= ay) p.action = { type: 'roll', dir: Math.sign(cs.x || 1), t: 0 };
      else if ((cs.y || 0) > 0) p.action = { type: 'spotdodge', t: 0 };
      return;
    }
    let type = 'fsmash';
    if (ay > ax) type = (cs.y || 0) < 0 ? 'usmash' : 'dsmash';
    if (!p.onGround) {
      if (ay > ax) type = (cs.y || 0) < 0 ? 'uair' : 'dair';
      else type = Math.sign(cs.x || 0) === (p.facing || 1) ? 'fair' : 'bair';
    } else if (type === 'fsmash' && cs.x) p.facing = Math.sign(cs.x);
    p.attackType = type;
    p.attackFrame = 1;
    p.pending = null;
    return;
  }
  // SDI: while in hitstop after being hit, stick flick nudges 6 units
  if ((p.hitstop || 0) > 0 && (p.hitstun || 0) > 0 && inp.sdi && !p.action) {
    hitlagNudge(p, (inp.sdi.x || 0) * SDI_DIST, (p.onGround && (inp.sdi.y || 0) > 0) ? 0 : (inp.sdi.y || 0) * SDI_DIST);
    p.sdiCount = (p.sdiCount || 0) + 1;
  }
  p.crouching = false;
  if (p.action) {
    // actionInput stub - external
    return;
  }
  // Early cancel on hitstun with jump/special
  if ((p.meteorT || 0) === 0 && (p.hitstun || 0) > 0 && (p.hitstop || 0) === 0 && !p.onGround &&
      ((inp.jumpPressed && (p.jumps || 0) > 0) || (inp.specialPressed && inp.up))) {
    p.hitstun = 0; p.tumble = false; p.kbVx = 0; p.kbVy = 0; p.meteorT = -1;
  }
  if ((p.hitstun || 0) > 0 || (p.hitstop || 0) > 0 || (p.shieldStun || 0) > 0 || p.ledge) {
    p.pending = null;
    return;
  }
  // IASA cancel
  if ((p.attackFrame || 0) > 0 && p.attackType) {
    const ia = 8; // stub IASA frame
    if ((p.attackFrame || 0) >= ia && (inp.jumpPressed || inp.attackPressed || inp.specialPressed || inp.shieldPressed)) {
      p.attackFrame = 0;
      p.attackType = null;
      p.heavy = false;
    }
  }
  // Helpless drift
  if (p.helpless) {
    // drift only until land or ledge
    return;
  }
  // Further input handling (movement, attacks) stub for dual path
}

export function sampleP1Input(p, slot = 0) {
  return { move: 0, jump: false, attack: false, special: false, shield: false, down: false, up: false };
}

export function chooseAttack(p, inp, kind, heavy) {
  if (!p.onGround) return inp.up ? 'uair' : inp.down ? 'dair' : 'nair';
  if (inp.up) return 'utilt';
  if (inp.down) return 'dtilt';
  return 'jab';
}

export function isTwoP() { return false; }

export function pollPadButtons() {
  // pad polling
}
