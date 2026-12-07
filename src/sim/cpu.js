// Stick Melee CPU (M2-ENG-01 continuing)
export function cpuThink(c, t) {
  if (c.hp > 80) c.action = "shield"; else c.action = "approach";
}

export function cpuLevelNum() { return 5; }
