ITEM: M1-DEF-04a
CHANGELOG:
- neutral/side A/B press no longer cancels jumpsquat (only up + A/B does)
- TODO: M1-DEF-04a:
- TODO: M1-DEF-04a (guard):
- Deviation: none
<<<<<<< SEARCH
  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0) {
=======
  if ((inp.attackPressed || inp.specialPressed) && !attacking && !p.pending && !p.shielding && (p.pivotT || 0) >= 0 && (p.jumpsquat === 0 || inp.up)) {
>>>>>>> REPLACE
