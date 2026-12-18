ITEM: M3-SAVE-01c
CHANGELOG:
- sanitizeProfiles: validates and sanitizes up to 10 unique named profiles from sm.profiles
- writeProfiles: persists profiles to localStorage
- importSave: loads profiles from imported data
- TODO: M3-SAVE-01c: player profiles in sm.profiles, the data layer
- Deviation: none
<<<<<<< SEARCH
function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }
=======
function writeSave() { try { localStorage.setItem(SAVE_KEYS.save, JSON.stringify(saveData)); storageFull = false; } catch (e) { storageFull = true; } }
const PROFILE_MAX = 10;   // M3-SAVE-01c (exact): named player profiles kept in sm.profiles
function sanitizeProfiles(raw) {   // M3-SAVE-01c (exact name): [{ name, fighter, bindings }], at most PROFILE_MAX, names unique
  const out = []; if (!Array.isArray(raw)) return out;
  for (const r of raw) {
    if (out.length >= PROFILE_MAX) break;
    const name = r && typeof r.name === 'string' ? r.name.trim().toUpperCase() : '';
    if (!/^[A-Z0-9 ]{1,8}$/.test(name) || out.some(o => o.name === name)) continue;
    out.push({ name, fighter: FIGHTER_KEYS.includes(r.fighter) ? r.fighter : 'stick', bindings: sanitizeSettings({ bindings: r.bindings }).bindings || {} });
  }
  return out;
}
let profiles = [];   // M3-SAVE-01c (exact name)
try { profiles = sanitizeProfiles(JSON.parse(localStorage.getItem(SAVE_KEYS.profiles) || 'null')); } catch (e) {}
function writeProfiles() { try { localStorage.setItem(SAVE_KEYS.profiles, JSON.stringify(profiles)); storageFull = false; } catch (e) { storageFull = true; } }   // M3-SAVE-01c (exact name)
>>>>>>> REPLACE
<<<<<<< SEARCH
  refreshMenu();
  return true;
}
=======
  profiles = sanitizeProfiles(obj.profiles);   // M3-SAVE-01c
  refreshMenu();
  return true;
}
>>>>>>> REPLACE
