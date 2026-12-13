ITEM: M1-ENG-02c
CHANGELOG:
- Added function endAttack(p) that clears attackFrame, attackType, attackAir, heavy, chargeMult
- Replaced 10 attack-end sites with endAttack(p) or endAttack(victim)
- TODO: M1-ENG-02c: 0 player-updates with attackAir or chargeMult != 1 and no attack/pending
- Deviation: none
<<<<<<< SEARCH
const DASH_ATK_SPEED = 6.5;
=======
function endAttack(p) { p.attackFrame = 0; p.attackType = null; p.attackAir = false; p.heavy = false; p.chargeMult = 1; }   // M1-ENG-02c: the attack family's exit (exact name)
const DASH_ATK_SPEED = 6.5;
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.attackFrame = 0; p.attackType = null;
  startAction(p, 'hold'); startAction(op, 'grabbed', { by: p.id }); op.facing = -p.facing;
=======
  endAttack(p);
  startAction(p, 'hold'); startAction(op, 'grabbed', { by: p.id }); op.facing = -p.facing;
>>>>>>> REPLACE
<<<<<<< SEARCH
victim.attackFrame = 0; victim.attackType = null; victim.heavy = false; victim.chargeMult = 1;
=======
endAttack(victim);
>>>>>>> REPLACE
<<<<<<< SEARCH
inp.shieldPressed)) { p.attackFrame = 0; p.attackType = null; p.heavy = false; } }
=======
inp.shieldPressed)) endAttack(p); }
>>>>>>> REPLACE
<<<<<<< SEARCH
p.attackFrame = 0; p.attackType = null; p.heavy = false; p.jumpsquat = 1;
=======
endAttack(p); p.jumpsquat = 1;
>>>>>>> REPLACE
<<<<<<< SEARCH
p.attackFrame = 0; p.jumpsquat = 0; p.attackType = null; p.heavy = false; p.chargeMult = 1;
=======
endAttack(p); p.jumpsquat = 0;
>>>>>>> REPLACE
<<<<<<< SEARCH
p.helpless = false; p.attackFrame = 0; p.attackType = null; p.jumps = 1 + p.s.airJumps;
=======
p.helpless = false; endAttack(p); p.jumps = 1 + p.s.airJumps;
>>>>>>> REPLACE
<<<<<<< SEARCH
        if (p.attackType === 'uspecial' && !p.onGround) p.helpless = true;
        p.attackFrame = 0; p.attackType = null; p.heavy = false;
=======
        if (p.attackType === 'uspecial' && !p.onGround) p.helpless = true;
        endAttack(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
p.tumble = false; p.helpless = false; p.attackFrame = 0; p.attackType = null;
=======
p.tumble = false; p.helpless = false; endAttack(p);
>>>>>>> REPLACE
<<<<<<< SEARCH
p.hp = 0; p.attackFrame = 0; p.jumps = 1 + p.s.airJumps;
=======
p.hp = 0; endAttack(p); p.jumps = 1 + p.s.airJumps;
>>>>>>> REPLACE
