PROPOSAL: M1-ATK-02b
Lane: Benjamin | After: M1-ATK-02a
Why: After jab2 (M1-ATK-02a), no further chain: Stick/Brick/Zip have no jab3 or rapid jab. Melee: A A A = jab1 jab2 rapid (or finisher for some); rapid hits every 3 frames while A held, ends 6 frames after release.
Change: Per fighter in FIGHTERS.moves or attacks: Stick jab3/rapid, Brick jab3 finisher, Zip rapid. In controlPlayer, after jab2 window, if jabNext and held A, start rapid or jab3. Add attacks.jab3 / rapid entries with hitboxes. Rapid: multi-hit every 3 frames, cancel on release +6.
Data: Melee rapid jab (SmashWiki): hits every 3 frames, ends after release. estimate: startup 2, active 1, recovery 2 per hit, dmg 1-2 per hit, end 6 after release (source: common Melee knowledge; no exact per-character found for Stick-like).
Pitfall: Do not break existing jab/jab2 chain; rapid must not start from single press; clear jabNext on new move; per-fighter differences must not share SEARCH with ATK-02a.
Done when: After jab2, holding A starts rapid (hits every 3f) or jab3 finisher for Brick; release ends after 6f; 3 fighters behave differently; M1-ATK-02a tests still pass.
Edit sites: controlPlayer jab chain block (view/index-06.txt, after ATK-02a), attacks table (view/index-02.txt). After M1-ATK-02a so SEARCH against post-chain code.
<<<<<<< ANCHOR view/index-06.txt
      if (p.attackType === 'jab' && p.attackFrame > 0 && p.onGround) {   // M1-ATK-02a: jab 1 -> jab 2 (window: estimate, GDD deviations)
        const J = atkData(p);
        if (inp.attackPressed && !inp.up && !inp.down && !inp.move && p.attackFrame >= J.startup) p.jabNext = true;   // a neutral A from jab 1's last startup frame on
        if (p.jabNext && p.attackFrame > J.startup + J.active) { p.attackFrame = 0; p.attackType = null; p.heavy = false; startAttack(p, 'jab2'); }   // comes out on jab 1's first recovery frame
      }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-02.txt
  jab: { startup: 2, active: 2, recovery: 4, dmg: 5, bkb: 10, kbg: 50, angle: 361 },  // tighter
  jab2: { startup: 3, active: 2, recovery: 6, dmg: 6, bkb: 12, kbg: 60, angle: 361 },
>>>>>>> ANCHOR
