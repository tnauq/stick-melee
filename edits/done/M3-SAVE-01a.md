ITEM: M3-SAVE-01a
CHANGELOG:
- Added SAVE_KEYS constants for sm.settings / sm.save / sm.profiles
- Load falls back to old stickMeleeSettings key and migrates on save
- saveSettings writes to new key and removes the old one
- TODO: M3-SAVE-01a: settings under sm.settings, old key migrated, sm.save/sm.profiles untouched
- Deviation: none
<<<<<<< SEARCH
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };
=======
const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };
>>>>>>> REPLACE
<<<<<<< SEARCH
  const parsed = JSON.parse(localStorage.getItem('stickMeleeSettings') || '{}');
=======
  const parsed = JSON.parse(localStorage.getItem(SAVE_KEYS.settings) || localStorage.getItem('stickMeleeSettings') || '{}');   // M3-SAVE-01a: the old key is read when the new one is missing; the next save migrates it
>>>>>>> REPLACE
<<<<<<< SEARCH
function saveSettings() { try { localStorage.setItem('stickMeleeSettings', JSON.stringify(settings)); } catch (e) {} }
=======
function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a
>>>>>>> REPLACE
