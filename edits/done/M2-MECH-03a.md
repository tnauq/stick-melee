ITEM: M2-MECH-03a
CHANGELOG:
- Read landingHit from the aerial before startAction clears attackType in onLand
- On landing with lag, if landingHit present, queue one hit to nearby opponents from feet circle
- TODO: section 322's M2-MECH-03a: TODO line passes (dair landingHit hits once)
- Deviation: none
<<<<<<< SEARCH
    const stomp = p.attackType === 'dspecial', shockR = stomp ? (atkData(p).shockR || 70) : 70;   // read before startAction clears attackType
    if (p.stats) p.stats.lcTry++;   // M3-STAT-01c: an aerial landing with landing lag
=======
    const stomp = p.attackType === 'dspecial', shockR = stomp ? (atkData(p).shockR || 70) : 70;   // read before startAction clears attackType
    const LH = attacks[p.attackType] && attacks[p.attackType].landingHit;   // M2-MECH-03a (exact field name): the aerial's landing hitbox, read before startAction clears attackType
    if (p.stats) p.stats.lcTry++;   // M3-STAT-01c: an aerial landing with landing lag
>>>>>>> REPLACE
<<<<<<< SEARCH
    startAction(p, 'landing', { dur: lag });
    if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: shockR });
    return;
=======
    startAction(p, 'landing', { dur: lag });
    if (stomp) emit('fx', 'shock', p.x, p.y + 40, { dur: 16, color: SPECIAL_COLOR, r: shockR });
    if (LH) players.forEach(op => { if (op !== p && op.stocks > 0 && !isIntangible(op) && !(op.action && op.action.type === 'grabbed') && circleHitsCapsule(p.x, p.y + 30, LH.r, hurtCapsule(op))) queueHit(p, op, LH.dmg, LH.bkb, LH.angle, LH.kbg); });   // M2-MECH-03a: one hit on landing, applied in this update's hit pass
    return;
>>>>>>> REPLACE
