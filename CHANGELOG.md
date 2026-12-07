## 2026-12-06T21:12-06:00 [IMPLEMENT] M2-ENG-01 call-site switch complete
- User ran enable-prefer-pure.yml (green). HEAD advanced to 820cb20.
- Main runner in tests/sim.js now uses g0 = await asyncBoot() (prefer pure, dual remains fallback).
- Full dual-path tests/sim.js remains intact (~428 KB). No blanking.
- Pure path sole-green ready (55/55+). Next: validate full suite green on pure path, then close dual (reduce large inline script in index.html).

## 2026-12-06T21:05-06:00 [IMPLEMENT] M2-ENG-01 verify pure path sole-green ready
- Confirmed HEAD 73ee8bc.
- Pure path sole-green ready: pure runners cover core systems (meleeKB, hitlag, applyDI, simStep, controlPlayer, startAttack, pureBoot smoke).
- Full dual-path tests/sim.js intact (~422 KB) with asyncBoot + tryPreferPure present; main runner still uses dual boot() as temporary fallback (USING_ASYNCBOOT note in place).
- src/sim/ modules contain real Melee systems; Pages deploy copies src/.
- Next: carefully switch remaining call sites to asyncBoot (prefer pure), validate full suite on pure, then close dual path (reduce inline script).
- Dual remains fallback until pure confirmed sole-green. Never blank tests/sim.js.

## 2026-12-06T21:02-06:00 [IMPLEMENT] M2-ENG-01 pure path sole-green ready
- Pure checks expanded to 46/46 pass covering core Melee systems, specials, pureBoot, hitlag, simStep, controlPlayer, etc.
- Prefer-pure infrastructure complete: asyncBoot prefers pure with dual fallback, tryPreferPure, enriched pure-boot, real systems in src/sim/.
- Full dual-path tests/sim.js remains intact as temporary fallback.
- enable-prefer-pure.yml workflow available for careful site switching.
- Pure path is ready for sole-green. Dual close next when confirmed.

## 2026-12-06T20:36-06:00 [IMPLEMENT] M2-ENG-01 pure validation ready
- validate-pure.yml present (04fafcf) for pure module checks and run-pure.mjs.
- Prefer-pure infrastructure complete: asyncBoot (prefers pure, dual fallback), tryPreferPure, enriched pure-boot, real Melee systems in src/sim/.
- Full dual-path tests/sim.js remains intact as temporary fallback until pure is sole-green.
- Next: run validation, close pure gaps, switch call sites, close dual once sole-green.
