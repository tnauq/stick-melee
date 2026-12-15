PROPOSAL: M1-ENG-02f
Lane: Harper | After: none
Why: M1-ENG-02 migrates one state family per pass. Ledge is still a flag (p.ledge + ledgeT) plus separate actions (ledgegetup, ledgeroll, ledgeattack, ledgejump). deriveState returns 'ledge' only while the flag is set. Impossible combinations possible (ledge && onGround, ledge && attackType). No entry/exit for the hang itself.
Change: Add states 'ledgehang', 'ledgegetup', 'ledgeroll', 'ledgeattack', 'ledgejump', 'ledgedrop' to the documented list (extend STATES if needed, or keep derived). On grabbing the ledge (existing grab site), set p.state = 'ledgehang' and clear conflicting flags. On option select in ledgeOptions, transition to the matching state and startAction as today. Add exitLedge(p) that clears p.ledge, p.ledgeT, p.state if still hang, and sets noLedgeT. Call it from all exit paths (drop, getup end, hit, KO). deriveState prefers the new states when set.
Data: Current LEDGE_HANG_MAX=300, LEDGE_INV=37, LEDGE_REGRAB_LOCK=29 from code. Melee ledge hang unlimited until option or KO; auto-drop not standard (estimate: keep current max). Frame data for getup/roll/attack from ACTIONS (Fox-like, estimate).
Pitfall: Forgetting to clear p.ledge on hit or KO. Setting state without clearing the flag. Overlapping with action states. Touch and CPU ledge options must still work.
Done when: A test shows p.state === 'ledgehang' while hanging, transitions to 'ledgegetup' etc. on input, and never both p.ledge && p.onGround. Fuzz invariant no impossible combo. Existing ledge option tests pass. G1 G2.
Edit sites: ledgeOptions and LEDGE_* (view/index-08.txt), deriveState (index-01), grab-ledge site in simStep or physics (index-10), exit on hit/KO (applyHit, checkBlast). No overlap with current REVIEW items.
<<<<<<< ANCHOR view/index-08.txt
const LEDGE_HANG_MAX = 300, LEDGE_SLOW_EXTRA = 20, LEDGE_INV = 37, LEDGE_REGRAB_LOCK = 29;
function ledgeOptions(p) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-01.txt
const STATES = ['out', 'hitlag', 'action', 'ledge', 'tumble', 'hitstun', 'attack', 'charge', 'attackStart', 'jumpsquat', 'helpless', 'air', 'shield', 'squat', 'crouch', 'run', 'dash', 'walk', 'standup', 'idle'];
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T18:52:22-06:00 OK (2 anchors unique, M1-ENG-02f is TODO)
# REVIEWED 2026-12-15T16:30-06:00 -> item 61 (rewritten: no new STATES; endLedge(p) exit at all 6 sites, ledgeT reset, drop lock read before the reset; invariants measured, only 'ledgeT off the ledge' fails today; tests section 267)
