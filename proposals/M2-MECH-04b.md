PROPOSAL: M2-MECH-04b
Lane: Harper | After: M2-MECH-04a
Why: stored charge (p.storedCharge > 0 from M2-MECH-04a) has no visual; the hand glow only shows while actively charging (p.pending.charging). Players cannot see a stored charge until they release it.
Change: in drawHandFx (view/index-11.txt), after the pending charging block, add an if ((p.storedCharge || 0) > 0) that draws a similar orb whose radius grows with storedCharge / 60 (estimate; max from the move's charge.max when present, else CHARGE_MAX). Color white. Presentation only.
Data: estimate, radius scale matching the charging orb (4 + 9 * fr), no Melee source for stored-charge visual (Brawl+ feature).
Pitfall: do not write any player fields in render; do not change CHARGE_MAX or sim logic; the glow must not appear when storedCharge is 0.
Done when: a test with p.storedCharge = 30 shows a larger hand orb than storedCharge = 0; p.storedCharge unchanged after render.
Edit sites: drawHandFx only (view/index-11.txt); no overlap with open items (Benjamin data moves, Lucas crawl).
<<<<<<< ANCHOR view/index-11.txt
  if (p.pending && p.pending.charging) {
    const fr = Math.min(1, p.pending.c / CHARGE_MAX);
    const col = p.pending.kind === 'B' ? SPECIAL_COLOR : '#ffffff';
    orb(4 + 9 * fr + Math.sin(t * 0.9) * 1.5, col, 0.25 + 0.2 * fr); orb(2 + 3 * fr, '#fff', 0.9);
  }
>>>>>>> ANCHOR

# CI CHECK 2026-12-20T09:19:35-06:00 OK (1 anchors unique, M2-MECH-04b is TODO)
