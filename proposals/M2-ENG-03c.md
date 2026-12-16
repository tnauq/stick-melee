PROPOSAL: M2-ENG-03c
Lane: Harper | After: none
Why: projectiles currently pass through each other and cannot be reflected by powershield; ROADMAP M2-ENG-03 requires clanks between projectiles and powershield reflection (owner and vx flip, damage scaled by reflector factor).
Change: in stepProjectiles or projectileHits, detect overlap between two projectiles and resolve clank (both destroyed or bounce based on data); on powershield contact, reflect the projectile by flipping vx and scaling damage.
Data: estimate from Melee projectile clank rules (similar damage difference ends both); reflection velocity reverse, damage * reflector factor (estimate 1.0 or from SmashWiki if available).
Pitfall: do not apply to non-projectile hitboxes; ensure owner change does not break existing CPU or player ownership checks.
Done when: two projectiles of similar damage clank and both disappear; a powershielded projectile reverses direction and deals scaled damage to original owner.
Edit sites: stepProjectiles / projectileHits in sim (view/index-09 or 10); no overlap with current open items 69/70.
<<<<<<< ANCHOR view/index-09.txt
function stepProjectiles() {
  for (const proj of projectiles) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
function projectileHits() {
  for (const proj of projectiles) {
>>>>>>> ANCHOR
