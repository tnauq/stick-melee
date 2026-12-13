PROPOSAL: M1-ENG-02b
Lane: Harper | After: none
Why: deriveState in view/index-01.txt returns movement states (jumpsquat, air, run, dash, walk, idle) from flags like p.jumpsquat, p.onGround, p.running, p.dashT, but the flags remain the source of truth; ROADMAP M1-ENG-02 part 2 wants the state family authoritative so flags are derived or replaced for consistency (e.g. jumpsquat state drives the timer).
Change: define a MOVEMENT_STATES subset of STATES; for the first small step, make 'jumpsquat' authoritative: when deriveState returns 'jumpsquat', set p.jumpsquat from remaining frames, and gate jumpsquat entry/exit on the state. Add a test that a grounded jump press enters jumpsquat state for exactly the fighter's jumpsquat frames then leaves.
Data: estimate, from existing SQUAT_FRAMES / jumpsquat values in FIGHTERS (Stick 4, Brick 6, Zip 3); Melee jumpsquat is character-specific (SmashWiki Jump).
Pitfall: do not break existing jumpsquat cancel into attacks or the short-hop path; keep deriveState pure and called after physics so the state matches the flags this pass.
Done when: a test shows jump press on ground sets state 'jumpsquat' for p.s.jumpsquat updates, then 'air' or 'idle'; existing jump tests still pass.
Edit sites: deriveState and the jumpsquat handling in controlPlayer (view/index-01.txt and index-06.txt); no overlap with open CPU or pad items.
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
const SQUAT_FRAMES = 3, STANDUP_FRAMES = 6;   // M1-MOV-05a: crouch entry / stand-up frames (estimate, GDD deviations)
function deriveState(p) {
  if (p.stocks <= 0) return 'out';
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
  if (p.jumpsquat > 0) return 'jumpsquat';
  if (!p.onGround) return p.helpless ? 'helpless' : 'air';
  if (p.shielding) return 'shield';
>>>>>>> ANCHOR

# CI CHECK 2026-12-12T18:17:41-06:00 OK (2 anchors unique, M1-ENG-02b is TODO)
# REVIEWED 2026-12-12T20:55-06:00 -> item 37 (rewritten: jumpsquat is already a timer and p.state already reads it, so 'make jumpsquat authoritative' changes nothing measurable; measured instead with an impossible-flag fuzz: the only movement-family leak is p.running / p.dashT / p.turnT surviving into the air (on edge run-off, launches and jumps). Item 37 clears them at the single p.state assignment at the end of simStep; section 242. Next family: M1-ENG-02c endAttack(p), [READY] 121)
