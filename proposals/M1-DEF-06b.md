PROPOSAL: M1-DEF-06b
Lane: Harper | After: none
Why: In actionInput's knockdown branch (view/index-08.txt), after M1-DEF-06a, A or B (inp.attackPressed || inp.specialPressed) currently falls through to startAction(p, 'getup') like other non-stick inputs. Melee: A/B from knockdown starts a getup attack that hits both sides and is intangible from the start.
Change: In the knockdown else-if (a.t >= 10), check for attack/special first: if (inp.attackPressed || inp.specialPressed) startAction(p, 'getupattack', { hitWin: true }); else if stick for techroll, else getup. Add 'getupattack' to ACTIONS (view/index-07.txt) with dur ~49, inv ~26, and hitboxes both sides like ledgeattack (reuse or add hitWin handling in stepAction). Pose: arms wind to both sides.
Data: Melee getup attack (FightCore / SmashWiki): total ~49 frames, invincible ~1-26, hits both sides around frames 15-30, dmg 6, bkb 80, kbg 50, angle 361. estimate: use those values (source: FightCore Link/Marth getup-attack pages).
Pitfall: Do not override the stickX >= 0.6 techroll check; getupattack must be intangible on frame 1; hitboxes must cover both directions without facing dependency; do not start getupattack if already rolling.
Done when: From knockdown (a.t >= 10), A or B starts 'getupattack' with invincible on first frame, hits a opponent on either side within the active window (dmg ~6, no facing bias), while stickX still rolls and no-input/up still getups; existing M1-DEF-06a tests still pass.
Edit sites: actionInput knockdown branch (view/index-08.txt), ACTIONS definition (view/index-07.txt). No overlap with M1-ATK-02a (controlPlayer/startAttack) or other assigned items.
<<<<<<< ANCHOR view/index-08.txt
  } else if (a.type === 'knockdown' && a.t >= 10) {
    if (Math.abs(inp.stickX || 0) >= 0.6) startAction(p, 'techroll', { dir: Math.sign(inp.stickX) });   // M1-DEF-06a: getup roll toward the held stick (estimate: tech-roll data, GDD deviations)
    else if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.shieldPressed || inp.up) startAction(p, 'getup');
  }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
const ACTIONS = {
  roll: { dur: 25, inv: 10 },
  spotdodge: { dur: 22, inv: 10 },
  airdodge: { dur: 18, inv: 8 },
  tech: { dur: 15, inv: 10 },
  techroll: { dur: 30, inv: 15 },
  getup: { dur: 30, inv: 10 },
  ledgegetup: { dur: 30, inv: 10 },
  ledgeroll: { dur: 35, inv: 15 },
  ledgeattack: { dur: 40, inv: 15, hitWin: true },
  ledgejump: { dur: 15, inv: 0 },
  grab: { dur: 30, inv: 0 },
  dashgrab: { dur: 35, inv: 0 },
  pummel: { dur: 20, inv: 0 },
  throw: { dur: 25, inv: 0 },
  jabreset: { dur: 20, inv: 0 },
  knockdown: { dur: 40, inv: 0 },
  respawn: { dur: 60, inv: 30 },
  shieldbreak: { dur: 180, inv: 0 },
  shieldrelease: { dur: 15, inv: 0 },
  runturn: { dur: 11, inv: 0 },
  runbrake: { dur: 18, inv: 0 },
  slide: { dur: 20, inv: 0 },
  walltech: { dur: 15, inv: 10 },
  ceiltech: { dur: 15, inv: 10 }
};
>>>>>>> ANCHOR
