ITEM: M1-INP-02c
CHANGELOG:
- Added PAD_BIND_ACTIONS and activePadMap for pad rebinding
- Sanitize settings.bindings.pad with button list validation
- sampleP1Input uses activePadMap()
- TODO: M1-INP-02c: bound button 0 jumps, button 3 jabs, button 2 still neutral B; sanitize keeps / drops as listed; activePadMap() merges
- Deviation: none
<<<<<<< SEARCH
const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);
=======
const PAD_LAYOUT_KEYS = Object.keys(PAD_LAYOUTS);
const PAD_BIND_ACTIONS = ['attack', 'special', 'jump', 'grab'];   // M1-INP-02c: pad actions a player can rebind (standard-mapping button indices)
function activePadMap() { const out = Object.assign({}, padLayout()), b = settings.bindings && settings.bindings.pad; if (b) for (const a of PAD_BIND_ACTIONS) if (Array.isArray(b[a])) out[a] = b[a]; return out; }   // the layout with settings.bindings.pad applied
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;
=======
  if (out.bindings && raw.bindings.pad && typeof raw.bindings.pad === 'object') { out.bindings.pad = {}; for (const a of PAD_BIND_ACTIONS) { const l = raw.bindings.pad[a]; if (Array.isArray(l) && l.length >= 1 && l.length <= 4 && l.every(i => Number.isInteger(i) && i >= 0 && i <= 15 && i !== 6 && i !== 7 && i !== 9)) out.bindings.pad[a] = l.slice(); } }   // M1-INP-02c: button lists; 6 / 7 = analog shield triggers, 9 = Start
  if (raw.touchStick === 'floating' || raw.touchStick === 'fixed') out.touchStick = raw.touchStick;
>>>>>>> REPLACE
<<<<<<< SEARCH
      const lay = padLayout(), any = list => list.some(b);
=======
      const lay = activePadMap(), any = list => list.some(b);   // M1-INP-02c: pad bindings over the layout
>>>>>>> REPLACE
