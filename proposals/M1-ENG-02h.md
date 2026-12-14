PROPOSAL: M1-ENG-02h
Lane: Harper | After: M1-ENG-02f
Why: Grab state is still a flag (p.grabbed / p.grabbing) plus separate actions. deriveState returns 'grab' only while the flag is set. Impossible combinations possible (grabbed && onGround, grabbed && attackType). No clean entry/exit.
Change: Add states 'grab', 'grabbed', 'pummel', 'throw' to the documented list. On grab success, set p.state = 'grab' (grabber) or 'grabbed' (victim) and clear conflicting flags. On pummel/throw, transition to the matching state. Add exitGrab(p) that clears p.grabbed, p.grabbing, p.state if still grab, and related timers. Call it from all exit paths (release, throw end, hit, KO). deriveState prefers the new states when set.
Data: Current grab release 29f both, pummel 3%/24f from code. Melee grab is temporary until throw or mash (estimate: keep current). Frame data for throw from ACTIONS (estimate).
Pitfall: Forgetting to clear flags on hit or KO. Setting state without clearing the flag. Overlapping with action states. CPU and touch grab options must still work.
Done when: A test shows p.state === 'grab' or 'grabbed' while holding, transitions on pummel/throw, and never both p.grabbed && p.onGround. Fuzz invariant no impossible combo. Existing grab tests pass. G1 G2.
Edit sites: grab start and releaseGrab (view/index-08.txt or actions), deriveState (index-01), exit on hit/KO (applyHit, checkBlast). No overlap with current REVIEW items.
<<<<<<< ANCHOR view/index-08.txt
function releaseGrab(p, victim) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> ANCHOR
