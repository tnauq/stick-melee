ITEM: M1-CPU-01b1a1
CHANGELOG:
- Added cpuBlankInput and cpuStick helpers above cpuThink; renamed CPU memory from c.cpuMem to c.cpu (M object with delay/frames); onLand reads p.cpu instead of p.cpuMem. Nothing else changes; CPU behavior identical this stage.
- TODO: M1-CPU-01b1a1: every versus run leaves c.cpu with a delay array and frames > 0, no c.cpuMem; onLand and cpuThink contain no cpuMem; cpuBlankInput and cpuStick exist
- Deviation: none
<<<<<<< SEARCH
function cpuThink(c, t) {
  const stage = platforms[0];
  // M1-CPU-02: basic reaction delay for reactive decisions
  if (!c.cpuMem) c.cpuMem = { delay: [], frames: 0 };
=======
function cpuBlankInput() { return { stickX: 0, stickY: 0, analog: true, move: 0, dash: false, up: false, down: false, dropFlick: false, jump: false, jumpPressed: false, attackHeld: false, specialHeld: false, attackPressed: false, specialPressed: false, smashFlick: false, shield: false, shieldPressed: false, grabPressed: false, cstick: null, cstickHeld: null, sideEdge: 0, downEdge: false, sdi: null }; }
function cpuStick(inp, x, y) { inp.stickX = x; inp.stickY = y; inp.move = Math.abs(x) > STICK.move ? x : 0; inp.dash = Math.abs(x) > STICK.smash; inp.up = y < -STICK.tilt; inp.down = y > STICK.tilt; }
function cpuThink(c, t) {
  const M = c.cpu || (c.cpu = { shield: false, prevShield: false, jumpHold: 0, holdB: 0, ledgeWait: -1, giveUp: false, delay: [], frames: 0 });
  const inp = c.input = cpuBlankInput();
  if (!c.ledge) M.ledgeWait = -1;
  const dummy = gameMode === 'training' && training.cpuMode !== 'cpu';
  const stage = platforms[0];
  // M1-CPU-02: basic reaction delay for reactive decisions
>>>>>>> REPLACE
<<<<<<< SEARCH
  c.cpuMem.frames++;
  // Store a delayed view of the target for reactive choices
  const delayed = c.cpuMem.delay.length >= rf ? c.cpuMem.delay.shift() : null;
  c.cpuMem.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
=======
  M.frames++;
  // Store a delayed view of the target for reactive choices
  const delayed = M.delay.length >= rf ? M.delay.shift() : null;
  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
>>>>>>> REPLACE
<<<<<<< SEARCH
        const fastApproach = p.cpuMem && p.cpuMem.delay && p.cpuMem.delay.length && Math.abs((p.cpuMem.delay[0].x || 0) - p.x) < 80;
        const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpuMem && p.cpuMem.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
=======
        const fastApproach = p.cpu && p.cpu.delay && p.cpu.delay.length && Math.abs((p.cpu.delay[0].x || 0) - p.x) < 80;
        const cpuTech = isCpu(p) && Math.random() < cpuLv().tech * (p.cpu && p.cpu.frames > (cpuLv().reactFrames || 20) ? 1 : 0.6) * (fastApproach ? 1.3 : 1);
>>>>>>> REPLACE
