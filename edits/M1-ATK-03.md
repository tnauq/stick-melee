ITEM: M1-ATK-03
CHANGELOG:
- chooseAttack: JC up-smash via pending.jcUp returns ['usmash', false] before the heavy/smashes check
- controlPlayer: set pending.jcUp when grounded jumpsquat > 0 and up + attackPressed
- controlPlayer: C-stick up during jumpsquat sets jumpsquat = 0 so the C-stick block starts usmash
- TODO: M1-ATK-03: I then W+J or I then Numpad8 on next update -> attackType usmash, player never airborne (run and standing, Stick/Brick/Zip)
- Deviation: none
<<<<<<< SEARCH
  if (heavy) {                         // smashes
=======
  if (p.pending && p.pending.jcUp) return ['usmash', false];   // M1-ATK-03: up + A during jumpsquat = JC up-smash
  if (heavy) {                         // smashes
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.
=======
  if (inp.cstick && p.onGround && p.jumpsquat > 0 && !p.attackFrame && !p.pending && !p.action && -inp.cstick.y > Math.abs(inp.cstick.x)) p.jumpsquat = 0;   // M1-ATK-03: C-stick up in jumpsquat = JC up-smash
  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.
>>>>>>> REPLACE
<<<<<<< SEARCH
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };
=======
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed, jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed };
>>>>>>> REPLACE
