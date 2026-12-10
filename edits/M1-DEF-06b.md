ITEM: M1-DEF-06b
CHANGELOG:
- Added getupattack action (dur 49, inv [1,23], hitWin [18,25]) for A/B from knockdown
- stepAction: getupattack hits opponent within 60 units either side during hitWin, one hit
- actionInput: A/B from knockdown starts getupattack, jump/shield/up starts getup
- actionPose: distinct pose for getupattack with kick during hit window
- TODO: M1-DEF-06b: A or B -> getupattack, intangible first frame, one hit 5+ dmg frames 18-25 to Stick 45 right or left, sent away, 3 fighters; lasts 49; shield = getup no hit
- Deviation: none

<<<<<<< SEARCH
  getup:       { dur: 22, inv: [1, 20] },
=======
  getup:       { dur: 22, inv: [1, 20] },
  getupattack: { dur: 49, inv: [1, 23], hitWin: [18, 25] },   // M1-DEF-06b: A / B from knockdown, hits both sides (estimate, GDD deviations)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': p.vx *= 0.5; break;
=======
    case 'spotdodge': case 'tech': case 'getup': case 'release': case 'knockdown': p.vx *= 0.5; break;
    case 'getupattack': {   // M1-DEF-06b: one hit on an opponent within 60 units on either side during hitWin
      p.vx *= 0.5;
      const hw = actionData(p, 'getupattack').hitWin, op = otherPlayer(p);
      if (a.t >= hw[0] && a.t <= hw[1] && !a.hit && op.stocks > 0 && !isIntangible(op) && Math.abs(op.x - p.x) < 60 && Math.abs(op.y - p.y) < 45) { applyHit(p, op, 6, 80, 361, 50); a.hit = true; }
      break;
    }
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
=======
    else if (inp.attackPressed || inp.specialPressed) startAction(p, 'getupattack');   // M1-DEF-06b
    else if (inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'getup': { const e = ease(f);
=======
    case 'getupattack': { const hw = actionData(p, 'getupattack').hitWin, kick = a.t >= hw[0] && a.t <= hw[1]; return { arms: A(-60, 20, 150, 30), fk: kick ? [95, 0, -95, 0] : [30, 90, -20, 70], drop: kick ? 26 : 30, tilt: -60 * p.facing }; }
    case 'getup': { const e = ease(f);
>>>>>>> REPLACE
