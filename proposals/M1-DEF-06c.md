PROPOSAL: M1-DEF-06c
Lane: Harper | After: none
Why: current knockdown has dur 30 then auto getup; ROADMAP M1-DEF-06: stays down for up to 180 frames if no input. CPU does not specially choose options from knockdown (getupattack/roll/getup).
Change: Set ACTIONS.knockdown.dur to 180 (estimate). Keep the end-of-action auto getup. In cpuThink, when c.action.type === 'knockdown' && a.t > 20 && Math.random() < 0.4, set inp.attackPressed or stickX based on level to trigger getupattack or techroll (actionInput already handles it).
Data: estimate 180 frames (ROADMAP [verify] for Melee missed-tech lying time).
Pitfall: do not change the existing actionInput windows (t>=10 for choices); CPU random must not force every time, leave some for auto getup.
Done when: no-input knockdown lasts ~180 updates then getup; CPU sometimes does getupattack or roll from knockdown within the window.
Edit sites: ACTIONS and stepAction end (view/index-07.txt), cpuThink action branch (view/index-09.txt). Does not overlap current REVIEW items (ATK-02c, MOV-02).
<<<<<<< ANCHOR view/index-07.txt
    if (a.type === 'knockdown') startAction(p, 'getup');
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
  else if (a.type === 'knockdown' && a.t >= 10) {
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
  } else if (cpuEnabled && c.action) {
>>>>>>> ANCHOR
