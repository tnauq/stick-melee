PROPOSAL: M2-MECH-01c
Lane: Lucas | After: M2-MECH-01b
Why: legTarget and armTarget pick GROUND_STANCE.crouch or walk cycle when p.crouching, but M2-MECH-01b sets p.state to 'crawl' (and keeps moving) for fighters with s.crawl > 0; no distinct low alternating pose exists, so crawl looks like crouch or run.
Change: add crawl: { near: 8, far: -8, drop: 16 } to GROUND_STANCE in src/data/legs.js (export kept). In legTarget (index.html), after the isCrouched branch, if (p.state === 'crawl') { st = GROUND_STANCE.crawl; drop = st.drop; const ph = p.animT * 0.15; nearX = st.near + Math.sin(ph) * 10; farX = st.far + Math.sin(ph + Math.PI) * 10; nearLift = Math.max(0, Math.cos(ph)) * 6; farLift = Math.max(0, Math.cos(ph + Math.PI)) * 6; } then continue to plantFoot. In armTarget, if (p.state === 'crawl') return pose(ARM_POSES.crouch) with a small bob. Note: section 338 golden of GROUND_STANCE / AIR_LEGS will change; update the expected hash in the test.
Data: estimate (drop 16 between crouch 20 and walk; stride amplitude 10 / lift 6 from the run cycle *0.5, phase on animT like the walk ph = t * 0.185).
Pitfall: do not change the walk/run branch (Math.abs(p.vx) > 1.5); crawl must override it. Do not write p.state in the pose functions. Keep the golden hash note so the reviewer updates the test.
Done when: a Zip (crawl > 0) holding down + side on the ground for 60 updates has state 'crawl', body headY <= -42, and the near-foot x oscillates by at least 8 units; a Stick stays in crouch with drop ~20 and no oscillation. Section 338 hash updated and passes.
Edit sites: src/data/legs.js (GROUND_STANCE), legTarget and armTarget in index.html (view/index-02.txt). No overlap with open M2-ENG-01p (thresholds) or M4-DET-03a (snapshot).
<<<<<<< ANCHOR view/src-data-legs-01.txt
  crouch:  { near: 15, far: -15, drop: 20 },   // low enough to duck the head-height haymaker
  shield:  { near: 13, far: -12, drop: 4 },
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
  else if (isCrouched(p)) { st = GROUND_STANCE.crouch; drop = st.drop * Math.min(1, (p.crouchT || SQUAT_FRAMES) / SQUAT_FRAMES); }   // M1-MOV-05a: squat lowers over 3 frames
  else if (p.standT > 0 && Math.abs(p.vx) <= 0.5) { st = GROUND_STANCE.crouch; drop = st.drop * p.standT / (STANDUP_FRAMES + 1); }   // M1-MOV-05a: stand-up rises over 6 frames
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
  if (p.onGround && p.moonT > 0) return pose(ARM_POSES.moonwalk);   // M1-ART-01b
  if (p.onGround && p.turnT > 0) return pose(ARM_POSES.turn);
>>>>>>> ANCHOR
