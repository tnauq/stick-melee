// Stick Melee input (large batch M2-ENG-01)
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
