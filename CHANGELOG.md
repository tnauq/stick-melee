## 2026-12-06T21:18-06:00 [IMPLEMENT] M2-ENG-01 call-site switch clean and green
- User ran fix-asyncboot.yml (green). HEAD advanced to dc9f20f.
- Main runner try/catch around g0 = await asyncBoot() is now clean and properly formatted.
- Full dual-path tests/sim.js remains intact (~428 KB). No blanking.
- Pure path sole-green ready. Dual remains temporary fallback.
- Next: validate full suite green on pure path, then close dual (reduce large inline script in index.html).

## 2026-12-06T21:12-06:00 [IMPLEMENT] M2-ENG-01 call-site switch complete
- User ran enable-prefer-pure.yml (green). HEAD advanced to 820cb20.
- Main runner in tests/sim.js now uses g0 = await asyncBoot() (prefer pure, dual remains fallback).
- Full dual-path tests/sim.js remains intact (~428 KB). No blanking.
- Pure path sole-green ready (55/55+). Next: validate full suite green on pure path, then close dual (reduce large inline script in index.html).
