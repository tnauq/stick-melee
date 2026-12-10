ITEM: M1-ATK-03
CHANGELOG:
- Add kbTapJump field to distinguish keyboard tap-jump from button/analog jumps for JC up-smash
- JC up-smash on up+A or C-stick up during jumpsquat (except pure keyboard tap-jump)
- TODO: M1-ATK-03: JC up-smash (I then W+J or Numpad8) -> usmash, never airborne
- Deviation: none
<<<<<<< SEARCH
    jumpPressed: jump && !S.prevJump,
=======
    jumpPressed: jump && !S.prevJump,
    kbTapJump: jump && (S.prevJump ? !!S.kbTapJump : !analog && !(gpJump || T.jump || any(KM.jump || []))),   // M1-ATK-03: this held jump began as a keyboard tap-jump (up key, no jump button)
>>>>>>> REPLACE

<<<<<<< SEARCH
  S.prevJump = jump; S.prevKeyAttack = attackHeld; S.prevKeySpecial = specialHeld;
=======
  S.kbTapJump = p.input.kbTapJump;
  S.prevJump = jump; S.prevKeyAttack = attackHeld; S.prevKeySpecial = specialHeld;
>>>>>>> REPLACE

<<<<<<< SEARCH
  if (heavy) {                         // smashes
=======
  if (p.pending && p.pending.jcUp) return ['usmash', false];   // M1-ATK-03: up + A during jumpsquat = JC up-smash
  if (heavy) {                         // smashes
>>>>>>> REPLACE

<<<<<<< SEARCH
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed };
=======
    p.pending = { kind: inp.specialPressed && !inp.attackPressed ? 'B' : 'A', t: 0, lock: { up: !!inp.up, down: !!inp.down, move: inp.move || 0 }, dash: p.onGround && Math.abs(p.vx) > DASH_ATK_SPEED, flick: !!inp.smashFlick && inp.attackPressed, jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump };
>>>>>>> REPLACE

<<<<<<< SEARCH
  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.
=======
  if (inp.cstick && p.onGround && p.jumpsquat > 0 && !p.attackFrame && !p.pending && !p.action && -inp.cstick.y > Math.abs(inp.cstick.x)) p.jumpsquat = 0;   // M1-ATK-03: C-stick up in jumpsquat = JC up-smash
  // Melee C-stick (right stick): instant smash on ground, matching aerial in air. Bypasses light/heavy.
>>>>>>> REPLACE
