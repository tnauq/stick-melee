ITEM: M0-LEDGE-02b
CHANGELOG:
- Ledge jump is now a climbing action: 15 frames (intangible 1-14) below 100%, 20 frames (intangible 1-19) at 100%+, airborne with vy -15 at the end.
- TODO: M0-LEDGE-02b: section 159 action ledgejump of 15 frames at 50% and 20 at 120%, intangible exactly on frames 1-14 / 1-19, no upward velocity before frame 15 / 20, then no action and vy <= -10, above the stage top within 30 frames
- Deviation: none
<<<<<<< SEARCH
  ceiltech:    { dur: 18, inv: [0, 14] },
=======
  ceiltech:    { dur: 18, inv: [0, 14] },
  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (opt === 'jump') { p.vy = -15; p.jumps = p.s.airJumps; p.facing = toward; }
=======
  if (opt === 'jump') { startAction(p, 'ledgejump', { side, x0: p.x, y0: p.y, dur: p.hp >= 100 ? 20 : 15 }); p.facing = toward; }
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'ledgegetup': case 'ledgeroll': case 'ledgeattack': {
=======
        case 'ledgejump': {
          if (a.y0 == null) { a.x0 = p.x; a.y0 = p.y; }
          p.x = a.x0; p.y = a.y0 + (main.y - 50 - a.y0) * Math.min(1, a.t / a.dur);
          p.vx = 0; p.vy = 0; p.onGround = false; skipPhysics = true;
          if (a.t >= a.dur) { p.vy = -15; p.jumps = p.s.airJumps; if (a.side) p.facing = -a.side; }
          break;
        }
    case 'ledgegetup': case 'ledgeroll': case 'ledgeattack': {
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'ledgegetup': return {
=======
    case 'ledgejump': return { arms: A(170, 10, 150, 20), fk: [60, 100, 10, 30], drop: 0, tilt: -6 };
    case 'ledgegetup': return {
>>>>>>> REPLACE
