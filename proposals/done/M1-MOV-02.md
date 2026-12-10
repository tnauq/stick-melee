PROPOSAL: M1-MOV-02
Lane: Benjamin | After: none
Why: Melee has per-character run brake (skid) lengths (Fox ~18f). Today runbrake dur is hardcoded 18 for every fighter in ACTIONS (view/index-07.txt), and residual skid is a global 0.71 in stepAction. No per-fighter table.
Change: add per-fighter runbrake duration (estimate table) and apply it via actionData or s.actions. Keep residual friction. Jump cancel from runbrake already exists.
Data: estimate (owner decision 27). Fox runbrake 18f (SmashWiki / FightCore Fox movement), others similar or scaled by weight: Stick 16, Brick 20, Zip 15. Source: SmashWiki "Run" / character frame data pages, closest available.
Pitfall: (a) do not break existing jump-out of runbrake (M1-MOV-11); (b) residual vx *= factor must stay or tests for skid fail; (c) no new state, reuse runbrake; (d) per-fighter only if fighter data exists.
Done when: runbrake duration differs by fighter (Stick 16, Brick 20, Zip 15 estimate); residual skid still occurs; jump cancels on frame 1; G1 G2 G5.
Edit sites: ACTIONS or fighter data in view/index-02.txt / index-07.txt, stepAction runbrake case in view/index-07.txt. No overlap with current REVIEW items (ATK-02a, DEF-06a verified).
<<<<<<< ANCHOR view/index-07.txt
  runbrake:    { dur: 18 },                // run brake (skid), actionable with jump/shield early
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    case 'runbrake':
      if (!p.onGround) { p.action = null; break; }
      p.vx *= 0.71;   // skid residual polish (M1 residual)
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T11:18:15-06:00 OK (2 anchors unique, M1-MOV-02 is TODO)
# REVIEWED 2026-12-10T12:53:53-06:00 -> item 4 (Lucas) (numbers: run brake Brick 22 / Zip 15 (was 20 / 15), Stick stays 18 so existing tests hold; added per-fighter run turnaround 20 / 24 / 18 via FIGHTERS actions instead of RUNTURN_FRAMES; added shield and grab out of run brake; dropped the vague 'residual friction' change; tests section 178)
