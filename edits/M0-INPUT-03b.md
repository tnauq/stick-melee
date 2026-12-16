ITEM: M0-INPUT-03b
CHANGELOG:
- instant A and B start on the press update (never heavy); B-reverse window on press-started specials
- TODO: M0-INPUT-03b: nair/fair/dair on update 1 not heavy; nspecial/sspecial on update 1 not heavy; up+K uspecial not heavy; K then left turns nspecial
- Deviation: none
<<<<<<< SEARCH
    if (P.instant && !P.charging && P.kind === 'A' && p.onGround) {   // M0-INPUT-03a: keyboard / pad ground A starts on the press update (Melee)
=======
    if (P.instant && !P.charging) {   // M0-INPUT-03a/b: keyboard / pad A and B start on the press update (Melee); never heavy
>>>>>>> REPLACE
<<<<<<< SEARCH
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)
=======
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;   // A still held at the chargeFrame charges it (block 4)
      if (P.kind === 'B' && p.attackType === type) p.bRevT = 2;   // M0-INPUT-03b: the B-reverse window = the 2 updates after the press (M1-ATK-12)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)
=======
    if (p.bRevT > 0) {   // M0-INPUT-03b: B-reverse of a special that started on the press: back past 0.35 in the next 2 updates turns it (turn only, as M1-ATK-12)
      p.bRevT--;
      if (p.attackFrame > 0 && inp.stickX && Math.sign(inp.stickX) === -p.facing && Math.abs(inp.stickX) > 0.35) { p.facing = -p.facing; p.bRevT = 0; }
    }
    if (p.smashHold && p.attackFrame > 0) {   // M0-INPUT-03a: Melee smash charge: A held when the smash reaches its chargeFrame freezes it there (M1-ATK-07)
>>>>>>> REPLACE
