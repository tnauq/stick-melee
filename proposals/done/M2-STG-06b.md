PROPOSAL: M2-STG-06b
Lane: Harper | After: M2-STG-06a
Why: STAGES.craneyard (view/index-01.txt) has a sweeping girder platform but the comment marks the wrecking ball as part b; no hazard hitbox exists that is a pure function of matchFrames and knocks players (section for hazards is TODO-FAIL until added).
Change: Add a pure function wreckingBall(frames) in view/index-10.txt (near stepPlatforms) that returns the ball centre {x, y} of a pendulum: pivot at stage centre x + 0, y = mainY - 220, length 190, angle = Math.sin(2 * Math.PI * frames / 480) * 0.7. In simStep after stepPlatforms(), if (settings.hazards && currentStage === 'craneyard') compute the pos and for each living player if hypot(dist) < 28 queueHit(null or stage, p, 18, 45, 50, 100) or direct apply with strong launch (angle toward away from pivot). Only when hazards setting is on (Backlog 146).
Data: period 480 frames, length 190, radius 28, dmg 18, bkb 45, kbg 100, angle 50 estimate (derived from original Crane Yard hazard description of a slow swinging ball; no Melee source as this is original stage).
Pitfall: must stay a pure function of matchFrames only (G6 no random); do not carry platforms or change stage geometry; hit only if settings.hazards; avoid double-hit same frame by one check per update.
Done when: on craneyard with hazards true a player standing under the swing path takes 18% and is launched with KB > 40; with hazards false no damage; position repeats every 480 updates; sections 19 and fuzz stay green.
Edit sites: new wreckingBall + one if in simStep (index-10, after stepPlatforms line); optional pivot constants on STAGES.craneyard (index-01). No overlap with open items (projectile hits are later in the same function).
<<<<<<< ANCHOR view/index-01.txt
STAGES.craneyard = { name: 'Crane Yard', blast: [-224, 224, 200, -108.8], main: { w: 800 }, spawns: [-160, 160, -80, 80], plats: [{ dx: 300, dy: 150, w: 200, motion: { ax: 250, ay: 0, period: 900 } }] };   // M2-STG-06a: original hazard stage; girder sweeps +-250 (wrecking ball = part b)
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-10.txt
  stepPlatforms();   // M2-STG-00c: once per sim update, before the players step
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T19:21:13-06:00 OK (2 anchors unique, M2-STG-06b is TODO)
# REVIEWED 2026-12-17T20:55-06:00 -> Backlog [READY] 159 (one 240-update swing every 1800 updates as ROADMAP says, not a continuous 8 s pendulum; data in STAGES.craneyard.ball; hit through queueHit(projHitter({ owner: -1, ... })) so no KO credit; rehit guard = hitstop / hitstun; After M2-STG-03b (settings.hazards); bkb 60; render draws it; test section 305)
