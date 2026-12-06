// Stick Melee large helpers batch (M2-ENG-01)
export function isCpu(p, cpuEnabled, cpuSlot, isTwoP) {
  return cpuEnabled && !isTwoP() && p.id === cpuSlot;
}

export function actionable(q) {
  return q.hitstop === 0 && q.hitstun === 0 && q.shieldStun === 0 && !q.action && q.attackFrame === 0 && !q.pending && q.jumpsquat === 0 && !q.ledge && !q.helpless;
}

export function setFighter(p, key, FIGHTERS) {
  p.fighter = key;
  p.s = FIGHTERS[key];
}

export function getPlatforms(currentStage, WORLD_W, WORLD_H, STAGE_DEPTH) {
  const w = WORLD_W;
  const h = WORLD_H;
  if (currentStage === 'fd') {
    const fdW = 900;
    return [{ x: (w - fdW) / 2, y: h * 0.68, w: fdW, h: 18, main: true, soft: false, depth: STAGE_DEPTH }];
  }
  const mainW = 720;
  const mainX = (w - mainW) / 2;
  const mainY = h * 0.68;
  return [
    { x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH },
    { x: mainX + mainW * 0.10, y: mainY - 118, w: mainW * 0.26, h: 12, soft: true },
    { x: mainX + mainW * 0.64, y: mainY - 118, w: mainW * 0.26, h: 12, soft: true },
    { x: mainX + mainW * 0.37, y: mainY - 236, w: mainW * 0.26, h: 12, soft: true }
  ];
}

export function blastZone(platforms, currentStage, STAGES, MELEE_SCALE) {
  const m = platforms[0];
  const cx = m.x + m.w / 2;
  const b = STAGES[currentStage].blast;
  return { left: cx + b[0] * MELEE_SCALE, right: cx + b[1] * MELEE_SCALE, top: m.y - b[2] * MELEE_SCALE, bottom: m.y - b[3] * MELEE_SCALE };
}

export function meleeKB(p, d, bkb, kbg) {
  const percent = (p.hp || 0) + d;
  return ((((percent / 10 + percent * d / 20) * 200 / ((p.s?.weight || 100) + 100) * 1.4) + 18) * kbg / 100) + bkb;
}

export function hitlagFrames(dmg, electric = false, crouchCancel = false) {
  let h = Math.floor(dmg / 3) + 3;
  if (electric) h = Math.floor(h * 1.5);
  if (crouchCancel) h = Math.floor(h * 0.666667);
  return Math.min(20, Math.max(1, h));
}

export function staledDamage(dmg, queue, move) {
  // Simplified stale
  return dmg * 0.95;
}
