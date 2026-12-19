ITEM: M3-UI-08a
CHANGELOG:
- Added live pad tester readout (c-padtest) on the KEYS screen, updated by pollPadButtons while open
- padTestText reports per-pad pressed actions (via activePadMap), raw stick and C-stick
- TODO: M3-UI-08a: "Pad 1: attack special shield | stick 0.50 -0.25 | C 0.00 0.00"; "No pad"; written to c-padtest by pollPadButtons with the KEYS screen open; markup order
- Deviation: none
<<<<<<< SEARCH
  <div class="desc" id="c-warn"></div>
=======
  <div class="desc" id="c-warn"></div>
  <div class="desc" id="c-padtest"></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
function pollPadButtons() {
=======
function padTestText() {   // M3-UI-08a (exact name): per connected pad, the game action of each pressed button, the stick and the C-stick
  const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [], M = activePadMap(), out = [];
  pads.forEach((gp, i) => { if (!gp) return;
    const acts = [], ax = gp.axes || [], f = v => (+(v || 0)).toFixed(2);
    (gp.buttons || []).forEach((b, j) => { const v = b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0; if (j === 6 || j === 7) { if (v > 0.3) acts.push('shield'); return; } if (v < 0.5) return; acts.push(PAD_BIND_ACTIONS.find(a => (M[a] || []).includes(j)) || 'b' + j); });
    out.push('Pad ' + (i + 1) + ': ' + (acts.length ? [...new Set(acts)].join(' ') : '-') + ' | stick ' + f(ax[0]) + ' ' + f(ax[1]) + ' | C ' + f(ax[2]) + ' ' + f(ax[3])); });
  return out.length ? out.join(' / ') : 'No pad';
}
function pollPadButtons() {
>>>>>>> REPLACE
<<<<<<< SEARCH
  let start = false;
=======
  let start = false;
  if (controlsOpen) { const el = document.getElementById('c-padtest'); if (el) el.textContent = padTestText(); }   // M3-UI-08a: the live pad tester while the KEYS screen is open
>>>>>>> REPLACE
