// The screen where keys and buttons are changed, and saves go out and come in.
import { Math } from '../sim/exact.js';
import { BIND_ACTIONS, BIND_SET_NAMES, BIND_SETS, PAD_BIND_ACTIONS } from '../data/input.js';
import { STICK } from '../data/thresholds.js';
import { settings } from '../sim/world.js';
import { say } from '../audio/sound.js';
import { resize } from '../render/view.js';
import { activeKeymap, activePadMap, bindingConflicts, keyTestText } from '../input/hands.js';
import { $, bindTap, cycle, show } from './page.js';
import { bindCapture, bindCaptureTo, bindSet, bindSetTo, controlsOpenTo, screen } from './now.js';
import { exportSave, importSave } from './saves.js';
import { closeScreen, openScreen } from './rooms.js';

export function refreshControls() {
  $('c-set').textContent = 'Set: ' + BIND_SET_NAMES[bindSet];
  if ($('c-scheme')) $('c-scheme').textContent = 'Scheme: ' + (settings.keyboardScheme === 'melee' ? 'Melee' : 'Brawlhalla');
  for (const a of BIND_ACTIONS) {
    const el = $('c-' + a);
    const pad = bindSet === 'pad', use = !pad || PAD_BIND_ACTIONS.includes(a);   // M1-INP-02e: the Pad set shows only the pad-bindable rows
    if (el && el.classList) el.classList.toggle('hidden', !use);
    if (el && use) el.textContent = bindCapture === a ? a + (pad ? ': press a pad button (Start cancels)' : ': press a key (Esc cancels)') : a + ': ' + (((pad ? activePadMap() : activeKeymap(bindSet))[a] || []).join(' ') || '-');
  }
  showKeyTest();   // M3-UI-08c
  $('c-warn').textContent = bindingConflicts(bindSet).length ? 'Conflict: ' + bindingConflicts(bindSet).join(', ') : '';
  $('c-paddz').textContent = 'Deadzone: ' + Math.round((settings.padDeadzone ?? STICK.deadzone) * 100) + '%';   // M3-UI-08b
  $('c-say').textContent = 'Announcer: ' + (settings.announcer === false ? 'Off' : 'On'); $('c-quality').textContent = 'Quality: ' + ({ high: 'High', low: 'Low', auto: 'Auto' }[settings.quality] || 'High');   // M3-ART-04b
  $('c-shieldT').textContent = 'Shield: ' + (settings.shieldToggle ? 'Toggle' : 'Hold'); $('c-chargeT').textContent = 'Charge: ' + (settings.chargeToggle ? 'Toggle' : 'Hold'); $('c-autoLC').textContent = 'Auto L-cancel: ' + (settings.autoLCancel ? 'On' : 'Off');   // M3-A11Y-04d
}
export function showKeyTest() { const el = document.getElementById('c-keytest'); if (el) el.textContent = keyTestText(); }   // M3-UI-08c
let keysFrom = null;   // the Keys screen goes back to where it was opened from
export function closeKeys() { controlsOpenTo(false); bindCaptureTo(null); show('controls', false); if (keysFrom) openScreen(keysFrom); else show('menu', true); }   // (exact name)
function loadSaveText(text) {   // M3-SAVE-02b
  if (!confirm('Replace your settings and records with this file?')) return false;
  if (!importSave(text)) { $('c-warn').textContent = 'Not a Stick Melee save file'; return false; }
  location.reload();
  return true;
}
export function wireKeys() {   // once, when the page is there: its buttons and listeners
  bindTap('m-controls', () => { keysFrom = screen; closeScreen(); controlsOpenTo(true); bindCaptureTo(null); show('menu', false); show('controls', true); refreshControls(); });
  BIND_ACTIONS.forEach(a => bindTap('c-' + a, () => { bindCaptureTo(a); refreshControls(); }));
  bindTap('c-set', () => { bindSetTo(cycle(BIND_SETS, bindSet)); bindCaptureTo(null); refreshControls(); });
  bindTap('c-scheme', () => { settings.keyboardScheme = settings.keyboardScheme === 'melee' ? 'brawlhalla' : 'melee'; if (settings.bindings) delete settings.bindings['1p']; bindCaptureTo(null); refreshControls(); });
  bindTap('c-reset', () => { if (settings.bindings) delete settings.bindings[bindSet]; bindCaptureTo(null); refreshControls(); });
  bindTap('c-shieldT', () => { settings.shieldToggle = !settings.shieldToggle; refreshControls(); });   // M3-A11Y-04d
  bindTap('c-chargeT', () => { settings.chargeToggle = !settings.chargeToggle; refreshControls(); });
  bindTap('c-say', () => { if (settings.announcer === false) { delete settings.announcer; say('Announcer on'); } else settings.announcer = false; refreshControls(); });   // M3-AUD-03
  bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });
  bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b
  bindTap('c-paddz', () => { settings.padDeadzone = cycle([0.1, 0.15, 0.2, 0.25, 0.3], settings.padDeadzone ?? STICK.deadzone); refreshControls(); });   // M3-UI-08b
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
  bindTap('c-back', () => closeKeys());
}
