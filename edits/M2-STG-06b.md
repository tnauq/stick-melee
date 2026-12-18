ITEM: M2-STG-06b
CHANGELOG:
- Added wrecking ball data to Crane Yard stage, wreckingBall and hazardHits functions, call in simStep, and render cable+ball
- TODO: M2-STG-06b: Crane Yard's wrecking ball swings through the middle every 30 s (hazard, 18 damage and strong KB), off with hazards off
- Deviation: none
<<<<<<< SEARCH
const STAGE_KEYS = Object.keys(STAGES);
=======
STAGES.craneyard.ball = { pivot: 220, len: 190, amp: 1, every: 1800, dur: 240, r: 28, dmg: 18, bkb: 60, angle: 45, kbg: 100 };   // M2-STG-06b: wrecking ball, one swing in the last 240 updates of every 1800 (original design, estimate)
const STAGE_KEYS = Object.keys(STAGES);
>>>>>>> REPLACE
<<<<<<< SEARCH
function simStep() {
=======
function wreckingBall(mf) {   // M2-STG-06b (exact name): the ball's centre and radius, a pure function of matchFrames; null when it is not out
  const B = currentStage === 'craneyard' && settings.hazards === true && STAGES.craneyard.ball; if (!B) return null;
  const t = mf % B.every - (B.every - B.dur); if (t < 0) return null;
  const m = platforms[0], dir = Math.floor(mf / B.every) % 2 === 0 ? 1 : -1, th = -dir * B.amp * Math.cos(Math.PI * t / B.dur);
  return { x: m.x + m.w / 2 + B.len * Math.sin(th), y: m.y - B.pivot + B.len * Math.cos(th), r: B.r };
}
function hazardHits() {   // M2-STG-06b (exact name): the wrecking ball hits every player it touches; no KO credit (owner -1)
  const b = wreckingBall(matchFrames), B = STAGES.craneyard.ball; if (!b) return;
  players.forEach(op => { if (op.stocks <= 0 || op.hitstop > 0 || op.hitstun > 0 || isIntangible(op) || (op.action && op.action.type === 'grabbed') || !circleHitsCapsule(b.x, b.y, b.r, hurtCapsule(op))) return;
    queueHit(projHitter({ owner: -1, x: b.x, y: b.y, vx: op.x - b.x }), op, B.dmg, B.bkb, B.angle, B.kbg); });
}
function simStep() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
=======
  projectileHits();   // M2-ENG-03b: after the players' hits are queued, before they are applied
  hazardHits();   // M2-STG-06b: stage hazards, queued with the other hits
>>>>>>> REPLACE
<<<<<<< SEARCH
  projectiles.forEach(q => { const o = players[q.owner]; ctx.fillStyle
=======
  const wb = wreckingBall(matchFrames); if (wb) { const m0 = platforms[0], B = STAGES.craneyard.ball; ctx.strokeStyle = '#888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m0.x + m0.w / 2, m0.y - B.pivot); ctx.lineTo(wb.x, wb.y); ctx.stroke(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(wb.x, wb.y, wb.r, 0, Math.PI * 2); ctx.fill(); }   // M2-STG-06b: cable and ball
  projectiles.forEach(q => { const o = players[q.owner]; ctx.fillStyle
>>>>>>> REPLACE
