// Stick Melee update loop pieces (M2-ENG-01)
export function simStep() {
  // full simStep logic to be moved
}

export function update() {
  simStep();
}
export function updatePlayer(p, inp, blast) { if (inp.left) p.vx = -4; else if (inp.right) p.vx = 4; }
