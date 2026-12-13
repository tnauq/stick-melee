ITEM: M1-ENG-02b
CHANGELOG:
- Clear grounded movement flags (dashT, running, turnT) on any airborne update at end of simStep before deriveState
- TODO: M1-ENG-02b: edge run-off: running false, dashT 0, turnT 0, state "air" on the first airborne update; the fuzz shows 0 player-updates with running / dashT / turnT in the air
- Deviation: none
<<<<<<< SEARCH
  for (const q of players) q.state = deriveState(q);
=======
  for (const q of players) { if (!q.onGround) { q.dashT = 0; q.running = false; q.turnT = 0; } q.state = deriveState(q); }   // M1-ENG-02b: the movement family's exit: no dash / run / turn timer survives an airborne update
>>>>>>> REPLACE
