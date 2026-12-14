PROPOSAL: M1-EDGE-21
Lane: Lucas | After: none
Why: Owner decision 32d: sliding off the edge ends a grounded-only action (knockdown, getup, getup attack, jab reset, tech, techroll, roll, spot dodge, landing lag, shield release) and the player falls normally, able to act (Melee edge cancel).
Change: In simStep, when a player leaves the ground (was onGround, now not, and not a jump), clear grounded-only actions and allow immediate act. Reuse the existing airborne clear style from M1-ENG-02b.
Data: Melee edge cancel (estimate from owner decision 32d + community knowledge). Actions: knockdown, getup, getupatk, jab, tech, techroll, roll, spotdodge, land, shieldrelease.
Pitfall: Clearing hitstun, ledge, or aerial actions. Not distinguishing jump from slide-off.
Done when: Roll/spotdodge/landing lag sliding off edge becomes airborne and actionable on next update. Flat-ground full-duration tests still pass. Fuzz clean.
Edit sites: simStep leave-ground path (view/index-10.txt).
<<<<<<< ANCHOR view/index-10.txt
  for (const q of players) { if (!q.onGround) { q.dashT = 0; q.running = false; q.turnT = 0; } q.state = deriveState(q); }
>>>>>>> ANCHOR
