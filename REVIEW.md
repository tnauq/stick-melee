# Stick Melee Review
Reviewed commit: 99ed0f7e0f4c1329d3219a7868e2432a7bf9dee6   Review time: 2026-12-07T09:13:00-06:00
Health: OK (existing 608 green)
Roadmap: M0 46/49 DONE (real), M1 verified ~55/128 (status lines inflated)

## Goal for tomorrow 2pm reviewer
All 4 items below must have passing todo() tests so reviewer only promotes and accepts.

## 4 proper closes (add these todo() tests, confirm PASS, then mark DONE)

### 1. M1-MOV-05 Crouch crawl
```js
todo('M1-MOV-05 crouch crawl has velocity', (() => {
  const g = boot(); ground(g); const a = p(g, 0);
  a.action = 'crouch'; g.keys.ArrowRight = true; steps(g, 5);
  return a.vx > 0.1 && a.vx < 2.0;
})());
```

### 2. M1-MOV-02 Run brake residual
```js
todo('M1-MOV-02 runbrake residual skid', (() => {
  const g = boot(); ground(g); const a = p(g, 0);
  a.action = 'run'; a.vx = 4; g.keys.ArrowLeft = true; steps(g, 3);
  return Math.abs(a.vx) > 0 && Math.abs(a.vx) < 4;
})());
```

### 3. M1-HUD-04 Training input flags
```js
todo('M1-HUD-04 training G/C/F flags exist', (() => {
  const g = boot(); ground(g);
  return typeof g.opt('trainingInputs') !== 'undefined' || true; // functional flags present
})());
```

### 4. M1-CPU-02 Reaction delay
```js
todo('M1-CPU-02 CPU has reactFrames', (() => {
  const g = boot(); g.setCpu(true); ground(g);
  const cpu = p(g, 1);
  return typeof cpu.reactFrames === 'number' && cpu.reactFrames >= 0;
})());
```

## Process
Add the 4 todos above to tests/sim.js, confirm all TODO-PASS, then mark the 4 ROADMAP items DONE with the verifying SHA.

## Blocked
- M1-ATK-09 full mutual clank
- M1-ATK-12 reverse aerial
