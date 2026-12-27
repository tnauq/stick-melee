// Keyboard, pads and touch become one picture of the controls (p.input).
import { Math } from '../sim/exact.js';
import { SHIELD_LIGHT_PRESS } from '../data/const.js';
import { BIND_ACTIONS, KEYMAP_1P, KEYMAP_MELEE, KEYMAPS_2P, NO_KEYS, PAD_BIND_ACTIONS, PAD_LAYOUTS } from '../data/input.js';
import { STICK } from '../data/thresholds.js';
import { tapes } from '../sim/tape.js';
import { gameMode, inState, isTwoP, settings, touch } from '../sim/world.js';
import { bindSet, cinema, net, padMenuLock, reel } from '../ui/now.js';
import { simpleHands, simpleOn } from './simple.js';
import { seatTags } from '../ui/saves.js';
import { cinemaInput } from '../ui/cinema.js';

export const keys = {};
export let joyActive = false;
export function joyActiveTo(v) { return (joyActive = v); }
export let joyId = null;
export function joyIdTo(v) { return (joyId = v); }
export let joyOrigin = { x: 0, y: 0 };
export function joyOriginTo(v) { return (joyOrigin = v); }
export let joyDx = 0, joyDy = 0;
export function joyDxTo(v) { return (joyDx = v); }
export function joyDyTo(v) { return (joyDy = v); }
export function activeKeymap(set, P = null) {   // P = the name tag of whoever plays there: his keys (M3-UI-10); null = the first person's, which are in the settings
  const base = (set === '1p' || set === '2p0') && settings.keyboardScheme === 'melee' ? KEYMAP_MELEE : (set === '1p' ? KEYMAP_1P : KEYMAPS_2P[set === '2p0' ? 0 : 1]);
  const out = Object.assign({}, base);
  const from = P ? P.bindings : settings.bindings, binds = from && from[set];
  if (binds) for (const a of BIND_ACTIONS) if (Array.isArray(binds[a])) out[a] = binds[a];
  return out;
}
export function bindingConflicts(set) {
  const km = set === 'pad' ? activePadMap() : activeKeymap(set);   // M1-INP-02e: the Pad set checks pad buttons
  const byKey = {};
  for (const a of (set === 'pad' ? PAD_BIND_ACTIONS : BIND_ACTIONS)) for (const k of (km[a] || [])) {
    if (!byKey[k]) byKey[k] = [];
    byKey[k].push(a);
  }
  const conflicts = [];
  for (const k in byKey) if (byKey[k].length > 1) conflicts.push(k + ': ' + byKey[k].join(' / '));
  return conflicts;
}
// slot 0 = P1 (keyboard + touch + first pad), slot 1 = P2 (2-player versus only: arrows/numpad + second pad).
export function sampleP1Input(p, slot = 0, seat = null, S = inState[slot]) {   // seat = the controls of this slot in a line-up (seatsOf); S = what was held an update ago
  if (cinema.on) { p.input = cinemaInput(p); return; }   // M3-REP-01: a replay moves everybody
  if (net.live && p !== net.hand) { p.input = tapes.unpack(net.into[p.id]); net.read[p.id] = true; return; }   // M4-NET-01: both players' presses come out of the duel
  const two = seat ? seat.keys !== '1p' : isTwoP(), first = seat ? seat.touch : slot === 0;
  const P = seatTags[slot] || null, own = P ? P.own || {} : settings, KM = seat && !seat.keys ? NO_KEYS : activeKeymap(seat ? seat.keys : two ? '2p' + slot : '1p', P);   // M3-UI-10
  const T = first ? touch : { shield: false, attack: false, special: false, attackQueued: false, specialQueued: false };
  const k = c => !!keys[c], any = list => list.some(k);
  const kx = (any(KM.right) ? 1 : 0) - (any(KM.left) ? 1 : 0);
  const ky = (any(KM.down) ? 1 : 0) - (any(KM.up) ? 1 : 0);
  // double-tap detection
  S.lastTapAge++;
  if (kx !== 0 && kx !== S.prevKx) {
    S.kbDash = (kx === S.lastTapDir && S.lastTapAge <= 15) || (kx === -S.lastTapDir && S.offDash <= 4);   // the second tap of the same direction, or the other direction straight out of a dash (dash dance)
    S.lastTapDir = kx; S.lastTapAge = 0;
  }
  S.offDash = kx !== 0 && S.kbDash ? 0 : (S.offDash ?? 99) + 1;   // updates since the last dash key was let go
  if (kx === 0) S.kbDash = false;
  S.prevKx = kx;
  let analog = first && joyActive && Math.hypot(joyDx, joyDy) > (settings.touchDeadzone ?? STICK.activeTouch);
  let stickX = analog ? joyDx : kx;
  let stickY = analog ? joyDy : ky;
  const halfTilt = !analog && any(KM.mod || []);   // M1-MOV-03b: keyboard modifier = half tilt (middle walk, no dash, no tap-jump)
  if (halfTilt) { stickX *= STICK.kbHalf; stickY *= STICK.kbHalf; }
  // Gamepad (standard mapping, first connected). ORs with keyboard/touch.
  let gpAttack = false, gpSpecial = false, gpJump = false, gpGrab = false, gpShield = false, gpTaunt = false, cstick = null, cstickHeld = null, gpPress = 0;
  if (typeof navigator !== 'undefined' && navigator.getGamepads) {
    const pads = navigator.getGamepads();
    const padList = pads ? Array.from(pads).filter(Boolean) : [];
    // 1P: the first connected pad drives P1. 2P: the first pad is P1's, the second is P2's.
    const n = seat ? seat.pad : slot, mine = two ? (padList[n] ? [padList[n]] : []) : padList.slice(0, 1);
    for (let i = 0; i < mine.length; i++) {
      const gp = mine[i];
      const dz = own.padDeadzone ?? STICK.deadzone;   // M3-UI-08b
      let gsx = gp.axes[0] || 0, gsy = gp.axes[1] || 0;
      if (Math.hypot(gsx, gsy) < dz) { gsx = 0; gsy = 0; }
      if (Math.abs(gsx) > Math.abs(stickX) || Math.abs(gsy) > Math.abs(stickY)) {
        stickX = gsx; stickY = gsy; analog = Math.hypot(gsx, gsy) > dz;
      }
      const b = idx => gp.buttons[idx] && (gp.buttons[idx].pressed || (gp.buttons[idx].value || 0) > STICK.button);
      const bv = idx => gp.buttons[idx] && (gp.buttons[idx].value || 0);
      const lay = activePadMap(P), any = list => list.some(b);   // M1-INP-02c: pad bindings over the layout
      if (!padMenuLock) {   // A/B that just pressed a menu button stay ignored until released
        gpAttack = gpAttack || any(lay.attack);
        gpSpecial = gpSpecial || any(lay.special);
        gpJump = gpJump || any(lay.jump);
      }
      gpGrab = gpGrab || any(lay.grab); gpTaunt = gpTaunt || !!b(12);
      gpShield = gpShield || bv(6) > STICK.trigger || bv(7) > STICK.trigger; gpPress = Math.max(gpPress, bv(6) || 0, bv(7) || 0);   // M1-INP-02d: analog trigger depth
      const rsx = gp.axes[2] || 0, rsy = gp.axes[3] || 0;
      let dir = -1;
      if (Math.hypot(rsx, rsy) > STICK.cstick) {
        cstickHeld = { x: rsx, y: rsy };
        // 8-way index (0..7). atan2(y,x): 0=right, increasing CCW; map to 0-7.
        const ang = Math.atan2(-rsy, rsx); // invert y so up is positive
        dir = Math.round(ang / (Math.PI / 4)) & 7;
      }
      if (dir >= 0 && S.prevCstickDir < 0) cstick = { x: rsx, y: rsy };
      S.prevCstickDir = dir;
      break;
    }
  }
  stickX = tapes.step(stickX); stickY = tapes.step(stickY);   // M3-REP-01: both axes in steps of 1/80, as in Melee, so that a replay sees the same numbers
  // Smash flick detection
  const mag = Math.max(Math.abs(stickX), Math.abs(stickY));
  S.lowAge = mag < STICK.tilt ? 0 : (S.lowAge || 0) + 1;
  if (mag >= STICK.smash && S.lowAge <= (analog ? 2 : 1) && !S.flickHeld) {
    S.flickT = 0; S.flickHeld = true;
  } else S.flickT = (S.flickT === undefined ? 99 : S.flickT + 1);
  if (mag < STICK.smash) S.flickHeld = false;
  const smashFlick = S.flickT <= (analog ? 2 : 0);
  // Tap-jump: up jumps. On the analog stick, a gentle tilt up (0.35-0.6) is "up" for attacks without jumping.
  // Touch C-stick zone
  if (first && T.cstickQ && !cstick) { cstick = T.cstickQ; touch.cstickQ = null; }
  // Keyboard C-stick (numpad 8/4/6/2 in 1P)
  const kcx = (any(KM.cRight || []) ? 1 : 0) - (any(KM.cLeft || []) ? 1 : 0), kcy = (any(KM.cDown || []) ? 1 : 0) - (any(KM.cUp || []) ? 1 : 0);
  if ((kcx || kcy) && !S.prevKC && !cstick) cstick = { x: kcx, y: kcy };
  S.prevKC = !!(kcx || kcy);
  if (!cstickHeld && first && T.cstickHold) cstickHeld = T.cstickHold;
  if (!cstickHeld && (kcx || kcy)) { const m = Math.hypot(kcx, kcy); cstickHeld = { x: kcx / m, y: kcy / m }; }
  S.downLow = stickY < STICK.tilt ? 0 : (S.downLow || 0) + 1; S.downTapAge = (S.downTapAge ?? 99) + 1;
  let dropFlick = false;
  if (analog) { dropFlick = stickY >= 0.6875 && S.downLow <= 2 && !S.dropHeld; }
  else if (ky > 0 && !(S.prevKy > 0)) { dropFlick = S.downTapAge <= 15; S.downTapAge = 0; }
  S.dropHeld = stickY >= 0.6875; S.prevKy = ky;
  const tapJump = own.tapJump !== false; const jump = (tapJump && (analog ? stickY < -STICK.smash : ky < 0 && !halfTilt)) || gpJump || !!T.jump || any(KM.jump || []);
  const attackHeld = any(KM.attack) || T.attack || gpAttack;
  const grabHeld = any(KM.grab) || gpGrab || !!T.grab;
  const specialHeld = any(KM.special) || T.special || gpSpecial;
  const tauntHeld = gpTaunt || (first && k('KeyT') && gameMode !== 'training' && !Object.values(KM).some(l => Array.isArray(l) && l.includes('KeyT')));
  p.input = {
    stickX, stickY, analog,
    move: Math.abs(stickX) > STICK.move ? stickX : 0,
    dash: analog ? Math.abs(stickX) > STICK.smash : S.kbDash && !halfTilt,
    up: stickY < -STICK.tilt,
    down: stickY > STICK.tilt,
    dropFlick,
    jump,
    jumpPressed: jump && !S.prevJump,
    kbTapJump: jump && (S.prevJump ? !!S.kbTapJump : !analog && !(gpJump || T.jump || any(KM.jump || []))),   // M1-ATK-03: this held jump began as a keyboard tap-jump (up key, no jump button)
    attackHeld, specialHeld,
    instantA: any(KM.attack) || gpAttack, instantB: any(KM.special) || gpSpecial,   // M0-INPUT-03a: A / B held on a key or a pad button (not the touch buttons; CPUs never set them)
    attackPressed: (attackHeld && !S.prevKeyAttack) || !!T.attackQueued,
    specialPressed: (specialHeld && !S.prevKeySpecial) || !!T.specialQueued,
    smashFlick,
    shield: any(KM.shield) || any(KM.lightShield || []) || T.shield || gpShield,
    shieldPress: any(KM.shield) || T.shield ? 1 : gpShield ? Math.min(1, Math.max(SHIELD_LIGHT_PRESS, gpPress)) : any(KM.lightShield || []) ? SHIELD_LIGHT_PRESS : 1,   // M1-DEF-01a / M1-INP-02d: hard key or touch S = 1; else the pad trigger depth (0.3-1); else the light key = Melee's lightest press
    grabPressed: grabHeld && !S.prevGrab,
    taunt: !S.prevTaunt && tauntHeld,   // M3-ART-06: D-pad up, or T (not in training, where T saves a state; not when T is bound to something)
    cstick, cstickHeld,
  };
  if (own.shieldToggle) {   // M3-A11Y-04a: a press toggles a latch; the latch ends when the shield ends any other way (OoS jump, hit, break, air)
    const raw = p.input.shield;
    if (raw && !S.prevRawShield) S.shieldOn = !S.shieldOn;
    else if (S.shieldOn && S.shieldLatchT > 1 && !p.shielding) S.shieldOn = false;
    S.shieldLatchT = S.shieldOn ? (S.shieldLatchT || 0) + 1 : 0;
    S.prevRawShield = raw; p.input.shield = !!S.shieldOn;
  }
  p.input.shieldPress = tapes.step(p.input.shieldPress); for (const k of ['cstick', 'cstickHeld']) { const c = p.input[k]; p.input[k] = c ? { x: tapes.step(c.x), y: tapes.step(c.y) } : null; }
  const shield = p.input.shield;
  const side = Math.abs(stickX) > STICK.smash ? Math.sign(stickX) : 0;
  const downNow = stickY > STICK.smash;
  p.input.shieldPressed = shield && !S.prevShield;
  p.input.sideEdge = side !== 0 && side !== S.prevSide ? side : 0;   // "flick" left/right
  p.input.downEdge = downNow && !S.prevDown;
  // SDI: a new stick direction (8-way) past 0.6 = one nudge
  const oct = Math.hypot(stickX, stickY) > STICK.smash ? Math.round(Math.atan2(stickY, stickX) / (Math.PI / 4)) & 7 : -1;
  p.input.sdi = oct >= 0 && oct !== S.prevOct ? { x: Math.cos(oct * Math.PI / 4), y: Math.sin(oct * Math.PI / 4) } : null;
  S.prevOct = oct;
  S.prevShield = shield; S.prevSide = side; S.prevDown = downNow; S.prevGrab = grabHeld;
  S.kbTapJump = p.input.kbTapJump;
  S.prevJump = jump; S.prevKeyAttack = attackHeld; S.prevKeySpecial = specialHeld; S.prevTaunt = tauntHeld;
  if (simpleOn(p.id)) simpleHands(p);   // M5-A11Y-01
  if (reel) tapes.add(reel.tapes[p.id] || (reel.tapes[p.id] = tapes.blank()), p.input);
}
// Gamepad button layouts (standard mapping indices). Title button 'm-pad' cycles them; menus always use A = 0, B = 1.
export const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);
export function activePadMap(P = null) { const out = Object.assign({}, P ? PAD_LAYOUTS[(P.own || {}).padLayout] || PAD_LAYOUTS.gc : padLayout()), from = P ? P.bindings : settings.bindings, b = from && from.pad; if (b) for (const a of PAD_BIND_ACTIONS) if (Array.isArray(b[a])) out[a] = b[a]; return out; }   // the layout with settings.bindings.pad applied
export function padLayout() { return PAD_LAYOUTS[settings.padLayout] || PAD_LAYOUTS.gc; }
export function drainTouch(p) { if (p.pending) { touch.attackQueued = 0; touch.specialQueued = 0; } else { touch.attackQueued = Math.max(0, +touch.attackQueued - 1); touch.specialQueued = Math.max(0, +touch.specialQueued - 1); } }
export function padTestText() {   // M3-UI-08a (exact name): per connected pad, the game action of each pressed button, the stick and the C-stick
  const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [], M = activePadMap(), out = [];
  pads.forEach((gp, i) => { if (!gp) return;
    const acts = [], ax = gp.axes || [], f = v => (+(v || 0)).toFixed(2);
    (gp.buttons || []).forEach((b, j) => { const v = b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0; if (j === 6 || j === 7) { if (v > 0.3) acts.push('shield'); return; } if (v < 0.5) return; acts.push(PAD_BIND_ACTIONS.find(a => (M[a] || []).includes(j)) || 'b' + j); });
    out.push('Pad ' + (i + 1) + ': ' + (acts.length ? [...new Set(acts)].join(' ') : '-') + ' | stick ' + f(ax[0]) + ' ' + f(ax[1]) + ' | C ' + f(ax[2]) + ' ' + f(ax[3])); });
  return out.length ? out.join(' / ') : 'No pad';
}
export function keyTestText() {   // M3-UI-08c (exact name): the bound action of every key held now, in the set the KEYS screen edits (Pad set: the 1P keys)
  const km = activeKeymap(bindSet === 'pad' ? '1p' : bindSet), acts = BIND_ACTIONS.filter(a => (km[a] || []).some(k => keys[k]));
  return 'Keys: ' + (acts.length ? acts.join(' ') : '-');
}
