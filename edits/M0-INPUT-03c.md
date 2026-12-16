ITEM: M0-INPUT-03c
CHANGELOG:
- Draw smash wind-up pose from the first update of a grounded pending (light/heavy wait) on touch.
- TODO: M0-INPUT-03c: joint distance from idle >= 2 on update 1 and >= 5 by update 3 while pending; released on update 4 it jabs.
- Deviation: none
<<<<<<< SEARCH
  if (p.pending && p.pending.charging) {
    const W = ATTACK_ARMS[p.pending.type] || ATTACK_ARMS.fsmash;
=======
  if (p.pending && (p.pending.charging || p.onGround)) {   // M0-INPUT-03c: the grounded light / heavy wait draws the smash wind-up from its first update
    const W = ATTACK_ARMS[p.pending.type] || ATTACK_ARMS.fsmash;
>>>>>>> REPLACE
