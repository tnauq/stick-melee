# Pure Module Harness Integration (M2-ENG-01)

## Current Status
- Pure path core systems are real and integrated (applyHit full Melee, simStep with ledge + hit resolution + stepAction, cpuThink, controlPlayer, actions).
- tests/pure-prefer.mjs provides bootPreferPure() that prefers pureBoot with dual fallback.
- tests/sim.js is still dual-path by default (evaluates index.html inline).

## Next Step to Switch Harness
In tests/sim.js, near the top of the boot() function, add:

```js
const { bootPreferPure, PREFER_PURE } = require('./pure-prefer.mjs'); // or import if ESM

async function boot(...) {
  if (PREFER_PURE) {
    const pureG = await bootPreferPure();
    if (pureG) return pureG;
  }
  // existing dual path code
}
```

Then validate the suite is green on pure, and remove the dual path once sole green.

Dual path remains temporary fallback.
