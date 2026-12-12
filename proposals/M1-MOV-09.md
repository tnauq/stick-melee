PROPOSAL: M1-MOV-09
Lane: Harper | After: none
Why: during initial dash (p.dashT > 0 && !p.running), a down-back stick (stickY > 0.35 && sign(stickX) == -facing) currently still allows the downEdge slide check (if |vx| >= dash*0.7) to start 'slide' instead of moonwalking; the existing moonwalk accel inside the dash branch is skipped or overridden. Measurable backward distance missing or too short. Backlog note 75: 'Down while dashing = slide' must keep passing.
Change: in controlPlayer (index-06), inside the free && mx && inp.dash branch, after the dashT increment and before or around the existing moonwalk if, add a guard so that if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25) { do not allow slide start this frame; apply stronger backward accel (e.g. 1.8 * backDir, cap at dash*0.7); keep facing; set a flag or just return early from slide check. Make the slide if condition also require !(p.dashT > 1 && down-back condition). Measure: after 10 frames of down-back during initial dash, |vx| > 40 backward and facing unchanged, no 'slide' action.
Data: estimate (Melee moonwalk is a short backward dash during initial dash via down-back rotation; no exact formula found; derived from existing 1.35 accel and dash*0.55 cap to give ~50-80 units in 10f). GDD deviations.
Pitfall: do not break the existing 'Down while dashing = slide' check for full-run or non-down-back cases; do not start moonwalk on grounded full run (only initial dash); do not change facing.
Done when: a test shows: start initial dash forward, then hold down-back for 12 frames: ends with facing original, vx negative > 50, action null (not slide); the pure down-while-dashing-at-full-speed still starts slide. Sections keep passing.
Edit sites: controlPlayer in view/index-06.txt (the dash branch and the slide if just above it). No overlap with current REVIEW items (HIT-04e is index-05, HIT-04b/c are 04/05/07/08).
<<<<<<< ANCHOR view/index-06.txt
      // Moonwalk (M1-MOV-09): during initial dash, stick through down to opposite applies backward accel, keeps facing
      if (p.dashT > 1 && inp.stickY > 0.35 && Math.sign(inp.stickX || 0) === -p.facing && Math.abs(inp.stickX || 0) > 0.25) {
        const backDir = -p.facing;
        p.vx += backDir * 1.35;   // stronger moonwalk accel
======= ANCHOR
<<<<<<< ANCHOR view/index-06.txt
  // Slide: press down while running at full speed on the ground.
  if (inp.downEdge && p.onGround && !attacking && !p.pending && !p.shielding && p.jumpsquat === 0 && Math.abs(p.vx) >= p.s.dash * 0.7) {
======= ANCHOR
