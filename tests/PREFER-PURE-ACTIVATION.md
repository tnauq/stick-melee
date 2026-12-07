# Prefer-pure activation (M2-ENG-01)

Full dual-path tests/sim.js is restored and verified (~421 KB, SHA 9fc7d9b).

## Careful activation (do not replace the large file)

The main harness (tests/sim.js) is CommonJS. pure-prefer.mjs is ESM.

Recommended safe approach:

1. At the top of tests/sim.js (after the initial requires), add a small async-aware wrapper or use dynamic import inside an async boot variant.
2. Prefer this pattern without rewriting the whole boot:

```js
// Near the existing boot function definition
async function tryPreferPure(viewW, viewH, opts) {
  try {
    const mod = await import('./pure-prefer.mjs');
    if (mod.PREFER_PURE) {
      const pureG = await mod.bootPreferPure(viewW, viewH, opts);
      if (pureG) return pureG;
    }
  } catch (e) {
    console.log('Prefer-pure skipped:', e.message);
  }
  return null;
}

// Then, optionally wrap the existing boot calls or the main runner to await tryPreferPure first.
// Keep the original boot() as the dual-path fallback until pure is sole-green.
```

3. Enhance pure-boot.mjs createPureContext to supply more of the g interface expected by the suite (opt, attacks, players, update that calls simStep, etc.).
4. Run the suite; only promote pure as default once it is fully green.
5. Dual path stays as temporary fallback.

Do not blank or shorten tests/sim.js.
