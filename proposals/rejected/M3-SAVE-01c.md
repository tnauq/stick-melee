PROPOSAL: M3-SAVE-01c
Lane: Harper | After: none
Why: writeSave() in view/index-08.txt does an immediate localStorage.setItem on every call (no debounce); sanitizeSave forces v:1 but has no migration path from a raw v:1 object to a later version. ROADMAP M3-SAVE-01 leftover: debounced writes (at most one write per N ms, flushed at match end) and a tested migration of a v:1 save.
Change: add a debounce timer (e.g. 500 ms) around writeSave so rapid calls coalesce; on sanitizeSave / load, if raw.v === 1, run a migrateV1ToV2 that adds any new fields with defaults and sets v:2. Flush pending write on match end / page hide.
Data: debounce 500 ms (estimate: enough to coalesce UI clicks without noticeable lag; Melee has no equivalent). Migration is additive only.
Pitfall: do not lose data on migration; keep try/catch; do not write during a test that expects no storage side-effects.
Done when: a test calls writeSave 10 times in <100 ms and sees exactly 1 localStorage write; a v:1 raw object is migrated to v:2 with all old fields preserved and new fields zeroed.
Edit sites: writeSave, sanitizeSave, and a new flushSave in view/index-08.txt (no other open item touches them).
<<<<<<< ANCHOR view/index-08.txt
function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
function sanitizeSave(raw) {   // M3-SAVE-01b
  const zero = () => { const o = {}; for (const k of FIGHTER_KEYS) o[k] = 0; return o; };
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T17:17:28-06:00 OK (2 anchors unique, M3-SAVE-01c is TODO)
# REJECTED 2026-12-17T20:55-06:00 by reviewer: writeSave() is called once per game over (showOver), so a debounce around it coalesces nothing and the proposed test (10 writeSave calls in < 100 ms) measures a call pattern the game never makes; the frequent writer is saveSettings() (every menu tap). A v1 -> v2 migrateV1ToV2 with no v2 format change is invented churn: the migration test belongs to the first part that changes the save format (profiles, sm.profiles). Redraft only if asked in Next for Harper.
