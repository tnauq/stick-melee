ITEM: M2-MECH-01c
CHANGELOG:
- Added crawl stance to GROUND_STANCE in legs.js, isCrawling helper, bodyPose and legTarget crawl handling.
- TODO: M2-MECH-01c: the crawl pose
- Deviation: none

FILE: src/data/legs.js
<<<<<<< SEARCH
  crouch:  { near: 15, far: -15, drop: 20 },   // low enough to duck the head-height haymaker
=======
  crouch:  { near: 15, far: -15, drop: 20 },   // low enough to duck the head-height haymaker
  crawl:   { near: 16, far: -16, drop: 24 },   // M2-MECH-01c: crawl stance; the feet swing +-10 around it (estimate)
>>>>>>> REPLACE

FILE: index.html
<<<<<<< SEARCH
// Low profile: crouching or sliding. High attacks (the haymaker) pass over it.
=======
function isCrawling(p) { return p.onGround && p.crouching && p.crouchT > SQUAT_FRAMES && !!p.s && p.s.crawl > 0 && Math.abs(p.vx) > 0.1 && !p.attackFrame && !p.action && !p.hitstun; }   // M2-MECH-01c (exact name): deriveState's 'crawl' condition, live within the update
// Low profile: crouching or sliding. High attacks (the haymaker) pass over it.
>>>>>>> REPLACE

<<<<<<< SEARCH
  else if (isCrouched(p)) { tilt = 14 * p.facing; headY = -40; }
=======
  else if (isCrawling(p)) { tilt = 24 * p.facing; headY = -36; }   // M2-MECH-01c: the body leans low over the crawl
  else if (isCrouched(p)) { tilt = 14 * p.facing; headY = -40; }
>>>>>>> REPLACE

<<<<<<< SEARCH
  const floor = 40 - drop;
=======
  if (isCrawling(p)) { const ph = t * 0.2; st = GROUND_STANCE.crawl; drop = st.drop; nearX = st.near + Math.sin(ph) * 10; farX = st.far - Math.sin(ph) * 10; nearLift = Math.max(0, Math.cos(ph)) * 4; farLift = Math.max(0, -Math.cos(ph)) * 4; }   // M2-MECH-01c: the crawl stance, feet shuffling +-10
  const floor = 40 - drop;
>>>>>>> REPLACE
