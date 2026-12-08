// Pure-preferring boot helper for harness switch (M2-ENG-01)
// Use this to prefer pure path; dual is temporary fallback.
import { pureBoot } from './pure-boot.mjs';

export const PREFER_PURE = false; // temporarily dual-only until pure is sole-green

export async function bootPreferPure(viewW = 1280, viewH = 720, opts = {}) {
  if (PREFER_PURE) {
    try {
      const pure = await pureBoot();
      // Wrap to match expected g interface
      return {
        ...pure,
        players: pure.players || pure.globals.players,
        keys: pure.globals.keys,
        update: pure.update,
        startAttack: pure.startAttack,
        startMatch: pure.startMatch,
        setCpu: pure.setCpu,
        state: pure.state || (() => 'playing'),
        // Add stubs for full suite compatibility if needed
        opt: (name) => pure.sim[name] || undefined,
        attacks: pure.attacks
      };
    } catch (e) {
      console.log('Pure boot failed, falling back to dual:', e.message);
    }
  }
  // Dual fallback would be called by the main harness
  return null;
}
