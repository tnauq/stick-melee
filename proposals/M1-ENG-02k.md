PROPOSAL: M1-ENG-02k
Lane: Harper | After: M1-ENG-02j
Why: Helpless and tumble states are still flags or derived only. deriveState returns 'helpless' or 'tumble' based on flags. Impossible combinations possible (helpless && onGround, tumble && action). No clean entry/exit for recovery end or tumble tech.
Change: Add or refine states 'helpless', 'tumble' in the documented list. On uspecial end or recovery fail, set p.state = 'helpless'. On high KB hit, set 'tumble'. Add exitHelpless(p) / exitTumble(p) that clears related flags, p.state if still matching. Call them from all exit paths (land, tech, hit, KO). deriveState prefers the new states when set.
Data: Current helpless after uspecial and tumble threshold from code. Melee helpless is post-recovery until land (estimate: keep current). Tumble on high KB (estimate).
Pitfall: Forgetting to clear on land or tech. Setting state without clearing the flag. Overlapping with hitstun. CPU recovery must still work.
Done when: A test shows p.state === 'helpless' after uspecial, transitions on land, and never both p.helpless && p.onGround. Fuzz invariant no impossible combo. Existing recovery tests pass. G1 G2.
Edit sites: uspecial end and applyHit tumble (view/index-07.txt or hit), deriveState (index-01), exit on land/tech/KO (onLand, controlPlayer, checkBlast). No overlap with current REVIEW items.
<<<<<<< ANCHOR view/index-07.txt
  if (type === 'uspecial') {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> ANCHOR
