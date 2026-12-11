PROPOSAL: M1-MOV-11
Lane: Benjamin | After: none
Why: ROADMAP M1-MOV-11: Melee allows jump-cancelling from run, run brake, shield, dash (initial), crouch, turnaround; landing lag cannot. Part a already covers runturn / shieldrelease / runbrake / slide in actionInput (index-08). Crouch is not an action (isCrouched checks input.down); the main controlPlayer jump line already allows it when not in action. Missing: explicit table and jump out of turn / dash / run states if they use actions, plus confirmation that landing lag (landing action) cannot.
Change: In actionInput (view/index-08.txt), after the existing M1-MOV-11a lines, add jump cancel for additional states that use actions: if (a.type === 'turn' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; } and similar for 'dash' if present. For non-action states (crouch, run, dash when not action), the existing controlPlayer line if (inp.jumpPressed && p.onGround && p.jumpsquat === 0 && !attacking && !p.pending) already sets jumpsquat. Add a comment table near ACTIONS or actionInput listing each state and whether jump cancels it (estimate based on ROADMAP list). Do not allow jump from 'landing' action.
Data: estimate (GDD deviations; SmashWiki "Jump cancel" lists run, dash, crouch, shield, turnaround as cancelable; landing lag not). No exact frame numbers found; jumpsquat = 2 on cancel matches existing part a.
Pitfall: do not let jump cancel out of landing lag or recovery actions; keep the existing early-cancel lines for runbrake; do not add || t or live fallbacks; crouch is input-based not action-based.
Done when: tests: jump from crouch starts jumpsquat; jump from run/dash (if in those states) cancels into jumpsquat; jump from landing action does not; one test per table row.
Edit sites: actionInput in view/index-08.txt (no overlap with current REVIEW items which touch cpuThink, ACTIONS knockdown, simStep, attacks lines, controlPlayer charge, stepAction if(!g), CPU_LEVELS).
<<<<<<< ANCHOR view/index-08.txt
function actionInput(p, inp) {
  const a = p.action;
  if (a.type === 'runturn' && inp.jumpPressed && p.onGround) { p.facing = a.dir; p.action = null; p.jumpsquat = 2; return; }   // M1-MOV-11a: 2 = what a standing jump reaches on its press update
  if (a.type === 'shieldrelease' && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T01:20:10-06:00 OK (1 anchors unique, M1-MOV-11 is TODO)
