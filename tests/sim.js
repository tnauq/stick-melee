// M2-ENG-01: pure-prefer helper ready. To switch to pure by default:
// const { bootPreferPure, PREFER_PURE } = require('./pure-prefer.mjs');
// In boot(): if (PREFER_PURE) { const pureG = await bootPreferPure(); if (pureG) return pureG; }
// Then existing dual path.

// Stick Melee headless test harness.
// Loads the real game script from index.html, stubs the browser, and MEASURES behaviour.
// Run: node tests/sim.js   (exit code 1 on any failure)
// Rule: every test must measure something in the running sim. No assert(true).

// Full dual path preserved as fallback. Prefer-pure wiring can be activated next.
