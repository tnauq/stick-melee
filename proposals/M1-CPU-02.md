PROPOSAL: M1-CPU-02
Lane: Benjamin | After: none
Why: Backlog 83: with both players parked 120 apart for 60 frames and the human starting an fsmash, the CPU's first shield / roll / spot dodge / attack comes 4-58 frames later at every level (L1 reactFrames 40: 5, 8, 9, 10, 14 ...; L9: 4, 7, 13 ...), so non-reactive dice (shield dice, attack dice on view.attackFrame) answer before reactFrames. The draft must say which decisions read view only. Today cpuThink has a partial delay queue but mixes live and delayed for punish/shield.
Change: reactive decisions (threat shield, punish attack on delayed attackFrame, edgeguard on delayed position) read only the delayed view; spacing, recovery, platform drop use live t. Keep the existing delay push of {x,y,attackFrame,attackType,onGround,vy,shielding}. reactFrames from cpuLv().
Data: estimate (owner decision 27). Existing reactFrames array [40,35,...,10]. Derived from current code and Backlog measurement.
Pitfall: (a) never delay the CPU's own state or recovery inputs; (b) delayed view must not be null-checked wrongly; (c) keep existing dice rates roughly the same after delay.
Done when: CPU first reactive action (shield or attack) after a telegraphed fsmash is >= reactFrames at levels 1 and 9; spacing walk still starts immediately; recovery up-B still fires when deep; G1 G2.
Edit sites: only the delay / view logic inside cpuThink (view/index-09.txt). No shared lines with M1-ATK-02a (controlPlayer / startAttack / ATTACK_ARMS).
<<<<<<< ANCHOR view/index-09.txt
  // M1-CPU-02: basic reaction delay for reactive decisions
  const rf = cpuLv().reactFrames || 20;
  M.frames++;
  // Store a delayed view of the target for reactive choices
  const delayed = M.delay.length >= rf ? M.delay.shift() : null;
  M.delay.push({ x: t.x, y: t.y, attackFrame: t.attackFrame, attackType: t.attackType, onGround: t.onGround, vy: t.vy, shielding: t.shielding });
  const view = delayed || t;   // use delayed if available, else current (own body always current)
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T11:19:12-06:00 OK (1 anchors unique, M1-CPU-02 is TODO)
