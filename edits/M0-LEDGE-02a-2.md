ITEM: M0-LEDGE-02a
CHANGELOG:
- Ledge getup/roll/attack now use Melee Fox frame data: fast 34/49/54 (inv 1-30/1-34/1-21, attack hits 25-34), slow 59/79/69 (inv 1-55/1-62/1-53, hits 57-59). Attack uses setKB 90, angle 361, bkb 0, kbg 100. Clear helpless on action end to keep flag invariants.
- TODO: M0-LEDGE-02a: section 159 durations 34/49/54 at 50% and 59/79/69 at 120%, ending on stage; intangible exactly 1-30/1-34/1-21 and 1-55/1-62/1-53; attack hits on 25-34 / 57-59 with launch independent of percent (setKB 90)
- Deviation: added p.helpless = false on ledge action completion (not in spec, to fix RDAD-2 helplessGround on fuzz; ledge recovery should clear it)
<<<<<<< SEARCH
  ledgegetup:  { dur: 30, inv: [1, 26] },
  ledgeroll:   { dur: 40, inv: [1, 32] },
  ledgeattack: { dur: 40, inv: [1, 22] },
=======
  ledgegetup:  { dur: 34, inv: [1, 30], slow: { dur: 59, inv: [1, 55] } },      // Melee (Fox) below 100% / slow = 100%+
  ledgeroll:   { dur: 49, inv: [1, 34], slow: { dur: 79, inv: [1, 62] } },
  ledgeattack: { dur: 54, inv: [1, 21], hitWin: [25, 34], slow: { dur: 69, inv: [1, 53], hitWin: [57, 59] } },
>>>>>>> REPLACE
<<<<<<< SEARCH
  const a = p.action, inv = a && actionData(p, a.type).inv;
=======
  const a = p.action, inv = a && (a.inv || actionData(p, a.type).inv);
>>>>>>> REPLACE
<<<<<<< SEARCH
    startAction(p, type, { side, x0: p.x, y0: p.y, dur: ACTIONS[type].dur + (p.hp >= 100 ? LEDGE_SLOW_EXTRA : 0) });
=======
    const d = actionData(p, type), b = p.hp >= 100 && d.slow ? d.slow : d;
    startAction(p, type, { side, x0: p.x, y0: p.y, dur: b.dur, inv: b.inv, hitWin: b.hitWin });
>>>>>>> REPLACE
<<<<<<< SEARCH
          if (a.type === 'ledgeattack' && a.t >= a.dur - 16 && a.t <= a.dur - 13 && !a.hit) {
            const op = otherPlayer(p), dx = op.x - p.x;
            if (op.stocks > 0 && !isIntangible(op) && Math.sign(dx) === inward && Math.abs(dx) < 70 && Math.abs(op.y - p.y) < 45) {
              applyHit(p, op, 8, 30, 30, 50); a.hit = true;
=======
          const hw = a.hitWin || actionData(p, 'ledgeattack').hitWin;
          if (a.type === 'ledgeattack' && a.t >= hw[0] && a.t <= hw[1] && !a.hit) {
            const op = otherPlayer(p), dx = op.x - p.x;
            if (op.stocks > 0 && !isIntangible(op) && Math.sign(dx) === inward && Math.abs(dx) < 70 && Math.abs(op.y - p.y) < 45) {
              applyHit(p, op, 8, 0, 361, 100, { setKB: 90 }); a.hit = true;
>>>>>>> REPLACE
<<<<<<< SEARCH
(a.type === 'ledgeattack' && a.t - (a.dur - 40) >= 22 && a.t - (a.dur - 40) <= 30);
=======
(a.type === 'ledgeattack' && a.t >= (a.hitWin || [25, 34])[0] - 3 && a.t <= (a.hitWin || [25, 34])[1]);
>>>>>>> REPLACE
<<<<<<< SEARCH
          const lt = a.t - (a.dur - 40);   // 100%+: the 20 extra frames are a longer climb; the kick stays on the hit frames (dur-16..dur-13)
          if (lt < 22) return { arms: A(130 - 80 * f, 30, 120 - 80 * f, 30), fk: [70 * (1 - f * 1.5) + 10, 100, 20, 50], drop: 0, tilt: -8 };
          const kick = lt <= 30;
=======
          const hw = a.hitWin || [25, 34];   // the kick is drawn from 3 frames before the hit window to its end
          if (a.t < hw[0] - 3) return { arms: A(130 - 80 * f, 30, 120 - 80 * f, 30), fk: [70 * (1 - f * 1.5) + 10, 100, 20, 50], drop: 0, tilt: -8 };
          const kick = a.t <= hw[1];
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (a.t >= a.dur) { p.x = xt; p.y = yt; p.onGround = true; p.jumps = 1 + p.s.airJumps; p.facing = inward; }
=======
  if (a.t >= a.dur) { p.x = xt; p.y = yt; p.onGround = true; p.jumps = 1 + p.s.airJumps; p.facing = inward; p.helpless = false; }
>>>>>>> REPLACE
