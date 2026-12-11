PROPOSAL: M1-TECH-06
Lane: Harper | After: none
Why: Amsah tech (DI down + ASDI down to survive low-angle launches by teching the ground collision) is incomplete. Current ASDI down only zeros kbVy if lastKB <80 and onGround. Higher KB low-angle launches (e.g. dsmash at high %) may still launch off without allowing the tech path consistently.
Change: In applyASDI, expand the ASDI down condition to also set kbVy = 0 when uy >= 0.6 and the computed launch angle is low (<45 deg), regardless of KB, so ground collision can trigger onLand tech. In onLand, when was.tumble && p.techT > 0 && (p.input && p.input.stickY > 0.5), force the tech action even for low-angle trajectories.
Data: SmashWiki "Amsah tech" / Tech page: DI down-away + C-stick down (ASDI) + L/R in 20f window to tech low-angle (<45) launches. estimate for exact collision threshold (derived from current ground hit logic in onLand).
Pitfall: Do not allow tech on high-angle launches or aerials that miss the ground; do not break existing wall tech or normal tech; keep the TECH_WINDOW and lockout.
Done when: a test with dsmash or low-angle hit at 120% + DI down + ASDI down + shield in window results in tech action instead of tumble off stage; normal high-angle hits still launch; existing tech tests pass.
Edit sites: applyASDI (view/index-05.txt), onLand (view/index-07.txt); no overlap with current REVIEW items (clankCheck in simStep, light shield in KEYMAP/sampleP1Input/SHIELD_MAX/simStep drain/drawStick, throws in stepAction, CPU DI in cpuThink).
<<<<<<< ANCHOR view/index-05.txt
function applyASDI(p) {
  const inp = p.input || {};
  let sx = 0, sy = 0;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
function onLand(p, was) {
  p.djRise = false;
  p.ledgeInvUsed = false;
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T06:19:01-06:00 OK (2 anchors unique, M1-TECH-06 is TODO)
# REVIEWED 2026-12-11T08:55-06:00 -> item 3 (Lucas) (measured the gap first; rewrote: one new branch in applyASDI, not onLand; threshold = DI'd launch angle < 45, no KB limit; tests section 195)
