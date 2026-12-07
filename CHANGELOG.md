## 2026-12-06T21:30-06:00 [IMPLEMENT] M2-ENG-01 browser switched to pure modules only
- User ran fixed remove-inline-script.yml (green). HEAD advanced to ff9aafc.
- Large inline script removed (2951 lines deleted).
- index.html now loads only <script type="module" src="src/main.js"></script>.
- Pure path is sole in the browser. Dual tests/sim.js remains intact as temporary harness fallback.
- Pure is 55/55. Call-site switch complete.
- Dual close for the browser is done.
