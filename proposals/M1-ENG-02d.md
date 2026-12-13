PROPOSAL: M1-ENG-02d
Lane: Harper | After: none
Why: the defense family (shielding, shieldStun, powershieldT, shieldAge) can leak: section 242 fuzz shows possible shieldStun > 0 without shielding after certain exits (e.g. leave ground while stunned, or action start). Multiple places set p.shielding = false without clearing related fields.
Change: add endShield(p) that sets p.shielding = false; p.shieldStun = 0; p.powershieldT = 0; p.shieldAge = 0; (and any other defense flags). Call it from every current exit site: startAction (the line that clears shielding), the shield-drop line in controlPlayer, the wasShield && !p.shielding branch, onLand if relevant, and any hit/leave-ground clears. Keep the existing logic, just route the clears through the function.
Data: estimate; no specific Melee numbers beyond the existing invariant style of section 242.
Pitfall: do not clear jumpsquat or movement flags here (those are other families); only defense. Do not change the timing of when the shield ends, only the cleanup.
Done when: a new todo or section 242 extension shows 0 player-updates with shieldStun > 0 && !shielding (and similarly for powershieldT), measured the same way as the movement flags.
Edit sites: startAction in view/index-07.txt, controlPlayer shield block in view/index-06.txt, possibly onLand or simStep. No overlap with current open items (35-38).
<<<<<<< ANCHOR view/index-07.txt
function startAction(p, type, opts = {}) {
  p.action = Object.assign({ type, t: 0, dur: actionData(p, type).dur }, opts);
  p.pending = null; p.shielding = false; p.attackFrame = 0; p.jumpsquat = 0; p.attackType = null; p.heavy = false; p.chargeMult = 1; p.dashT = 0; p.running = false;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
    if (p.onSoft && (sdBand || (inp.downEdge && !inp.analog))) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T21:13:27-06:00 OK (2 anchors unique, M1-ENG-02d is TODO)
