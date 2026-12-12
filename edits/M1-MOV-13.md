ITEM: M1-MOV-13
CHANGELOG:
- Added airJumpVel(p) to compute per-air-jump rise velocity from s.airJumpHeights or fallback to s.dj (M1-MOV-13)
- Double-jump branch now sets p.vy = airJumpVel(p) instead of p.s.dj
- TODO: M1-MOV-13: airJumpVel -12.365 for first of [100,85,70,55,40]; rises match +-2; 6th does nothing; Stick keeps 148.8
- Deviation: none
<<<<<<< SEARCH
function wallJump(p) {
=======
function airJumpVel(p) {   // M1-MOV-13: s.airJumpHeights[i] = rise (units) of the i-th air jump; fighters without it keep s.dj
  const h = p.s.airJumpHeights;
  if (!h || !h.length) return p.s.dj;
  const i = Math.max(0, Math.min(h.length - 1, p.s.airJumps - p.jumps)), g = p.s.gravity;
  return -(g / 2 + Math.sqrt(g * g / 4 + 2 * g * h[i]));   // rise exactly h under the sim's "vy += g, then y += vy"
}
function wallJump(p) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    emit('sfx', 'jump');
    p.vy = p.s.dj;
    p.jumps--;
=======
    emit('sfx', 'jump');
    p.vy = airJumpVel(p);
    p.jumps--;
>>>>>>> REPLACE
