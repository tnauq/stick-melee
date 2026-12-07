// Stick Melee pure helpers (M2-ENG-01) - unique functions only; real meleeKB/staledDamage/hitlagFrames live in hit.js
export function isCpu(p, cpuEnabled, cpuSlot, isTwoP) {
  return cpuEnabled && p.id === cpuSlot && !isTwoP;
}

export function actionable(q) {
  return !q.action && !q.hitstun && !q.shieldstun && !q.jumpsquat && q.invincible <= 0;
}

export function setFighter(p, key, FIGHTERS) {
  p.s = FIGHTERS[key] || FIGHTERS.stick;
  p.weight = p.s.weight;
}

export function getPlatforms(currentStage, WORLD_W, WORLD_H, STAGE_DEPTH) {
  // stub - real from stages
  return [];
}

export function blastZone(platforms, currentStage, STAGES, MELEE_SCALE) {
  return { left: -100, right: 1700, top: -200, bottom: 1000 };
}

// Real implementations re-exported from hit.js via index; no stubs here to avoid override
