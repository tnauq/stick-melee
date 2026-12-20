PROPOSAL: M2-MECH-04a
Lane: Benjamin | After: none
Why: keyboard/pad B starts charge on press (if (P.instant && !P.charging) in controlPlayer), so P.charging path is touch-only; nothing cancels pending charge with shield. Melee Samus/DK neutral-B: B starts charge (no hold), shield/roll/spotdodge/jump stores level and ends it, full charge stores and ends, B again fires at stored level. Need charge: { max, store: true } on specials, stored level on player field.
Change: add charge storage: on charge end (shield etc or full), if store, save chargeMult to p.storedCharge; next B uses it and clears. Test special with charge: { max: 60, store: true }.
Data: Melee charge max 60 frames, full x1.367 (CHARGE_BONUS); estimate stored as 1 + CHARGE_BONUS * (frames/max).
Pitfall: don't change existing non-store charges; keyboard starts on press so storage path must handle instant too.
Done when: charge 30 updates, shield, next B fires with chargeMult 1 + CHARGE_BONUS * 0.5; existing charge tests pass.
Edit sites: controlPlayer charge branch (view/index-05 or 06), applyHit or startAttack for stored.
<<<<<<< ANCHOR view/index-05.txt
    if (P.instant && !P.charging) { // M0-INPUT-03a/b...
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
  if (p.pending && p.pending.charging) {
>>>>>>> ANCHOR
