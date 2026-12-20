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
# REJECTED 2026-12-19T20:50-06:00 by reviewer: wrong at its core. (1) Keyboard and pad B start on the press (controlPlayer's `if (P.instant && !P.charging)` branch, M0-INPUT-03b), so the `P.charging` / `P.c` path the draft stores from runs only for touch: on keys and pads no special would ever charge. (2) There is no shield cancel to store on: `p.shielding = !!inp.shield && ... && !p.pending` keeps a pending charge from shielding at all. (3) No SEARCH / REPLACE blocks and no test numbers beyond the done-when. Redraft (REVIEW.md "Next for Harper" 1): model Melee Samus / DK neutral-B (B starts the charge without holding; shield / roll / spot dodge / jump store and end it; full charge stores and ends it; B fires at the stored level), say where the stored level lives and which lines start / stop the charge, with blocks quoted from the chunks.
