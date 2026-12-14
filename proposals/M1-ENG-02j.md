PROPOSAL: M1-ENG-02j
Lane: Harper | After: M1-ENG-02i
Why: Attack start and action states are still mixed with flags (p.attackType, p.action). deriveState returns 'attack' or 'action' based on flags. Impossible combinations possible (attack && onGround false during certain starts, action && hitstun). No clean entry/exit for attack start or action end.
Change: Add or refine states 'attackStart', 'attack', 'action' in the documented list. On startAttack, set p.state = 'attackStart' and clear conflicting flags. On active frames, transition to 'attack'. On action start (roll, tech, etc.), set 'action'. Add exitAction(p) / exitAttack(p) that clears p.attackType, p.action, p.state if still matching, and related timers. Call them from all exit paths (end, hit, KO, land). deriveState prefers the new states when set.
Data: Current attack frame data and ACTIONS from code. Melee attack starts immediately on input (estimate: keep current). Frame data for actions from ACTIONS (estimate).
Pitfall: Forgetting to clear flags on land or hit. Setting state without clearing the flag. Overlapping with existing action states. CPU and touch attacks must still work.
Done when: A test shows p.state === 'attackStart' on press, transitions to 'attack', and never both p.attackType && p.hitstun. Fuzz invariant no impossible combo. Existing attack tests pass. G1 G2.
Edit sites: startAttack and stepAction (view/index-07.txt or actions), deriveState (index-01), exit on land/hit/KO (onLand, applyHit, checkBlast). No overlap with current REVIEW items.
<<<<<<< ANCHOR view/index-07.txt
function startAttack(p, type) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> ANCHOR
