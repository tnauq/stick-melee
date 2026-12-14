PROPOSAL: M1-ART-smear-01
Lane: Harper | After: none
Why: Research Track 2 (docs/research/melee-stick-arena/02-stick-arena-visual-identity.md) requires mandatory 1-frame smears on fast attacks for readability of thin sticks. Current drawStick draws the near arm once with no trailing stretch. High-speed moves (dashatk, fair, run) look teleporty compared to Stick Arena Flash style.
Change: In drawStick, after the near-arm drawArm call, add a conditional 1-frame smear: if attacking and atkFrame <= 2 and |vx| > 3, or |vx| > 6, draw a second semi-transparent stretched arm offset in the direction of velocity. Keep lineWidth consistent (~3px). Pure visual; no sim change.
Data: estimate (Stick Arena style observation + research recommendation). No Melee number; visual only.
Pitfall: Drawing the smear inside the rotated transform incorrectly, or making it permanent instead of 1-frame. Over-drawing on every frame. Changing hitboxes.
Done when: On live site, dash attack and fair show a visible trailing arm stretch for 1 frame at high speed. Line weight remains uniform. Existing tests still pass. Visual critic names next gap or confirms improvement.
Edit sites: drawStick in view/index-04.txt (or index.html equivalent). No overlap with current REVIEW items (visual only).
<<<<<<< ANCHOR view/index-04.txt
  // Near arm in front
  drawArm(shoulderY, arm.nS, arm.nE, col, joints);
>>>>>>> ANCHOR
