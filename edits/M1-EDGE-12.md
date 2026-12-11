ITEM: M1-EDGE-12
CHANGELOG:
- Added hitCircleList for snapshot hit tests
- Snapshot hitboxes in simStep before attackFrame advance
- New hit pass after all players stepped, using snapshots and queueHit
- Queued getupattack, slide, and ledgeattack hits
- TODO: M1-EDGE-12 roll and spotdodge patterns identical for both slots
- Deviation: none
<<<<<<< SEARCH
function hitTest(a, b, type) {
=======
function hitCircleList(list, b, type) {   // M1-EDGE-12: hitCircle on a snapshot list of circles
  if (type === 'fsmash' && isLowProfile(b)) return -1;
  const c = hurtCapsule(b);
  return list.findIndex(h => h.px !== undefined ? capsulesTouch(h.px, h.py, h.x, h.y, h.r, c) : circleHitsCapsule(h.x, h.y, h.r, c));
}
function hitTest(a, b, type) {
>>>>>>> REPLACE
<<<<<<< SEARCH
        players.forEach(op => {
          if (op !== p && op.stocks > 0 && !isIntangible(op) && !(op.action && op.action.type === 'grabbed')) {
            const ci = hitCircle(p, op, p.attackType);
            if (ci < 0) return;
            const key = grp + ':' + op.id;
            if (p.hitLog && p.hitLog[key]) return;
            const hb = attacks[p.attackType].hitboxes[ci];
            const ah = atkData(p, hb);
            if (!targetOK(hb.targets ? { targets: hb.targets } : ah, op)) return;
            if (ah.grab) { if (!(op.invincible > 0) && !op.ledge) commandGrab(p, op); p.hitThisMove = true; return; }
            const ang = (p.attackType === 'dspecial' && p.onGround) ? (ah.groundAngle != null ? ah.groundAngle : ah.angle) : ah.angle;
            queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: p.attackType, setKB: ah.setKB, poke: shieldPoked(op, activeHitboxes(p)[ci]) });
            if (!p.hitLog) p.hitLog = {};
            p.hitLog[key] = true;
            p.hitThisMove = true;
          }
        });
=======
        const hbs = attacks[p.attackType].hitboxes || []; p.hitSnap = { type: p.attackType, grp, list: activeHitboxes(p), hbs, ahs: hbs.map(hb => atkData(p, hb)), dsGround: p.attackType === 'dspecial' && p.onGround };   // M1-EDGE-12: this frame's circles, tested after every player has stepped
>>>>>>> REPLACE
<<<<<<< SEARCH
  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);
=======
  players.forEach(p => {   // M1-EDGE-12: one hit pass after every player has stepped (owner decision 32a)
    const s = p.hitSnap; p.hitSnap = null; if (!s || (p.action && p.action.type === 'grabbed')) return;
    players.forEach(op => {
      if (op !== p && op.stocks > 0 && !isIntangible(op) && !(op.action && op.action.type === 'grabbed')) {
        const ci = hitCircleList(s.list, op, s.type);
        if (ci < 0) return;
        const key = s.grp + ':' + op.id;
        if (p.hitLog && p.hitLog[key]) return;
        const hb = s.hbs[ci], ah = s.ahs[ci];
        if (!targetOK(hb.targets ? { targets: hb.targets } : ah, op)) return;
        if (ah.grab) { if (!(op.invincible > 0) && !op.ledge) commandGrab(p, op); p.hitThisMove = true; return; }
        const ang = s.dsGround ? (ah.groundAngle != null ? ah.groundAngle : ah.angle) : ah.angle;
        queueHit(p, op, ah.dmg, ah.bkb, ang, ah.kbg, { electric: !!ah.electric, move: s.type, setKB: ah.setKB, poke: shieldPoked(op, s.list[ci]) });
        if (!p.hitLog) p.hitLog = {};
        p.hitLog[key] = true;
        p.hitThisMove = true;
      }
    });
  });
  for (const e of hitEvents.splice(0)) applyHit(e.attacker, e.victim, ...e.rest);
>>>>>>> REPLACE
<<<<<<< SEARCH
applyHit(p, op, 6, 80, 361, 50); a.hit = true;
=======
queueHit(p, op, 6, 80, 361, 50); a.hit = true;
>>>>>>> REPLACE
<<<<<<< SEARCH
          applyHit(p, op, SLIDE_HIT.dmg, SLIDE_HIT.bkb, SLIDE_HIT.angle, SLIDE_HIT.kbg);
=======
          queueHit(p, op, SLIDE_HIT.dmg, SLIDE_HIT.bkb, SLIDE_HIT.angle, SLIDE_HIT.kbg);
>>>>>>> REPLACE
<<<<<<< SEARCH
applyHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;
=======
queueHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;
>>>>>>> REPLACE
