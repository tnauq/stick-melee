PROPOSAL: M3-REP-05e
Lane: Benjamin | After: none
Why: training has no frame-advantage display; after a blocked or hit move the HUD does not show +3 or -12 (ROADMAP M3-REP-05).
Change: add training.lastMove.adv computed on the first update both players are actionable again (after hitstun/shieldstun ends); draw it in the training HUD next to last move; update when a new interaction starts.
Data: estimate, advantage = (victim actionable frame - attacker actionable frame); Melee-like display for training.
Pitfall: only in training mode; do not affect versus. Compute after both end their stun, not on hit frame.
Done when: blocked jab shows the computed advantage matching actionable() difference; HUD text appears; clears on next move.
Edit sites: applyHit or presentEvents for lastMove (index-06 or index-11), drawHudPanel or training display (index-14). No overlap.
<<<<<<< ANCHOR view/index-06.txt
function applyHit(p, dmg, bkb, angle, kbg, attacker, opts = {}) {
  if (p.stocks <= 0 || isIntangible(p)) return;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-11.txt
function presentEvents() {
  simEvents.forEach(e => {
>>>>>>> ANCHOR
