PROPOSAL: M1-ENG-02d
Lane: Harper | After: none
Why: shield ends are scattered across controlPlayer (jump, shield drop, leave-ground assignment), simStep (air transition clears shielding/shieldStun), applyHit, shieldBreak. No single exit function. A shieldStun > 0 can remain after shielding ends.
Change: introduce endShield(p) that does p.shielding = false; p.shieldStun = 0; p.powershieldT = 0; p.shieldAge = 0; replace every direct end with a call to it.
Data: estimate (Melee fully clears shield state on any exit; residual stun is not kept).
Pitfall: missing one call site so the fuzz still finds shieldStun without shielding; do not zero shieldHP.
Done when: section 242 fuzz reports 0 updates with shieldStun > 0 && !p.shielding; all existing shield/OoS tests pass.
Edit sites: controlPlayer in view/index-06.txt, simStep in view/index-10.txt, shieldBreak in view/index-07.txt. No shared lines with open items 43/44.
<<<<<<< ANCHOR view/index-06.txt
    if (p.onSoft && (sdBand || (inp.downEdge && !inp.analog))) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
if (!p.onGround && was.ground) {
  p.shielding = false; p.shieldStun = 0; p.jumpsquat = 0;
}
>>>>>>> ANCHOR
