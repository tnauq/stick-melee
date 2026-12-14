PROPOSAL: M1-ENG-02i
Lane: Harper | After: M1-ENG-02h
Why: Shield and related defensive states are still flags (p.shielding, p.shieldstun, p.powershield). deriveState returns 'shield' only while the flag is set. Impossible combinations possible (shield && onGround false, shield && attackType). No clean entry/exit for shield break or release.
Change: Add states 'shield', 'shieldstun', 'powershield', 'shieldbreak' to the documented list. On shield start, set p.state = 'shield' and clear conflicting flags. On hit while shielding, transition to 'shieldstun' or 'powershield'. On break, set 'shieldbreak'. Add exitShield(p) that clears p.shielding, p.shieldstun, p.state if still shield, and related timers. Call it from all exit paths (release, break end, hit, KO). deriveState prefers the new states when set.
Data: Current shieldstun formula, powershield window from code. Melee shield is hold-based until release or break (estimate: keep current). Frame data for break from ACTIONS (estimate).
Pitfall: Forgetting to clear flags on release or KO. Setting state without clearing the flag. Overlapping with action states. Touch and CPU shield options must still work.
Done when: A test shows p.state === 'shield' while holding, transitions to 'shieldstun' on hit, and never both p.shielding && p.attackType. Fuzz invariant no impossible combo. Existing shield tests pass. G1 G2.
Edit sites: shield start and applyHit shield block (view/index-05.txt or input), deriveState (index-01), exit on release/KO (controlPlayer, checkBlast). No overlap with current REVIEW items.
<<<<<<< ANCHOR view/index-05.txt
  if (p.shielding && !p.invincible) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> ANCHOR
