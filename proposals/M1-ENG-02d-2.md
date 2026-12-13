PROPOSAL: M1-ENG-02d
Lane: Benjamin | After: none
Why: shield ends are scattered (p.shielding = false in startAction, applyHit, controlPlayer etc.). No single exit clears all related fields (shieldStun, powershieldT, shieldAge). Fuzz in section 242 shows leaks possible.
Change: add endShield(p) that sets p.shielding = false; p.shieldStun = 0; p.powershieldT = 0; p.shieldAge = 0; call it from every place that currently ends a shield. List the sites from view chunks.
Data: estimate, following pattern of endAttack in item 42 / M1-ENG-02c.
Pitfall: missing one site leaves a stale flag; do not change shield HP or other systems.
Done when: fuzz invariant holds: no player has shieldStun > 0 when !shielding, measured like section 242.
Edit sites: startAction, applyHit, controlPlayer, actionInput, simStep shield logic. No overlap with current REVIEW items (all done).
<<<<<<< ANCHOR view/index-07.txt
function startAction(p, type, opts = {}) {
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; p.shielding = false; endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
}
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
  if (v.shielding || v.shieldStun > 0) {
    // existing shield handling
  }
>>>>>>> ANCHOR
