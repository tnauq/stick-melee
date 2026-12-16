ITEM: M0-INPUT-03a
CHANGELOG:
- keyboard / pad ground A starts on the press update; held A charges a smash that has started (instantA/instantB, smashHold)
- TODO: M0-INPUT-03a: J = jab on update 1, held 12 never charges; direction 2 updates first = ftilt / dtilt on update 1; right + J on the same update = fsmash on update 1, tapped chargeMult 1; held 30: pending.charging fsmash from update 3-5, released fsmash with 1.1 < chargeMult <= 1.367 and attackFrame <= 5; up + J held = usmash charged; pad button 0 = jab on the press poll, stick to full + button 0 = fsmash
- Deviation: none
<<<<<<< SEARCH
    attackHeld, specialHeld,
=======
    attackHeld, specialHeld,
    instantA: any(KM.attack) || gpAttack, instantB: any(KM.special) || gpSpecial,   // M0-INPUT-03a: A / B held on a key or a pad button (not the touch buttons; CPUs never set them)
>>>>>>> REPLACE
<<<<<<< SEARCH
jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump };
=======
jcUp: p.onGround && p.jumpsquat > 0 && !!inp.up && !!inp.attackPressed && !inp.kbTapJump, instant: inp.specialPressed && !inp.attackPressed ? !!inp.instantB : !!inp.instantA };   // M0-INPUT-03a: instant = pressed on a key / pad
>>>>>>> REPLACE
<<<<<<< SEARCH
    const held = P.kind === 'A' ? inp.attackHeld : inp.specialHeld;
=======
    if (P.instant && !P.charging && P.kind === 'A' && p.onGround) {   // M0-INPUT-03a: keyboard / pad ground A starts on the press update (Melee)
      const [type, heavy] = atkRoute(p, inp, P.kind, false);
      p.pending = null; startAttack(p, type, heavy);
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)
      return;
    }
    const held = P.kind === 'A' ? inp.attackHeld : inp.specialHeld;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.attackType === 'rapidjab' && inp.attackHeld && p.onGround) {
=======
    if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)
      if ((!inp.attackHeld && !settings.chargeToggle) || !p.onGround) p.smashHold = false;
      else if (p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType; endAttack(p); p.pending = { kind: 'A', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0 }; }
    }
    if (p.attackType === 'rapidjab' && inp.attackHeld && p.onGround) {
>>>>>>> REPLACE
<<<<<<< SEARCH
p.heavy = false; p.chargeMult = 1; }   // M1-ENG-02c
=======
p.heavy = false; p.chargeMult = 1; p.smashHold = false; }   // M1-ENG-02c
>>>>>>> REPLACE
