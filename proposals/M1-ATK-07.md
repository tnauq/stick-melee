PROPOSAL: M1-ATK-07
Lane: Benjamin | After: none
Why: In controlPlayer (view/index-06.txt) smash charge starts after HEAVY_HOLD and then on release calls startAttack which sets attackFrame=1, so full startup plays after charge. Melee freezes animation on a chargeFrame during the hold, then continues remaining startup on release.
Change: Add chargeFrame: 4 to fsmash/usmash/dsmash in attacks (estimate half startup). In the charging release block, pass the charge time so startAttack can set attackFrame = chargeFrame instead of 1, then on release the remaining frames play (startup continues from chargeFrame). Add comment.
Data: chargeFrame 4 estimate (fsmash startup 7; common hold frames around early active or mid-startup; owner decision 27).
Pitfall: Do not skip the pre-chargeFrame startup entirely; the freeze is only during the pending charge. attackFrame must still advance normally after start. Do not affect non-smash or air charges.
Done when: fsmash released after 20 charge frames hits on frame chargeFrame + 20 + (startup - chargeFrame). Uncharged smash startup unchanged. Existing charge mult still applies.
Edit sites: view/index-02.txt attacks definition; view/index-06.txt charging release in controlPlayer; possibly startAttack in view/index-05.txt. No overlap with current REVIEW (no items assigned).
<<<<<<< ANCHOR view/index-02.txt
  fsmash: { startup: 7, active: 4, recovery: 16, dmg: 18, bkb: 25, kbg: 95, angle: 40 },
  usmash: { startup: 6, active: 4, recovery: 14, dmg: 15, bkb: 32, kbg: 97, angle: 85 },
  dsmash: { startup: 6, active: 4, recovery: 16, dmg: 14, bkb: 30, kbg: 95, angle: 20 }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
    } else {
      P.c++;
      if (P.c === CHARGE_MAX) { p.twinkle = 30; emit('sfx', 'twinkle'); }
      if (!held || P.c >= CHARGE_MAX + CHARGE_HOLD || !p.onGround) {
        const mult = 1 + CHARGE_BONUS * Math.min(P.c, CHARGE_MAX) / CHARGE_MAX;
        p.pending = null;
        startAttack(p, P.type, P.heavy, mult);
      }
    }
>>>>>>> ANCHOR
