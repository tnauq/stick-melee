ITEM: M2-MECH-04a
CHANGELOG:
- Added chargeStoreStart helper and chargeStore field for storing special charges
- Charge builds while special held (or on B press for store moves), stores on shield/jump/air or full charge
- Full charge or B with stored fires at scaled damage; nspecial test case uses max 60
- TODO: M2-MECH-04a: a held special charges to 100 in ~200 updates, decays to 0 in ~500; a full-charge special triggers a stronger effect when released
- Deviation: none
<<<<<<< SEARCH
function endAttack(p) { p.attackFrame = 0; p.attackType = null;
=======
function chargeStoreStart(p, type) {   // M2-MECH-04a (exact name): after startAttack: a charge-storing special fires a stored charge, else (on the ground) charges from its chargeFrame
  const d = p.attackType === type ? atkData(p) : null, C = d && d.charge;
  if (!C || !C.store) return;
  if ((p.storedCharge || 0) > 0) { p.chargeMult = 1 + CHARGE_BONUS * Math.min(p.storedCharge, C.max) / C.max; p.attackFrame = d.chargeFrame; p.storedCharge = 0; }
  else if (p.onGround) p.chargeStore = true;
}
function endAttack(p) { p.chargeStore = false; p.attackFrame = 0; p.attackType = null;
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (p.smashHold && p.attackFrame > 0) {
=======
    if (p.chargeStore && p.attackFrame >= atkData(p).chargeFrame) { const type = p.attackType, max = atkData(p).charge.max; endAttack(p); p.pending = { kind: 'B', t: HEAVY_HOLD, lock: { up: false, down: false, move: 0 }, charging: true, type, heavy: false, c: 0, store: max }; }   // M2-MECH-04a: the charge holds at chargeFrame (B need not be held)
    if (p.smashHold && p.attackFrame > 0) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  // Helpless (after up-B or air dodge): drift only until you land or grab the ledge.
=======
  if (p.pending && p.pending.store && (inp.shield || inp.jumpPressed || !p.onGround)) { p.storedCharge = Math.min(p.pending.c, p.pending.store); p.pending = null; }   // M2-MECH-04a: shield / jump / leaving the ground store the charge; the shield, roll, spot dodge or jump below then starts this update
  // Helpless (after up-B or air dodge): drift only until you land or grab the ledge.
>>>>>>> REPLACE
<<<<<<< SEARCH
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;
=======
      chargeStoreStart(p, type);   // M2-MECH-04a
      p.smashHold = p.attackType === type && /smash$/.test(type) && !!atkData(p).chargeFrame;
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.pending = null; startAttack(p, type, heavy);
=======
        p.pending = null; startAttack(p, type, heavy); chargeStoreStart(p, type);   // M2-MECH-04a: a touch tap too
>>>>>>> REPLACE
<<<<<<< SEARCH
      const release = settings.chargeToggle && !isCpu(p) ?
=======
      if (P.store && P.c >= P.store) { p.storedCharge = P.store; p.pending = null; return; }   // M2-MECH-04a: a full charge stores itself and frees the player
      const release = P.store ? inp.specialPressed : settings.chargeToggle && !isCpu(p) ?
>>>>>>> REPLACE
<<<<<<< SEARCH
        const mult = 1 + CHARGE_BONUS * Math.min(P.c, CHARGE_MAX) / CHARGE_MAX;
=======
        const mult = 1 + CHARGE_BONUS * Math.min(P.c, P.store || CHARGE_MAX) / (P.store || CHARGE_MAX);   // M2-MECH-04a: a storing charge uses its own max
>>>>>>> REPLACE
