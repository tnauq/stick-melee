ITEM: M3-SAVE-02a
CHANGELOG:
- Added exportSave() that returns a JSON string of app, version, settings, save and profiles (with safe localStorage reads)
- Added importSave(text) that validates, sanitizes settings in place, updates save/profiles keys, refreshes menu and returns true on success
- TODO: M3-SAVE-02a: exportSave and importSave exist; import of valid file replaces settings (sanitized) and save/profiles; bad input returns false and changes nothing
- Deviation: none
<<<<<<< SEARCH
function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a
=======
function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a
function exportSave() {   // M3-SAVE-02a
  let save = null, profiles = null;
  try { const s = localStorage.getItem(SAVE_KEYS.save); if (s) save = JSON.parse(s); } catch (e) {}
  try { const p = localStorage.getItem(SAVE_KEYS.profiles); if (p) profiles = JSON.parse(p); } catch (e) {}
  return JSON.stringify({ app: 'stick-melee', version: VERSION, settings, save, profiles });
}
function importSave(text) {   // M3-SAVE-02a
  let obj;
  try { obj = JSON.parse(text); } catch (e) { return false; }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.app !== 'stick-melee' || !obj.settings || typeof obj.settings !== 'object' || Array.isArray(obj.settings)) return false;
  const clean = sanitizeSettings(obj.settings);
  for (const k of Object.keys(settings)) delete settings[k];
  Object.assign(settings, clean);
  saveSettings();
  for (const k of ['save', 'profiles']) {
    try {
      if (obj[k] != null) localStorage.setItem(SAVE_KEYS[k], JSON.stringify(obj[k]));
      else localStorage.removeItem(SAVE_KEYS[k]);
    } catch (e) {}
  }
  refreshMenu();
  return true;
}
>>>>>>> REPLACE
