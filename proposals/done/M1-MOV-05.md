PROPOSAL: M1-MOV-05
Lane: Benjamin | After: none
Why: Melee crouch has an entry animation (squat), a held crouch and a stand-up animation (crouch-cancel works from the first frame). Today p.crouching is set immediately on down + onGround (controlPlayer view/index-06.txt), isCrouched checks the same, no squat entry timer or standup state. Crouch cancel from first frame missing.
Change: add squat entry (3 frames estimate), crouch held, standup states. Set p.squatT on downEdge while onGround not attacking etc., transition to crouch after squatT, standup on release. Crouch cancel active from squat frame 1. Per-fighter crawl flag for some (estimate).
Data: estimate (owner decision 27). Squat entry 3 frames (common Melee squat ~3-5f, Fox squat 3f from FightCore/SmashWiki Crouch pages). Standup ~6f. Crawl speed 0.35x walk for crawl fighters (existing residual). Source: FightCore crouch data, SmashWiki Crouch.
Pitfall: (a) crouch cancel must work on squat frame 1 (not after entry); (b) don't break existing slide on downEdge at high speed; (c) crawl only for flagged fighters; (d) no new ACTIONS if can use flags/timers.
Done when: downEdge starts squat (state 'squat' or squatT >0), after 3 frames crouch, release starts standup; crouch cancel (reduced hitstun) active on first squat frame; crawl fighters move at 0.35x while crouching; G1 G2 G5.
Edit sites: controlPlayer in view/index-06.txt (set squatT), deriveState in view/index-01.txt (recognize squat/standup), isCrouched in view/index-03.txt (include squat), stepAction or simStep for timers. No overlap with current REVIEW items (CPU/ATK/DEF).
<<<<<<< ANCHOR view/index-06.txt
  p.crouching = p.onGround && inp.down && !attacking && !p.pending && !p.shielding && Math.abs(p.vx) < 1.5;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
  if (p.crouching) return 'crouch';
  if (p.action && p.action.type === 'runbrake') return 'action';   // runbrake in action family (M1-ENG-02 incremental)
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-03.txt
function isCrouched(p) {
  return p.onGround && !p.attackFrame && !p.action && !p.shielding && !p.hitstun && !!(p.input && p.input.down) && Math.abs(p.vx) < 1.5;
}
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T10:18:06-06:00 OK (3 anchors unique, M1-MOV-05 is TODO)
# REVIEWED 2026-12-10T16:30-06:00 -> item 1 (M1-MOV-05a) (rewritten as p.crouchT / p.standT timers + 'squat' / 'standup' in STATES / deriveState + stance ramp, 6 exact blocks; crawl dropped: no current crawl fighter; TODO tests section 180)
