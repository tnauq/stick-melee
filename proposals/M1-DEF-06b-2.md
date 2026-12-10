PROPOSAL: M1-DEF-06b
Lane: Lucas | After: M1-DEF-06a
Why: section 174 / Backlog 86: from knockdown (a.t >= 10), A or B (and other inputs) start the same in-place getup; Melee has a getup attack (floor attack) that stands up while hitting both sides, with early intangibility, used to create space. Today no such option exists (ledgeattack is the closest, but only from ledge).
Change: add a getupattack action that is intangible early, hits both sides during a hit window, and is started by A or B from knockdown (after the roll/getup split of M1-DEF-06a). Reuse existing applyHit / no new pose if possible (or share getup pose). Numbers: estimate from common Melee getup attacks (total ~49 frames, inv ~1-28, hit mid, dmg 6%).
Data: estimate (owner decision 27). Common Melee getup-attack total 49 frames (FightCore Link/Roy/Samus, Micro Melee Fox ~49f inv 1-26), hit around frames 19-28 front/back, damage 6% (SmashWiki Floor attack, Mario 6%). Derived from ledgeattack proportions (dur 54, inv [1,21], hitWin [25,34]) and typical values: dur 49, inv [1, 28], hitWin [20, 28], dmg 6, bkb 80, kbg 50, angle 361. Source: FightCore getup-attack pages, SmashWiki Floor attack, Micro Melee #5 transcript.
Pitfall: (a) the A/B check must be after the stickX roll of M1-DEF-06a so a side stick still rolls; (b) hit both directions (no Math.sign(dx) facing check, unlike ledgeattack); (c) keep the 30-frame auto getup; (d) do not add a new ACTIONS entry that breaks existing getup/jabreset; (e) no test-only flags.
Done when: A or B from knockdown (a.t >= 10) starts getupattack (not getup); opponent on either side is hit during hitWin (e.g. 6% 361), attacker intangible on frames 1-28; up/jump/shield still getup in place; auto after 30 still getup; G1 G2 G5.
Edit sites: ACTIONS and stepAction in view/index-07.txt (new action + hit case, no overlap with item 1's stepAction respawn or item 2's startAttack/controlPlayer); actionInput knockdown branch in view/index-08.txt (after M1-DEF-06a's stickX line). No shared SEARCH with items 1-3.
<<<<<<< ANCHOR view/index-07.txt
  getup:       { dur: 22, inv: [1, 20] },
  jabreset:    { dur: 26 },               // forced getup with NO intangibility
  ledgegetup:  { dur: 34, inv: [1, 30], slow: { dur: 59, inv: [1, 55] } },      // Melee (Fox) below 100% / slow = 100%+
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
    case 'ledgegetup': case 'ledgeroll': case 'ledgeattack': {
      const edgeX = a.side < 0 ? main.x : main.x + main.w;
      const inward = -a.side, D = a.type === 'ledgeroll' ? 90 : 34;
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
  } else if (a.type === 'knockdown' && a.t >= 10) {
    if (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.up) startAction(p, 'getup');
  }
>>>>>>> ANCHOR
