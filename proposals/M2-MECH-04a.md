PROPOSAL: M2-MECH-04a
Lane: Harper | After: none
Why: specials charge only while held this use (p.pending.kind === 'B', P.c up to CHARGE_MAX in controlPlayer); no stored charge across uses. Shield-cancel loses the charge. ROADMAP M1-ATK-16 wants charge storage as data.
Change: add charge: { max: 60, store: true } on a special in SPECIAL_MOVES or atkData. On charge end (release or shield cancel), if store, save p.storedCharge = Math.min(P.c, CHARGE_MAX) / CHARGE_MAX. On next start of that special, if stored, set P.c = Math.floor(p.storedCharge * CHARGE_MAX), clear stored. Test special added by test (as M2-MECH-02) charges to half, shield-cancels, next use starts at half.
Data: Melee charge is per-use (SmashWiki Charge attacks); estimate for storage from ROADMAP M1-ATK-16 done-when (charge to half, shield-cancel, next starts at half).
Pitfall: do not apply stored to smashes (A kind); only B specials with the field. Stored must not affect current charge mult formula.
Done when: test special: charge 30f, shield-cancel (no attack), next special starts with c=30 (mult ~1.183), fires at full if held to 60.
Edit sites: controlPlayer pending block (view/index-06.txt), startAttack or atkData (index-06/04), SPECIAL_MOVES if needed (index-04). No overlap with open items (items ride platforms, pad deadzone).
<<<<<<< ANCHOR view/index-06.txt
    if (!P.charging) {
      if (!held) {
        const [type, heavy] = atkRoute(p, inp, P.kind, false);
        p.pending = null; startAttack(p, type, heavy);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-07.txt
const CHARGE_MAX = 60, CHARGE_HOLD = 0, CHARGE_BONUS = 0.367; // Melee: full charge = 1.367x damage, up to 60 frames
>>>>>>> ANCHOR

# CI CHECK 2026-12-19T19:16:07-06:00 OK (2 anchors unique, M2-MECH-04a is TODO)
