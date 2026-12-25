// From buttons to moves: what the stick and the buttons of this update make a fighter do.
import { Math } from './exact.js';
import { PIVOT_FRAMES, TURN_FRAMES } from '../data/actions.js';
import { CHARGE_BONUS, CHARGE_HOLD, CHARGE_MAX, DJ_CANCEL, HEAVY_HOLD, LCANCEL_WINDOW, MOONWALK_ACCEL, MOONWALK_CAP, MOONWALK_MAX, SDI_DIST, STANDUP_FRAMES, TECH_WINDOW } from '../data/const.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { ITEM_CATCH_R, ITEM_PICK_R } from '../data/items.js';
import { SHIELD_DROP_Y } from '../data/thresholds.js';
import { haveMove, kitMove } from './kit.js';
import { hasSpecial } from './rules.js';
import { actionable, emit, gameMode, isCpu, items, platforms, projectiles, projectilesTo, rules, settings } from './world.js';
import { atkData } from './body.js';
import { dizzy, hitlagNudge } from './blows.js';
import { heldItem, holdsTool, spawnItem, throwItem, useItem } from './things.js';
import { actionData, actionInput, airJump, atkRoute, chargeStoreStart, copyOf, endAttack, endShield, featherJump, gadgetApi, jabEnd, letCopyGo, runs, startAction, startAttack, wallJump } from './moves.js';

export function controlPlayer(p, inp) {
  dizzy(p, inp);   // M2-FTR-SHROOM
  if (rules.special && gameMode === 'versus' && hasSpecial(rules, 'button')) Object.assign(inp, { specialPressed: false, specialHeld: false, shield: false, shieldPressed: false, grabPressed: false, cstick: null });   // M3-MODE-07: only the stick, the jump and A
  if (p.action && p.action.type === 'respawn' && (Math.abs(inp.stickX) > 0.3 || Math.abs(inp.stickY) > 0.3 || inp.jumpPressed || inp.attackPressed || inp.specialPressed || inp.shieldPressed || inp.grabPressed || inp.cstick)) p.action = null;   // M1-HIT-08: any input leaves the platform and then acts below
  // Windows that must register even while stunned: tech (shield before landing in tumble) and L-cancel.
  if (inp.shieldPressed) { p.techT = TECH_WINDOW; p.lcancelT = LCANCEL_WINDOW; }
  if (p.sp && p.attackFrame > 0) { if (inp.specialPressed) p.sp.b = 8; else if (p.sp.b > 0 && !p.hitstop) p.sp.b--; }   // M2-FTR-BLADE: a B pressed during a special is remembered for 8 updates (and through hitlag) for behaviours that chain
  if (inp.cstick && p.onGround && p.jumpsquat > 0 && !p.attackFrame && !p.pending && !p.action && -inp.cstick.y > Math.abs(inp.cstick.x)) p.jumpsquat = 0;   // M1-ATK-03: C-stick up in jumpsquat = JC up-smash
  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.
  if (inp.cstick && !p.attackFrame && !p.pending && !p.action && !p.hitstun && !p.helpless && p.jumpsquat === 0) {
    const cs = inp.cstick;
    const ax = Math.abs(cs.x), ay = Math.abs(cs.y);
    // Melee: C-stick out of shield = roll (side) / spot dodge (down); up does nothing.
    if (p.shielding && p.onGround) {
      if (ax >= ay) startAction(p, 'roll', { dir: Math.sign(cs.x) });
      else if (cs.y > 0) startAction(p, 'spotdodge');
      return;
    }
    let type = 'fsmash';
    if (ay > ax) type = cs.y < 0 ? 'usmash' : 'dsmash';
    if (!p.onGround) {
      if (ay > ax) type = cs.y < 0 ? 'uair' : 'dair';
      else type = Math.sign(cs.x) === p.facing ? 'fair' : 'bair';
    } else if (type === 'fsmash' && cs.x) p.facing = Math.sign(cs.x);
    startAttack(p, type, false);
    p.pending = null;
    return;
  }
  if (inp.taunt && p.onGround && actionable(p) && !p.pending && !p.shielding && p.jumpsquat === 0 && actionData(p, 'taunt').dur) { startAction(p, 'taunt'); if (copyOf(p)) letCopyGo(p); p.running = false; p.dashT = 0; emit('sfx', 'twinkle'); return; }   // M3-ART-06: one taunt per fighter, cancelled by nothing
  if (p.djCancel) { p.djCancel.t--; if (p.djCancel.t <= 0) p.djCancel = null; }
  // SDI: while frozen in hitstop after being hit, each stick flick nudges you 6 Melee units.
  if (p.hitstop > 0 && p.hitstun > 0 && inp.sdi && !p.action) {
    hitlagNudge(p, inp.sdi.x * SDI_DIST, (p.onGround && inp.sdi.y > 0) ? 0 : inp.sdi.y * SDI_DIST);
    p.sdiCount = (p.sdiCount || 0) + 1;
  }
  if (!p.crouching) p.crouchT = 0;   // M1-MOV-05a: p.crouching still holds last update's value here
  p.standT = Math.max(0, (p.standT || 0) - 1);
  p.crouching = false;
  p.teeter = false;
  if (p.action) { actionInput(p, inp); return; }
  if (p.meteorT === 0 && p.hitstun > 0 && p.hitstop === 0 && !p.onGround &&
      ((inp.jumpPressed && p.jumps > 0) || (inp.specialPressed && inp.up))) {
    p.hitstun = 0; p.tumble = false; p.kbVx = 0; p.kbVy = 0; p.meteorT = -1;
  }
  if (p.hitstun > 0 || p.hitstop > 0 || p.shieldStun > 0 || p.ledge) { p.pending = null; return; }
      if ((p.attackType === 'jab' || (p.attackType === 'jab2' && jabEnd(p))) && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a/b: jab 1 -> jab 2 -> JAB_END (window: estimate, GDD deviations)
        const J = atkData(p);
        if ((inp.attackPressed || (inp.attackHeld && p.attackType === 'jab2' && jabEnd(p) === 'rapidjab')) && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // M1-ATK-02c: A held through jab 2 = rapid jab
        if (p.jabNext && p.attackFrame > J.startup + J.active) { const next = p.attackType === 'jab' ? 'jab2' : jabEnd(p); p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, next); }   // out on the previous jab's first recovery frame
      }
    if (p.bRevT > 0) {   // M0-INPUT-03b: B-reverse of a special that started on the press: back past 0.35 in the next 2 updates turns it (turn only, as M1-ATK-12)
      p.bRevT--;
      if (p.attackFrame > 0 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) { p.facing = -p.facing; p.bRevT = 0; }
    }
    if (p.chargeStore && p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType, max = atkData(p).charge.max; endAttack(p); p.pending = { kind: 'B', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0, store: max }; }   // M2-MECH-04a: the charge holds at chargeFrame (B need not be held)
    if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)
      if ((!inp.attackHeld && !settings.chargeToggle) || !p.onGround) p.smashHold = false;
      else if (p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType, variant = p.variant; endAttack(p); p.pending = { kind: 'A', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0 }; if (variant) p.pending.variant = variant; }
    }
    if (p.attackType === 'rapidjab' && inp.attackHeld && p.onGround) { const R = atkData(p); if (p.attackFrame > R.startup + R.active) { p.attackFrame = R.startup + R.active + 1 - R.cycle; p.hitLog = {}; } }   // M1-ATK-02c: loop while A is held; each loop may hit again
    if (p.attackFrame > 0 && p.attackType) { const ia = atkData(p).iasa; if (ia && p.attackFrame >= ia && (inp.jumpPressed || inp.attackPressed || inp.specialPressed || inp.shieldPressed)) endAttack(p); }
  const attacking = p.attackFrame > 0;
  const mx = inp.move;

  if (p.pending && p.pending.store && (inp.shield || inp.jumpPressed || !p.onGround)) { p.storedCharge = Math.min(p.pending.c, p.pending.store); p.pending = null; }   // M2-MECH-04a: shield / jump / leaving the ground store the charge; the shield, roll, spot dodge or jump below then starts this update
  // Helpless (after up-B or air dodge): drift only until you land or grab the ledge.
  if (p.helpless) {
    if (mx > 0 && p.vx < p.s.airMax) p.vx = Math.min(p.s.airMax, p.vx + p.s.airAccel);
    if (mx < 0 && p.vx > -p.s.airMax) p.vx = Math.max(-p.s.airMax, p.vx - p.s.airAccel);
    if (inp.downEdge && p.vy >= 0 && !p.tumble) p.fastFalling = true;
    return;
  }

  // Out of shield (Melee): flick sideways = roll, flick down = spot dodge, A = grab.
  if (p.shielding && p.onGround && !attacking) {
    if (inp.attackPressed) { startAction(p, 'grab'); return; }
    if (inp.sideEdge) { startAction(p, 'roll', { dir: inp.sideEdge }); return; }
    // M1-MOV-07b: shield drop = analog stick inside the SHIELD_DROP_Y band (slow press / notch) or a keyboard down press; a flick past the band = spot dodge
    const sdBand = inp.analog && inp.stickY >= SHIELD_DROP_Y[0] && inp.stickY < SHIELD_DROP_Y[1];
    if (p.onSoft && (sdBand || (inp.downEdge && !inp.analog))) { endShield(p); p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
    if (inp.downEdge) { startAction(p, 'spotdodge'); return; }
  }
  // Dedicated grab (Z). In the air Z is a light neutral-air.
  let jcGrab = false; if (inp.grabPressed && p.onGround && p.jumpsquat > 0 && !attacking && !p.pending) { p.jumpsquat = 0; jcGrab = true; }
  if (inp.grabPressed && !attacking && !p.pending && p.jumpsquat === 0 && holdsTool(p)) { throwItem(p, inp); return; }   // M2-ITM-04: a tool in hand is used with A and thrown with the grab button
  if (inp.grabPressed && !attacking && !p.pending && p.jumpsquat === 0) {
    if (p.onGround) { startAction(p, !jcGrab && Math.abs(p.vx) >= p.s.dash * 0.7 ? 'dashgrab' : 'grab'); return; }
    startAttack(p, kitMove(p.s, 'zair') ? 'zair' : 'nair'); return;   // M2-FTR-HOOK: a kit with a move of its own on this button
  }
  // Air dodge: shield in the air. Directional dodges keep momentum (wavedash into the ground).
  if (inp.shieldPressed && !p.onGround && !attacking && !p.pending) {
    const m = Math.hypot(inp.stickX, inp.stickY);
    const ux = m > 0.3 ? inp.stickX / m : 0, uy = m > 0.3 ? inp.stickY / m : 0;
    startAction(p, 'airdodge', { vx: ux * 9.5, vy: uy * 9.5, mag: m > 0.3 ? 1 : 0 });
    p.fastFalling = false;
    return;
  }

  // Slide: press down while running at full speed on the ground.
  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7 && !(inp.analog && p.dashT > 0 && !p.running)) {   // M1-MOV-09: an analog down during an initial dash is a moonwalk, not a slide
    const dir = Math.sign(p.vx);
    startAction(p, 'slide', { slide: true });
    p.vx = dir * p.s.dash * 1.1; p.facing = dir;
    return;
  }

  if (inp.attackPressed && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const it = items.find(o => o.holder < 0 && !o.live && o.state === 'ground' && Math.abs(o.x - p.x) < ITEM_PICK_R && Math.abs(o.y - (p.y + 40)) < 30); if (it) { if (useItem(p, it)) return; it.holder = p.id; it.state = 'held'; it.timer = 0; it.vx = 0; it.vy = 0; return; } }   // M2-ITM-00b: A beside a ground item picks it up instead of attacking
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && heldItem(p) && !holdsTool(p)) { const it = heldItem(p), K = ITEM_KINDS[it.type] || {}; if (K.hat && Math.abs(inp.stickX || 0) < 0.3 && Math.abs(inp.stickY || 0) < 0.3) { gadgetApi.drop(it); p.cone = K.hat; emit('sfx', 'land'); return; } throwItem(p, inp); return; }   // M2-ITM-00c: A while holding an item throws it (ground or air)
  if (inp.attackPressed && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && !heldItem(p)) { const q = projectiles.find(o => o.item && o.owner !== p.id && Math.hypot(o.x - p.x, o.y - (p.y - 10)) < ITEM_CATCH_R); if (q) { projectilesTo(projectiles.filter(o => o !== q)); const it = spawnItem(q.item, p.x, p.y); if (it) { it.holder = p.id; it.state = 'held'; } return; } }   // M2-ITM-00d: A catches another player's thrown item
  // Attack / special press: start deciding light vs heavy. Cancels jumpsquat (up-tilt/up-smash/up-B
  // out of tap-jump) and refunds an air jump done in the last DJ_CANCEL frames (tap-jump up-air).
  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0 && (p.jumpsquat === 0 || inp.up)) {
    if (inp.specialPressed && !inp.attackPressed && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) p.facing = -p.facing;   // basic B-reverse
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && runs(p), flick: !!inp.smashFlick && inp.attackPressed, jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump, instant: inp.specialPressed && !inp.attackPressed ? !!inp.instantB || (haveMove(p, inp.up ? 'uspecial' : inp.down ? 'dspecial' : inp.move ? 'sspecial' : 'nspecial') || {}).heavy === false : !!inp.instantA };   // M0-INPUT-03a: instant = pressed on a key / pad
    if (p.jumpsquat > 0) p.jumpsquat = 0;
    if (p.djCancel) { p.jumps++; p.vy = p.djCancel.vy; p.djCancel = null; }
  }

  // Shield: grounded only, never while attacking, deciding an attack, or in jumpsquat
  const wasShield = p.shielding;
  p.shielding = !!inp.shield && p.onGround && !attacking && !p.pending && p.jumpsquat === 0 && p.shieldHP > 0;
  if (wasShield && !p.shielding && !inp.shield && p.onGround && !attacking && !p.pending && !inp.jumpPressed) { startAction(p, 'shieldrelease'); return; }
  // Horizontal movement
  if (!p.onGround) { p.dashT = 0; p.running = false; p.turnT = 0; p.jumpsquat = 0; }
  if (p.onGround) {
    const free = !attacking && !p.pending && !p.shielding && p.jumpsquat === 0;
    const dir = Math.sign(mx);
    const mw = free && inp.analog && inp.down && p.dashT > 0 && !p.running;   // M1-MOV-09: moonwalk zone (analog stick in the lower half during an initial dash)
    if (!mw) p.moonT = 0;
    if (mw) {
      p.turnT = 0; p.pivotReady = false;
      if (++p.moonT >= MOONWALK_MAX) p.dashT = 0;   // the moonwalk ends with the dash
      const back = Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25;
      if (back) p.vx = Math.max(-p.s.dash * MOONWALK_CAP, Math.min(p.s.dash * MOONWALK_CAP, p.vx - p.facing * MOONWALK_ACCEL));
      else p.vx *= 0.5;
    } else if (free && mx && p.running && dir !== p.facing) {
      p.running = false; p.dashT = 0; startAction(p, 'runturn', { dir });
    } else if (free && !mx && p.running && p.onGround && !(inp.jump || inp.jumpPressed)) {
      // Run brake on stick release (not if jumping)
      p.running = false; p.dashT = 0; startAction(p, 'runbrake');
    } else if (free && mx && inp.dash) {
      p.turnT = 0;
      if (p.dashT > 0 && dir === p.facing) {
        if (++p.dashT > p.s.initialDash) { p.running = true; p.dashT = 0; }
      } else if (!p.running || dir !== p.facing) { p.pivotReady = p.dashT > 0 && dir !== p.facing; p.dashT = 1; }   // M1-MOV-04: true = this dash reverses a dash
      // M1-MOV-04 pivot: on frame 1 of a reversed dash the old dash speed is kept (the new speed starts on frame 2); neutral on the next update = pivot
      if (p.pivotReady && p.dashT === 1) { p.vx = -dir * p.s.dash; p.facing = dir; }
      else { p.pivotReady = false; p.vx = dir * p.s.dash; p.facing = dir; }

    } else if (free && mx && !(inp.down && !p.s.crawl)) {   // M2-MECH-01a: down + a side crouches in place (Melee); only a fighter with FIGHTERS crawl > 0 crawls
      if (dir !== p.facing && !p.turnT && Math.abs(p.vx) < 1) p.turnT = 1;   // tilt turn from a standstill
      p.facing = dir; p.dashT = 0; p.running = false;
      if (!p.turnT) {
        const tilt = Math.min(1, Math.abs(inp.stickX || inp.move || 1));
        let spd = p.s.walk * (tilt < 0.4 ? 1 / 3 : tilt < 0.75 ? 2 / 3 : 1);   // M1-MOV-03a: slow / middle / fast walk (cut-offs are an estimate)
        if (inp.down) spd = p.s.crawl;   // M2-MECH-01a: crawl speed in units per update (FIGHTERS crawl)
        p.vx = dir * spd; p.walkTilt = tilt;
      }   // M1-MOV-03 full walk by tilt
      if (!inp.dash && Math.abs(inp.stickX || inp.move) < 0.8) {
        const plat = platforms.find(q => Math.abs(p.y + 40 - q.y) < 2 && p.x >= q.x - 4 && p.x <= q.x + q.w + 4);
        if (plat) {
          const edge = p.vx > 0 ? plat.x + plat.w - 2 : plat.x + 2;
          if ((p.vx > 0 && p.x + p.vx > edge) || (p.vx < 0 && p.x + p.vx < edge)) {
            p.vx = edge - p.x;
            p.teeter = true;
          }
        }
      }
    } else {
      if (p.pivotReady && p.dashT === 1 && free && !mx) p.pivotT = PIVOT_FRAMES;   // M1-MOV-04: neutral right after a dash reversal = pivot (stands facing the new way; the old momentum slides)
      p.pivotReady = false; p.dashT = 0; p.running = false;
    }
    if (p.turnT && ++p.turnT > TURN_FRAMES) p.turnT = 0;
  } else if (mx) {
    // Air drift: accelerate toward airMax, never turn around in the air
    if (mx > 0 && p.vx < p.s.airMax) p.vx = Math.min(p.s.airMax, p.vx + p.s.airAccel);
    if (mx < 0 && p.vx > -p.s.airMax) p.vx = Math.max(-p.s.airMax, p.vx - p.s.airAccel);
  }

  // Jump = up (tap-jump), edge-triggered. Shield-jump allowed. No jumping while deciding an attack.
  if (inp.jumpPressed && p.onGround && attacking && p.attackType) {
    const jc = atkData(p).jumpCancel;
    if (jc && p.attackFrame >= jc[0] && p.attackFrame <= jc[1]) {
      endAttack(p); p.jumpsquat = 1; endShield(p);
    }
  } else if (inp.jumpPressed && !p.onGround && attacking && p.attackType && p.jumps > 0) {   // M2-FTR-VOLT: a move with `jumpCancel` can be left with an air jump too
    const jc = atkData(p).jumpCancel;
    if (jc && p.attackFrame >= jc[0] && p.attackFrame <= jc[1]) { endAttack(p); airJump(p); }
  }
  if (inp.jumpPressed && p.onGround && p.jumpsquat === 0 && !attacking && !p.pending) {
    p.jumpsquat = 1;
    endShield(p);
  }
  if (p.jumpsquat > 0) {
    if (p.jumpsquat <= p.s.jumpsquat) p.squatHeld = !!inp.jump;
    p.jumpsquat++;
    if (p.jumpsquat >= p.s.jumpsquat + 2) {
      const full = p.squatHeld;
      emit('sfx', 'jump', p.fighter);
      p.vy = full ? p.s.full : p.s.short;
      p.onGround = false;
      p.jumps = p.s.airJumps;
      p.jumpsquat = 0;
      p.fastFalling = false;
    }
  } else if (inp.jumpPressed && !p.onGround && p.s.wallJump && p.wallT > 0 && !p.wallJumped && !p.helpless && p.hitstun <= 0 && !attacking && !p.pending) {
    wallJump(p);
  } else if (inp.jumpPressed && !p.onGround && (p.jumps > 0 || featherJump(p)) && !attacking && !p.pending) {
    p.djCancel = { t: DJ_CANCEL, vy: p.vy }; airJump(p);
  }

  // Crouch (for crouch cancel): grounded, holding down, not moving or attacking
  p.crouching = p.onGround && inp.down && !attacking && !p.pending && !p.shielding && Math.abs(p.vx) < Math.max(1.5, (p.s.crawl || 0) + 0.1);   // M2-FTR-SLICK: a crawl faster than 1.5 is still a crawl
  if (p.crouchT > 0 && !p.crouching) p.standT = STANDUP_FRAMES;   // M1-MOV-05a: released this update
  p.crouchT = p.crouching ? (p.crouchT || 0) + 1 : 0;

  // Fast-fall: hold down while falling
  if (inp.downEdge && !p.onGround && p.vy >= 0 && !p.tumble && !p.fastFalling) p.fastFalling = true;

  // Light vs heavy. Released before HEAVY_HOLD = light. Held to HEAVY_HOLD = heavy:
  //  - on the ground the heavy CHARGES while you keep holding (release to fire, full charge twinkles,
  //    auto-fires CHARGE_HOLD frames after full), Melee smash-charge style;
  //  - in the air it fires immediately (with the twinkle).
  if (p.pending) {
    const P = p.pending;
    P.t++;
    // M1-ATK-12 B-reverse: P.t is 1 on the press frame, so 2-3 = the 2 frames after it. Turn only (vx unchanged).
    if (P.kind === 'B' && !P.rev && P.t >= 2 && P.t <= 3 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) { p.facing = -p.facing; P.rev = true; }
    if (P.instant && !P.charging) {   // M0-INPUT-03a/b: keyboard / pad A and B start on the press update (Melee); never heavy
      const [type, heavy] = atkRoute(p, inp, P.kind, false);
      p.pending = null; startAttack(p, type, heavy);
      chargeStoreStart(p, type);   // M2-MECH-04a
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)
      if (P.kind === 'B' && p.attackType === type) p.bRevT = 2;   // M0-INPUT-03b: the B-reverse window = the 2 updates after the press (M1-ATK-12)
      return;
    }
    const held = P.kind === 'A' ? inp.attackHeld : inp.specialHeld;
    if (!P.charging) {
      if (!held) {
        const [type, heavy] = atkRoute(p, inp, P.kind, false);
        p.pending = null; startAttack(p, type, heavy); chargeStoreStart(p, type);   // M2-MECH-04a: a touch tap too
      } else if (P.t >= HEAVY_HOLD) {
        const [type, heavy] = atkRoute(p, inp, P.kind, true);
        if (!p.onGround) { p.pending = null; startAttack(p, type, heavy); p.twinkle = 22; emit('sfx', 'twinkle'); }
        else { P.charging = true; P.type = type; P.heavy = heavy; P.c = 0; }
      }
    } else {
      P.c++;
      if (P.c === CHARGE_MAX) { p.twinkle = 30; emit('sfx', 'twinkle'); }
      if (P.store && P.c >= P.store) { p.storedCharge = P.store; p.pending = null; return; }   // M2-MECH-04a: a full charge stores itself and frees the player
      const release = P.store ? inp.specialPressed : settings.chargeToggle && !isCpu(p) ? (P.kind === 'A' ? inp.attackPressed : inp.specialPressed) : !held;   // M3-A11Y-04c: with the toggle, letting go keeps charging; the next press fires
      if (release || P.c >= CHARGE_MAX + CHARGE_HOLD || !p.onGround) {
        const mult = 1 + CHARGE_BONUS * Math.min(P.c, P.store || CHARGE_MAX) / (P.store || CHARGE_MAX);   // M2-MECH-04a: a storing charge uses its own max
        p.pending = null;
        startAttack(p, P.type, P.heavy, mult); if (P.variant && p.attackType === P.type) p.variant = P.variant;   // the angle picked at the press
      if (p.attackType === P.type && p.attackFrame === 1 && atkData(p).chargeFrame) p.attackFrame = atkData(p).chargeFrame;   // M1-ATK-07: the HEAVY_HOLD wait was the startup before the charge frame
      }
    }
  }
}
