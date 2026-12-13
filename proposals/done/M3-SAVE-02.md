PROPOSAL: M3-SAVE-02
Lane: Harper | After: none
Why: SAVE_KEYS lists settings / save / profiles but only settings is written; no way to export the whole save as a downloadable file or import one.
Change: Add exportSave() that builds {settings, save: localStorage.getItem(SAVE_KEYS.save), profiles: localStorage.getItem(SAVE_KEYS.profiles)}, creates a Blob, and triggers a download via a temporary <a>. Add importSave(text) that JSON.parses, runs sanitizeSettings on settings, writes the three keys, then location.reload(). Wire a title button or Controls row later.
Data: estimate; standard File/Blob download, no Melee source.
Pitfall: Keep the old-key migration in the existing load; do not write sm.save / sm.profiles until later parts fill them.
Done when: exportSave() produces a .json containing the current settings object; importing that JSON restores the same settings after reload (measure by comparing localStorage before/after a round-trip).
Edit sites: after saveSettings() in view/index-08.txt (new functions); title HTML in view/index-01.txt for a button if wanted.
<<<<<<< ANCHOR view/index-08.txt
function saveSettings() { try { localStorage.setItem(SAVE_KEYS.settings, JSON.stringify(settings)); if (localStorage.removeItem) localStorage.removeItem('stickMeleeSettings'); } catch (e) {} }   // M3-SAVE-01a
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
const SAVE_KEYS = { settings: 'sm.settings', save: 'sm.save', profiles: 'sm.profiles' };   // M3-SAVE-01a (exact); sm.save / sm.profiles are filled by later parts
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T05:15:24-06:00 OK (2 anchors unique, M3-SAVE-02 is TODO)
# REVIEWED 2026-12-13T08:55-06:00 -> item 48 (part a only: exportSave / importSave with app tag, sanitizeSettings, in-place settings replacement, no reload; the buttons are part b; section 255)
