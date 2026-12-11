PROPOSAL: M1-HIT-01
Lane: Benjamin | After: none
Why: In applyHit (view/index-05.txt) the CC line is `const cc = victim.crouching && victim.onGround; if (cc) kb *= 2 / 3;`. crouching is set on the first hold-down update (squat), so it already covers squat, but ROADMAP wants it tied to squat/crouch states, and the done-when requires resulting kb 100->66.7 no tumble, 130->86.7 tumble, with stay grounded for low kb.
Change: Replace the CC block with:
const cc = (victim.crouching || victim.state === 'squat' || victim.state === 'crouch') && victim.onGround;
if (cc) kb *= 2 / 3;
victim.lastKB = kb; victim.lastCC = cc;
if (cc && kb < 80 && victim.onGround) { victim.tumble = false; victim.kbVy = Math.min(0, victim.kbVy); victim.vy = Math.min(0, victim.vy); }
(Keep the later tumble = kb > 80 line as is; this overrides for CC low kb.)
Data: estimate (owner decision 27). Existing 2/3 reduction. Threshold 80 from ROADMAP done-when and existing tumble threshold.
Pitfall: Do not apply the stay-grounded to non-CC or high-kb CC (tumble must still happen); do not change non-crouch hits; lastCC must still be set for existing tests.
Done when: Holding down (squat or crouch) and hit with raw kb~100: final kb ~66.7, tumble false, remains onGround; raw~130: ~86.7, tumble true; not holding down: full kb, tumble as normal; existing "Crouch cancel" tests still pass.
Edit sites: only the CC block in applyHit, view/index-05.txt. No overlap with REVIEW items.
<<<<<<< ANCHOR view/index-05.txt
  // Crouch cancel: crouching takes 2/3 knockback; weak hits can't lift you off the ground.
  const cc = victim.crouching && victim.onGround;
  if (cc) kb *= 2 / 3;
  victim.lastKB = kb; victim.lastCC = cc;
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T19:19:33-06:00 OK (1 anchors unique, M1-HIT-01 is TODO)
