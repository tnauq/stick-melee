PROPOSAL: M2-MECH-04a
Lane: Harper | After: none
Why: specials do not store charge across uses. Keyboard/pad B starts on the press (controlPlayer if (P.instant && !P.charging)), so pending.charging path is touch-only. Shield cannot cancel a pending charge (p.shielding = ... && !p.pending). ROADMAP M2-MECH-04 wants stored charge like Melee Samus/DK neutral-B.
Change: add charge: { max: 60, store: true } on a special (test adds it). B press starts charge (no hold needed). During charge, shield/roll/spotdodge/jump or full charge stores the level in p.storedCharge (0-1) and ends the charge without attacking. Next B on that special fires with chargeMult = 1 + CHARGE_BONUS * stored, then clears stored. Stored lives on the player object.
Data: Melee Samus Charge Shot / DK Giant Punch (SmashWiki): B starts charge, release or special cancel stores, B fires at stored level. Estimate max 60f from existing CHARGE_MAX.
Pitfall: do not let stored affect smash charges (A); only specials with the field. Instant start must still allow direction lock for side/up/down B. Full charge auto-stores and ends.
Done when: test special with charge store: press B (starts charge), hold 30 updates, shield (stores ~0.5, no attack), next B fires with chargeMult ~1.183, no residual stored. 600-update CPU match finite. Sections 19/75 unchanged.
Edit sites: controlPlayer pending/instantB branch (view/index-06.txt), startAttack chargeMult (index-06), CHARGE_MAX (index-07). No overlap with open data-move items.
<<<<<<< ANCHOR view/index-06.txt
    if (P.instant && !P.charging) {
      // start on press for keys/pads
      const [type, heavy] = atkRoute(p, inp, P.kind, false);
      p.pending = null; startAttack(p, type, heavy);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; // Melee: full charge = 1.367x damage, up to 60 frames
>>>>>>> ANCHOR
