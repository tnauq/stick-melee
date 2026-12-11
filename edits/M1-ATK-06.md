ITEM: M1-ATK-06
CHANGELOG:
- a bthrow turns the thrower when the throw action ends (estimate)
- TODO: M1-ATK-06: a bthrow ... the thrower faces left once the throw action ends (and right during frames 1-20)
- Deviation: none
<<<<<<< SEARCH
      const g = p.grabInfo; p.vx = 0;
      if (!g) { if (a.type !== 'throw') p.action = null; break; }
      const v = players[g.victim];
=======
      const g = p.grabInfo; p.vx = 0;
      if (!g) { if (a.type !== 'throw') p.action = null; else if (a.kind === 'bthrow' && a.t >= a.dur) p.facing = -p.facing; break; }   // M1-ATK-06: a bthrow turns the thrower when the throw action ends (estimate)
      const v = players[g.victim];
>>>>>>> REPLACE
