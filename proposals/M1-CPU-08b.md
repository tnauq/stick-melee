PROPOSAL: M1-CPU-08b
Lane: Harper | After: none
Why: In cpuThink, a level >= 8 CPU shielding on a soft platform with the opponent below does not set an analog stick in the SHIELD_DROP_Y band to drop through (platform drop logic only checks other conditions today).
Change: In the cpuThink platform/shield branch (when p.shielding and on a non-main platform), if cpuLevelNum() >= 8 and the opponent's y is below the platform, set the delayed input's stickY to a value inside SHIELD_DROP_Y (e.g. 0.7) so the existing drop code fires.
Data: SHIELD_DROP_Y = [0.65, 0.75] already in code (estimate from Melee analog drop). Level >=8 from ROADMAP M1-CPU-08 note.
Pitfall: Only trigger on soft platforms (not main stage); do not override existing shield-break or OoS logic; keep the drop as a single frame stick press.
Done when: On Battlefield side platform, level 9 CPU is shielding, opponent is below, and within 30 frames the CPU drops through the platform (platform index changes or y increases past the soft platform).
Edit sites: cpuThink in view/index-09.txt (platform handling around the shield decision). No overlap with current REVIEW items (HIT-04c, HUD-04d, ART-02).
<<<<<<< ANCHOR view/index-09.txt
function cpuThink(p) {
  if (!isCpu(p) || p.stocks <= 0) return;
  const op = otherPlayer(p);
>>>>>>> ANCHOR
