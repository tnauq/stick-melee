// Stick Melee CPU (M2-ENG-01 deepen - reaction delay, recovery, spacing, punish)
export function cpuThink(c, t, stage = {x: 0, w: 900, y: 400}, cpuLv = () => ({reactFrames: 20, di: true, recoverFail: 0.1, grab: 0.3, aggro: 1, shield: 1})) {
  // Reaction delay buffer
  if (!c.cpuMem) c.cpuMem = { delay: [], frames: 0 };
  const rf = cpuLv().reactFrames || 20;
  c.cpuMem.frames++;
  const delayed = c.cpuMem.delay.length >= rf ? c.cpuMem.delay.shift() : null;
  c.cpuMem.delay.push({
    x: t.x, y: t.y, attackFrame: t.attackFrame || 0, attackType: t.attackType,
    onGround: t.onGround, vy: t.vy, shielding: t.shielding
  });
  const view = delayed || t;

  // DI during hitstun
  if (cpuLv().di && c.hitstun > 0) {
    const away = (view && view.x != null) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
    if (!c.input) c.input = {};
    c.input.stickX = away;
    c.input.stickY = -0.7;
  }

  if (c.onGround) c.giveUp = false;
  const offstage = !c.onGround && !c.ledge && (c.x < stage.x + 10 || c.x > stage.x + stage.w - 10);
  if (offstage && c.stocks > 0 && !(c.hitstop > 0) && !(c.hitstun > 0)) {
    // Recovery sequence
    const toStage = c.x < stage.x + stage.w / 2 ? 1 : -1;
    if (!c.input) c.input = {};
    c.input.stickX = toStage;
    const airMax = c.s?.airMax || 3;
    const airAccel = c.s?.airAccel || 0.2;
    if (toStage > 0 && c.vx < airMax) c.vx = Math.min(airMax, c.vx + airAccel);
    if (toStage < 0 && c.vx > -airMax) c.vx = Math.max(-airMax, c.vx - airAccel);
    if (!c.helpless && !(c.attackFrame > 0)) {
      if (c.vy > 0 && (c.jumps || 0) > 0 && c.y > stage.y - 140) {
        c.vy = c.s?.dj || -8;
        c.jumps--;
        c.fastFalling = false;
      } else if (c.vy > 1 && (c.jumps || 0) === 0 && c.y > stage.y - 60 && !c.giveUp) {
        if (Math.random() < (cpuLv().recoverFail || 0.1)) c.giveUp = true;
        else {
          c.facing = toStage;
          c.attackType = 'uspecial';
          c.attackFrame = 1;
          c.heavy = c.y > stage.y + 60;
        }
      }
    }
  } else if (!c.ledge && c.stocks > 0 && t.stocks > 0 && !(c.hitstop > 0) && !(c.hitstun > 0) && !(c.attackFrame > 0) && !c.helpless) {
    // Spacing and combat decisions
    const dist = (t.x || 0) - c.x;
    const ad = Math.abs(dist);
    const dir = Math.sign(dist) || 1;
    if (c.onGround) c.facing = dir;
    const dash = c.s?.dash || 4;
    const walk = c.s?.walk || 2;
    const deepOff = view && !view.onGround && (view.x < stage.x - 5 || view.x > stage.x + stage.w + 5);
    const offstageThreat = view && !view.onGround && (view.x < stage.x + 25 || view.x > stage.x + stage.w - 25);
    if (ad > 190 || offstageThreat || deepOff) {
      c.vx = dir * dash * 0.95 * (offstageThreat || deepOff ? 1.05 : 1);
    } else if (ad > 70) {
      c.vx = dir * walk * 1.1;
    } else if (ad < 55) {
      c.vx = -dir * walk * 0.85;
    } else {
      c.vx *= 0.65;
    }
    // Grab on shield
    if (c.onGround && ad < 75 && (t.shielding || (view && view.shielding)) && Math.random() < (cpuLv().grab || 0.3) * 1.7) {
      c.facing = dir;
      c.action = { type: 'grab', t: 0 };
    } else if (!c.action && ad < 90 && Math.random() < 0.058 * (cpuLv().aggro || 1)) {
      const high = view && !view.onGround && (view.vy < -0.4 || view.y < c.y - 30);
      c.attackType = c.onGround ? (Math.random() < 0.55 ? 'ftilt' : 'jab') : (high ? 'uair' : 'nair');
      c.attackFrame = 1;
    }
    // Shield threat
    if (ad < 110 && Math.random() < 0.018 * (cpuLv().shield || 1) && c.onGround && !(c.attackFrame > 0)) {
      c.shielding = true;
    } else if (Math.random() < 0.3) {
      c.shielding = false;
    }
  }
}

export function cpuLevelNum() { return 5; }
