ITEM: M0-INPUT-03e
CHANGELOG:
- M0-INPUT-03e: endAttack clears bRevT so a special cut off does not reverse the next move
- TODO: M0-INPUT-03e: bair keeps facing +1 (section 278)
- Deviation: none
<<<<<<< SEARCH
function endAttack(p) { p.attackFrame = 0; p.attackType = null; p.attackAir = false; p.heavy = false; p.chargeMult = 1; p.smashHold = false; }   // M1-ENG-02c: the attack family's exit (exact name)
=======
function endAttack(p) { p.attackFrame = 0; p.attackType = null; p.attackAir = false; p.heavy = false; p.chargeMult = 1; p.smashHold = false; p.bRevT = 0; }   // M1-ENG-02c: the attack family's exit (exact name)
>>>>>>> REPLACE
