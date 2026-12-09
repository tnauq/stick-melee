ITEM: M1-CPU-01b1a2
CHANGELOG:
- CPU brain moved to input phase: cpuThink now called before physics, writes only input via cpuBlankInput and cpuStick; training dummies and shield by input; old end-of-simStep CPU block deleted.
- Hitstun DI uses cpuStick and skips dummies; shield press derived at end of cpuThink; controlPlayer called for CPU when enabled.
- TODO: M1-CPU-01b1a2: cpuThink on >=95% updates before physics loop, c.cpu no c.cpuMem, shield dummy 120+/600, 10+ shield drops 0 to idle, no p2. writes in simStep.
- Deviation: none
<<<<<<< SEARCH
  if (cpuEnabled && cpuLv().di && c.hitstun > 0) {
    const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
    c.input.stickX = away; c.input.stickY = -0.7;
  }
=======
  if (!dummy && cpuEnabled && cpuLv().di && c.hitstun > 0) {
    const away = (view && view.x) ? (c.x < view.x ? -1 : 1) : (c.x < stage.x + stage.w / 2 ? 1 : -1);
    cpuStick(inp, away, -0.7);
  }
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
=======
  if (c.shieldStun > 0 && c.onGround) inp.shield = M.shield;   // keep holding shield through shieldstun
  if (dummy) {
    const mode = training.cpuMode;   // 'stand' = blank input
    if (mode === 'shield') inp.shield = true;
    else if (mode === 'jump') { if (c.onGround) inp.jump = inp.jumpPressed = true; }
    else if (mode === 'attack') { if (c.attackFrame === 0 && c.onGround && c.animT % 40 === 0) inp.attackPressed = true; }
  } else if (cpuEnabled && cpuOffstage && c.stocks > 0 && c.hitstop === 0 && c.hitstun === 0) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) c.shielding = true; // M1-CPU-02 shield *1.03
    else if (Math.random() < 0.3) c.shielding = false;
  }
}

function simStep() {
=======
    if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) M.shield = true; // M1-CPU-02 shield *1.03
    else if (Math.random() < 0.3) M.shield = false;
    if (M.shield && c.onGround) inp.shield = true;
  }
  inp.shieldPressed = inp.shieldPressed || (inp.shield && !M.prevShield); M.prevShield = inp.shield;
}

function simStep() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const p2 = players[cpuSlot]; const p1 = players[1 - cpuSlot];
  // CPU writes its own input (not in 2-player versus: P2's input was sampled at the top of update())
  if (!isTwoP()) {
  p2.input = {stickX: 0, stickY: 0, move: 0, up: false, down: false, jump: false, jumpPressed: false, attackPressed: false, specialPressed: false, shield: false};
  const stage = platforms[0];
  if (gameMode === 'training') {
    const mode = training.cpuMode;
    if (mode === 'stand') {
      // all-false input, no logic
    } else if (mode === 'shield') {
      p2.input.shield = true;
      if (!p2.action && p2.shieldHP > 0) p2.shielding = true;
    } else if (mode === 'jump') {
      if (p2.onGround) p2.input.jumpPressed = true;
    } else if (mode === 'attack') {
      if (p2.attackFrame === 0 && p2.onGround && (p2.animT % 40) === 0) startAttack(p2, 'jab', false);
    }
    // 'cpu' falls through to normal logic below
  }
  if (gameMode !== 'training' || training.cpuMode === 'cpu') {
  cpuThink(p2, p1);
  }  // end training/cpu mode guard
  }  // end 2-player guard
=======
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }
=======
  if (isTwoP()) { sampleP1Input(players[1], 1); controlPlayer(players[1], players[1].input); }
  if (!isTwoP()) { const c = players[cpuSlot]; cpuThink(c, players[1 - cpuSlot]); if (cpuEnabled) controlPlayer(c, c.input); }
>>>>>>> REPLACE
