PROPOSAL: M3-SAVE-02b
Lane: Harper | After: none
Why: exportSave and importSave exist (M3-SAVE-02a) but no UI calls them. The KEYS screen (#controls) ends at ~356px of 375px on 667x375 after prior items; no room for a tall addition without risk of overflow.
Change: In the #controls overlay, after the existing Reset/Back row, add one row: <div class="row"><button id="c-save" style="min-width:120px">Save file</button><button id="c-load" style="min-width:120px">Load file</button></div>. Bind c-save to create a Blob of exportSave() and download as stick-melee-save.json (a.click() on a temporary <a>). Bind c-load to click a hidden <input type="file" accept=".json">; onchange FileReader.readAsText, if importSave would change settings then confirm('Overwrite current settings?'), call importSave(text) then location.reload().
Data: estimate (UI placement measured from current layout; no Melee equivalent).
Pitfall: Adding height that pushes content off-screen on 667x375 (G3 / tools/browser-check.js). Do not touch the title menu. Hidden input must not affect layout.
Done when: KEYS screen shows the two buttons; Save downloads a valid stick-melee-save.json; Load + confirm reloads with imported data; nothing off-screen at 667x375 and 844x390 in browser-check.js; existing KEYS tests pass.
Edit sites: HTML structure in view/index-01.txt (#controls close), bindTap calls near other c- bindings (likely view/index-12.txt or index-13.txt). No overlap with open Lucas item (audio) or Benjamin empty.
<<<<<<< ANCHOR view/index-01.txt
  <div class="row"><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
</div>
<div id="ui" class="hidden">
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-12.txt
function bindTap(id, fn) {
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T13:15:07-06:00 OK (2 anchors unique, M3-SAVE-02b is TODO)
# REVIEWED 2026-12-13T14:34-06:00 -> item 52 (buttons joined the Reset / Back row with min-width:0 instead of a new row (no room at 667x375); exact loadSaveText, confirm before importSave, warning text, input value cleared; section 260)
