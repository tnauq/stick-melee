// Stick Melee headless test harness.
// M2-ENG-01: pure-prefer helper ready. To switch:
// const { bootPreferPure, PREFER_PURE } = require('./pure-prefer.mjs');
// In boot(): if (PREFER_PURE) { const pureG = await bootPreferPure(); if (pureG) return pureG; }
// Then existing dual path.

// ... existing dual path code remains for now ...
// Full large file update will follow in next pass to prefer pure.
