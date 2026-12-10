PROPOSAL: M1-DEF-06c
Lane: Benjamin | After: none
Why: ROADMAP M1-DEF-06 lying time: current knockdown dur 30 then auto getup; should lie until input or max. CPU gives no input in knockdown (action branch only hold/grabbed), so longer max leaves CPU down forever. Both in one item.
Change: 1. ACTIONS.knockdown.dur = 180 (estimate max). 2. Keep stepAction end auto-getup for no-input. 3. In cpuThink action branch, if a.type === 'knockdown' && a.t > 15 && Math.random() < 0.4, randomly set inp.attackPressed (getupattack) or inp.stickX = 0.8 (techroll) or nothing (getup/auto). actionInput already starts them when t>=10.
Data: estimate 180 frames (ROADMAP [verify] missed-tech lying time up to ~180). No per-fighter this part.
Pitfall: (a) CPU random only after t>15 so window open; (b) <0.4 so ~60% still auto getup; (c) set inp fields, do not call startAction in cpuThink; (d) exact ANCHOR match, 2-4 lines.
Done when: no-input knockdown lasts 179 updates then getup; CPU trials: getupattack ~15-20%, techroll ~15-20%, getup rest; existing DEF-06a/b still pass; G1 G2 G5.
Edit sites: ACTIONS and stepAction end (view/index-07.txt), cpuThink action branch (view/index-09.txt). No overlap with current REVIEW items (ATK-02c edits attacks/controlPlayer, MOV-02 edits FIGHTERS/actionInput runbrake).
<<<<<<< ANCHOR view/index-07.txt
  knockdown:   { dur: 30 },
  shieldrelease: { dur: 15 },
  getup:       { dur: 22, inv: [1, 20] },
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    if (a.type === 'knockdown') startAction(p, 'getup');
    if (a.type === 'shieldbreak') p.shieldHP = SHIELD_MAX * 0.5;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  } else if (cpuEnabled && c.action) {
    // CPU during actions: throw after a short hold (stick direction), mash out of grabs (A press)
    const a = c.action;
    if (a.type === 'hold' && a.t > 15 + Math.floor(Math.random() * 25)) { const k = Math.floor(Math.random() * 4); if (k === 0) cpuStick(inp, c.facing, 0); else if (k === 1) cpuStick(inp, -c.facing, 0); else if (k === 2) cpuStick(inp, 0, -1); else cpuStick(inp, 0, 1); }
    if (a.type === 'grabbed' && Math.random() < 0.25) inp.attackPressed = true;
  }
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T16:16:39-06:00 OK (3 anchors unique, M1-DEF-06c is TODO)
# REVIEWED 2026-12-10T16:30-06:00 -> item 2 (M1-DEF-06c) (per-frame 0.4 replaced by 6% per frame from lying frame 10 + uniform 4-way pick incl. roll away; stepAction anchor dropped; TODO tests section 179)
