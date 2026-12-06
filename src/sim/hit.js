// Stick Melee hit system (M2-ENG-01 partial)
export function meleeKB(pct, dmg, bkb, kbg, weight = 100) {
  // Melee knockback formula (simplified for transition)
  return ((((pct / 10 + pct * dmg / 20) * 200 / (weight + 100) * 1.4) + 18) * kbg / 100) + bkb;
}

export function hitlagFrames(d, electric = false, cc = false) {
  let h = Math.floor(Math.floor(d / 3 + 3));
  if (electric) h = Math.floor(h * 1.5);
  if (cc) h = Math.floor(h * 0.666667);
  return Math.min(20, h);
}

// More hit functions (applyHit, hitTest, etc.) to be moved in later passes.
