PROPOSAL: M1-ENG-02d
Lane: Benjamin | After: none
Why: Defense family flags (shielding, shieldStun, powershieldT) are cleared in scattered places (startAction sets shielding=false; leave-ground in simStep clears shielding+shieldStun; controlPlayer sets shielding based on input). No single exit. Invariant like no shieldStun>0 without shielding may fail in edge cases (e.g. air leave, action start).
Change: Add function endShield(p) { p.shielding = false; p.shieldStun = 0; p.powershieldT = 0; } (and shieldAge if present). Call it from startAction (replace the inline), from the leave-ground block in simStep, and from any other explicit clears. Decrement timers stay in simStep.
Data: estimate; existing timers powershieldT, shieldStun.
Pitfall: Do not clear on every update; only on exit paths. Keep shieldHP drain separate.
Done when: fuzz section 242 shows 0 updates with shieldStun>0 && !shielding; leave-ground and startAction clear all three; existing shield tests pass.
Edit sites: startAction in view/index-07.txt, leave-ground in view/index-10.txt. No overlap with open items.
<<<<<<< ANCHOR view/index-07.txt
function startAction(p, type, opts = {}) {
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; p.shielding = false; endAttack(p); p.jumpsquat = 0; p.dashT = 0; p.running = false;
}
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
    if (!p.onGround && was.ground) {
      if (p.action && GROUND_ONLY_ACTIONS.has(p.action.type)) p.action = null;   // M1-EDGE-21: sliding off the edge = normal fall (Melee edge cancel)
      p.shielding = false; p.shieldStun = 0; p.jumpsquat = 0;
    }
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T05:15:24-06:00 OK (2 anchors unique, M1-ENG-02d is TODO)
# REVIEWED 2026-12-13T08:55-06:00 -> item 45 (measured: the draft's invariant already held; the gap is a shield drained during shieldstun keeping shieldStun into 'shieldbreak'; endShield clears shielding + shieldStun only, powershieldT is a presentation fade timer; 8 call sites, section 252)
