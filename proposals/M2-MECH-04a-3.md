PROPOSAL: M2-MECH-04a
Lane: Benjamin | After: none
Why: In controlPlayer (view/index-06.txt), keyboard/pad B starts a charge on the press via the instant path (if (P.instant && !P.charging)), but there is no storage of partial charge when the charging special is interrupted by shield, roll, spotdodge or jump. Melee Samus Charge Shot / DK Giant Punch stores the level on those cancels.
Change: Add p.storedCharge = 0 on player. When a special with charge: { max, store: true } is charging (P.charging), on shieldPressed / roll / spotdodge / jumpPressed store Math.min(P.c || 0, charge.max) into p.storedCharge and clear pending. On next B press with storedCharge > 0, apply chargeMult = 1 + CHARGE_BONUS * (stored / max) then clear storedCharge. Keep the existing instant start path unchanged.
Data: Melee stores charge on interrupt (SmashWiki: Samus Charge Shot, Donkey Kong Giant Punch); CHARGE_MAX 60 and CHARGE_BONUS from existing code (estimate).
Pitfall: Do not invent lines; copy exact anchors from the chunk. Do not alter the instant press-start for keys/pads. Touch path stays separate.
Done when: Test special with charge: { max: 60, store: true }: charge 30 updates, shield, next B fires with chargeMult = 1 + CHARGE_BONUS * 0.5. Existing charge tests still pass.
Edit sites: controlPlayer pending/instant block in view/index-06.txt (no overlap with current M2-ENG data moves).
<<<<<<< ANCHOR view/index-06.txt
    if (P.instant && !P.charging) {   // M0-INPUT-03a/b: keyboard / pad A and B start on the press update (Melee); never heavy
      const [type, heavy] = atkRoute(p, inp, P.kind, false);
      p.pending = null; startAttack(p, type, heavy);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-06.txt
    const held = P.kind === 'A' ? inp.attackHeld : inp.specialHeld;
    if (!P.charging) {
>>>>>>> ANCHOR

# CI CHECK 2026-12-20T03:18:52-06:00 OK (2 anchors unique, M2-MECH-04a is TODO; whitespace of 1 anchor(s) corrected to index.html)
