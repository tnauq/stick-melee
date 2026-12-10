ITEM: M1-MOV-02
CHANGELOG:
- Per-fighter runbrake/runturn durations via FIGHTERS.actions overrides: Stick 18/20, Brick 22/24, Zip 15/18 (estimate by traction/weight, owner decision 27)
- Shield and grab out of runbrake in actionInput (jump remains first)
- TODO: the 2 TODO lines "M1-MOV-02:" pass (section 178)
- Deviation: none

<<<<<<< SEARCH
  stick: { name: 'Stick', desc: 'Balanced', weight: 100, power: 1.0, walk: 5.2, dash: 8.8, initialDash: 10, full: -17.2, short: -11.8, dj: -15.0, jumpsquat: 4, airJumps: 1, wallJump: true, actions: { spotdodge: { dur: 27, inv: [2, 18] } },
=======
  stick: { name: 'Stick', desc: 'Balanced', weight: 100, power: 1.0, walk: 5.2, dash: 8.8, initialDash: 10, full: -17.2, short: -11.8, dj: -15.0, jumpsquat: 4, airJumps: 1, wallJump: true, actions: { spotdodge: { dur: 27, inv: [2, 18] }, runbrake: { dur: 18 }, runturn: { dur: 20 } },
>>>>>>> REPLACE
<<<<<<< SEARCH
  brick: { name: 'Brick', desc: 'Heavy: hard to launch, hits hard, slow', weight: 125, power: 1.12, walk: 4.3, dash: 7.3, initialDash: 13, full: -16.4, short: -11.2, dj: -14.2, jumpsquat: 6, airJumps: 1, wallJump: false, actions: { roll: { dur: 34, inv: [4, 19] }, spotdodge: { dur: 32, inv: [3, 20] } },
=======
  brick: { name: 'Brick', desc: 'Heavy: hard to launch, hits hard, slow', weight: 125, power: 1.12, walk: 4.3, dash: 7.3, initialDash: 13, full: -16.4, short: -11.2, dj: -14.2, jumpsquat: 6, airJumps: 1, wallJump: false, actions: { roll: { dur: 34, inv: [4, 19] }, spotdodge: { dur: 32, inv: [3, 20] }, runbrake: { dur: 22 }, runturn: { dur: 24 } },
>>>>>>> REPLACE
<<<<<<< SEARCH
  zip:   { name: 'Zip', desc: 'Light: fast and floaty, easy to launch', weight: 80, power: 0.9, walk: 6.1, dash: 10.4, initialDash: 11, full: -17.6, short: -12.2, dj: -15.6, jumpsquat: 3, airJumps: 1, wallJump: true,
=======
  zip:   { name: 'Zip', desc: 'Light: fast and floaty, easy to launch', weight: 80, power: 0.9, walk: 6.1, dash: 10.4, initialDash: 11, full: -17.6, short: -12.2, dj: -15.6, jumpsquat: 3, airJumps: 1, wallJump: true, actions: { runbrake: { dur: 15 }, runturn: { dur: 18 } },
>>>>>>> REPLACE
<<<<<<< SEARCH
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
=======
  if ((a.type === 'runbrake' || a.type === 'slide') && inp.jumpPressed && p.onGround) { p.action = null; p.jumpsquat = 2; return; }
  if (a.type === 'runbrake' && p.onGround && inp.shieldPressed) { p.action = null; p.shielding = true; return; }   // M1-MOV-02: shield out of run brake
  if (a.type === 'runbrake' && p.onGround && inp.grabPressed) { startAction(p, 'grab'); return; }   // M1-MOV-02: standing grab out of run brake
>>>>>>> REPLACE
