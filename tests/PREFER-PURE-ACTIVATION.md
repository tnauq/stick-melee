# Prefer-pure activation

Full dual-path tests/sim.js is restored and verified.

To activate:

In tests/sim.js, near the top of the boot function or in the main runner:

```js
const { bootPreferPure, PREFER_PURE } = require('./pure-prefer.mjs');

// Inside boot() or before tests start:
if (PREFER_PURE) {
  const pureG = await bootPreferPure();
  if (pureG) {
    // use pureG as the game instance
    return pureG;
  }
}
// existing dual path continues as fallback
```

Dual path remains the temporary fallback until pure is the sole green path.
