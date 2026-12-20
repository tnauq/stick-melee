ITEM: M3-UI-08c
CHANGELOG:
- Add keyboard tester line (#c-keytest) on KEYS screen showing bound actions of held keys
- TODO: M3-UI-08c: keyboard tester shows Keys: - / attack / right attack / right / - ; 2P set Keys: left attack; capture does not hold the key
- Deviation: none
<<<<<<< SEARCH
  <div class="desc" id="c-padtest"></div>
=======
  <div class="desc" id="c-padtest"></div>
  <div class="desc" id="c-keytest"></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('c-warn').textContent =
=======
  showKeyTest();   // M3-UI-08c
  $('c-warn').textContent =
>>>>>>> REPLACE
<<<<<<< SEARCH
function pollPadButtons() {
=======
function keyTestText() {   // M3-UI-08c (exact name): the bound action of every key held now, in the set the KEYS screen edits (Pad set: the 1P keys)
  const km = activeKeymap(bindSet === 'pad' ? '1p' : bindSet), acts = BIND_ACTIONS.filter(a => (km[a] || []).some(k => keys[k]));
  return 'Keys: ' + (acts.length ? acts.join(' ') : '-');
}
function showKeyTest() { const el = document.getElementById('c-keytest'); if (el) el.textContent = keyTestText(); }   // M3-UI-08c
function pollPadButtons() {
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCapture = null; refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels
=======
    if (!bindCapture && e.code !== 'Escape') { keys[e.code] = true; showKeyTest(); }   // M3-UI-08c: the keyboard tester sees held keys (not a key being captured, never Escape)
    if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCapture = null; refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels
>>>>>>> REPLACE
<<<<<<< SEARCH
document.addEventListener('keyup', e => { keys[e.code] = false; });
=======
document.addEventListener('keyup', e => { keys[e.code] = false; if (controlsOpen) showKeyTest(); });   // M3-UI-08c
>>>>>>> REPLACE
