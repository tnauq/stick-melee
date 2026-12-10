ITEM: M1-CPU-01b4
CHANGELOG:
- Remove isCpu leave rule from stepAction respawn case; CPU now leaves by stick down input in cpuThink after 20 frames.
- TODO: M1-CPU-01b4: the CPU leaves the respawn platform by input
- Deviation: none
<<<<<<< SEARCH
skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;
=======
skipPhysics = true; break;
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (c.onGround) M.giveUp = false;
=======
  if (c.onGround) M.giveUp = false;
  if (c.action && c.action.type === 'respawn' && c.action.t >= 20) cpuStick(inp, 0, 0.5);   // M1-HIT-08: leave the respawn platform after 20 frames (stick down: drop, no drift)
>>>>>>> REPLACE
