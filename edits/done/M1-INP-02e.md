ITEM: M1-INP-02e
CHANGELOG:
- added 'pad' to BIND_SETS so Controls screen has a Pad set
- bindingConflicts uses activePadMap and PAD_BIND_ACTIONS for the Pad set
- refreshControls hides non-pad actions and shows pad-specific capture text
- pollPadButtons captures pad buttons during bindCapture on Pad set (ignores 6/7/9, requires release first, Start cancels)
- MENU_ITEMS.controls includes the 4 pad-bindable rows
- keydown ignores keyboard binds for Pad set except Escape
- TODO: M1-INP-02e: "Pad" set with only the 4 rows, MENU_ITEMS.controls has them; held A does not bind, button 3 -> attack [3], label "attack: 3"; Start cancels without a match; 6 / 7 ignored, 4 -> grab; keys do not bind a pad row, Escape cancels; attack + special on 3 = conflict; survives a reload; 1P set shows every row
- Deviation: none
<<<<<<< SEARCH
const BIND_SETS = ['1p', '2p0', '2p1'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)' }; let bindSet = '1p', bindCapture = null, controlsOpen = false;
=======
const BIND_SETS = ['1p', '2p0', '2p1', 'pad'], BIND_SET_NAMES = { '1p': '1P keyboard', '2p0': 'P1 (2P)', '2p1': 'P2 (2P)', pad: 'Pad' }; let bindSet = '1p', bindCapture = null, controlsOpen = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
  const km = activeKeymap(set);
  const byKey = {};
  for (const a of BIND_ACTIONS) for (const k of (km[a] || [])) {
=======
  const km = set === 'pad' ? activePadMap() : activeKeymap(set);   // M1-INP-02e: the Pad set checks pad buttons
  const byKey = {};
  for (const a of (set === 'pad' ? PAD_BIND_ACTIONS : BIND_ACTIONS)) for (const k of (km[a] || [])) {
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (el) el.textContent = bindCapture === a ? a + ': press a key (Esc cancels)' : a + ': ' + ((activeKeymap(bindSet)[a] || []).join(' ') || '-');
=======
    const pad = bindSet === 'pad', use = !pad || PAD_BIND_ACTIONS.includes(a);   // M1-INP-02e: the Pad set shows only the pad-bindable rows
    if (el && el.classList) el.classList.toggle('hidden', !use);
    if (el && use) el.textContent = bindCapture === a ? a + (pad ? ': press a pad button (Start cancels)' : ': press a key (Esc cancels)') : a + ': ' + (((pad ? activePadMap() : activeKeymap(bindSet))[a] || []).join(' ') || '-');
>>>>>>> REPLACE
<<<<<<< SEARCH
let prevStart = false;
function pollPadButtons() {
=======
let prevStart = false, padCapArmed = false;   // M1-INP-02e: padCapArmed = every pad button was up since the capture began
function pollPadButtons() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (start && !prevStart) {
=======
  if (controlsOpen && bindCapture && bindSet === 'pad') {   // M1-INP-02e: pad button capture; the menu does not move meanwhile
    let hit = -1, any = false;
    for (let i = 0; i < (pads ? pads.length : 0); i++) { const gp = pads[i]; if (!gp || !gp.buttons) continue;
      for (let j = 0; j < Math.min(16, gp.buttons.length); j++) { const bj = gp.buttons[j]; if (bj && (bj.pressed || (bj.value || 0) > STICK.button)) { any = true; if (hit < 0 && j !== 6 && j !== 7 && j !== 9) hit = j; } } }
    if (!padCapArmed) padCapArmed = !any;   // the A press that opened the capture must be released first
    else if (start && !prevStart) { bindCapture = null; refreshControls(); }   // Start cancels
    else if (hit >= 0) { settings.bindings = settings.bindings || {}; settings.bindings.pad = Object.assign({}, settings.bindings.pad, { [bindCapture]: [hit] }); saveSettings(); bindCapture = null; refreshControls(); }
    prevStart = start; prevNav = { up: true, down: true, a: true, b: true }; return;   // a button still held after the capture is not a new menu press
  }
  padCapArmed = false;
  if (start && !prevStart && !controlsOpen) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  controls: ['c-set', 'c-reset', 'c-back'],
=======
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (bindCapture) { if (e.code !== 'Escape') {
=======
    if (bindCapture && bindSet === 'pad') { if (e.code === 'Escape') { bindCapture = null; refreshControls(); } }   // M1-INP-02e: a pad row waits for a pad button; only Escape cancels
    else if (bindCapture) { if (e.code !== 'Escape') {
>>>>>>> REPLACE
