// Stick Melee state helpers (M2-ENG-01 continuing)
export function isCpu(p) { return false; }
export function actionable(q) { return true; }
export function deriveState(p) { return 'idle'; }
export function isCrouched(p) { return p.crouching; }
export function isLowProfile(p) { return false; }
