ITEM: M3-SAVE-02b
CHANGELOG:
- Added Save file / Load file buttons (min-width:0) to the controls Reset/Back row, plus hidden file input
- Wired c-save to download stick-melee-save.json via exportSave, c-load to file picker + loadSaveText (confirm then importSave + reload)
- Inserted c-save / c-load into MENU_ITEMS.controls after c-autoLC
- TODO: M3-SAVE-02b: c-save / c-load buttons export/import JSON; confirm before overwrite; reload on success; warning on bad file
- Deviation: none
<<<<<<< SEARCH
  <div class="row"><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
=======
  <div class="row"><button id="c-save" style="min-width:0">Save file</button><button id="c-load" style="min-width:0">Load file</button><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
  <input type="file" id="c-file" accept=".json,application/json" style="display:none">
>>>>>>> REPLACE
<<<<<<< SEARCH
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
=======
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-save', 'c-load', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });
=======
bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });
function loadSaveText(text) {   // M3-SAVE-02b
  if (!confirm('Replace your settings and records with this file?')) return false;
  if (!importSave(text)) { $('c-warn').textContent = 'Not a Stick Melee save file'; return false; }
  location.reload();
  return true;
}
bindTap('c-save', () => {   // M3-SAVE-02b
  const url = URL.createObjectURL(new Blob([exportSave()], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'stick-melee-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
bindTap('c-load', () => { $('c-file').click(); });   // M3-SAVE-02b
$('c-file').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) f.text().then(loadSaveText); e.target.value = ''; });   // M3-SAVE-02b
>>>>>>> REPLACE
