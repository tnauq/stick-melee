ITEM: M3-ART-04b
CHANGELOG:
- Add Quality: High/Low/Auto button to KEYS screen (c-quality)
- Cycle settings.quality high/low/auto, call resize
- autoQ tracks frame work times; low if 95th percentile of last 120 > 15ms, high after 600 calm <10ms
- qualityTick(ms) called from loop after render
- TODO: section 275 M3-ART-04b: TODO line passes
- Deviation: none
<<<<<<< SEARCH
  <div class="row"><button id="c-save" style="min-width:0">Save file</button><button id="c-load" style="min-width:0">Load file</button><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
=======
  <div class="row"><button id="c-save" style="min-width:0">Save file</button><button id="c-load" style="min-width:0">Load file</button><button id="c-quality" style="min-width:0"></button><button id="c-reset">Reset</button><button id="c-back">Back</button></div>
>>>>>>> REPLACE
<<<<<<< SEARCH
  $('c-shieldT').textContent = 'Shield: ' + (settings.shieldToggle ? 'Toggle' : 'Hold'); $('c-chargeT').textContent = 'Charge: ' + (settings.chargeToggle ? 'Toggle' : 'Hold'); $('c-autoLC').textContent = 'Auto L-cancel: ' + (settings.autoLCancel ? 'On' : 'Off');   // M3-A11Y-04d
=======
  $('c-quality').textContent = 'Quality: ' + ({ high: 'High', low: 'Low', auto: 'Auto' }[settings.quality] || 'High');   // M3-ART-04b
  $('c-shieldT').textContent = 'Shield: ' + (settings.shieldToggle ? 'Toggle' : 'Hold'); $('c-chargeT').textContent = 'Charge: ' + (settings.chargeToggle ? 'Toggle' : 'Hold'); $('c-autoLC').textContent = 'Auto L-cancel: ' + (settings.autoLCancel ? 'On' : 'Off');   // M3-A11Y-04d
>>>>>>> REPLACE
<<<<<<< SEARCH
bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });
=======
bindTap('c-autoLC', () => { settings.autoLCancel = !settings.autoLCancel; refreshControls(); });
bindTap('c-quality', () => { settings.quality = cycle(['high', 'low', 'auto'], settings.quality); resize(); refreshControls(); });   // M3-ART-04b
>>>>>>> REPLACE
<<<<<<< SEARCH
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-save', 'c-load', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
=======
  controls: ['c-set', 'c-attack', 'c-special', 'c-jump', 'c-grab', 'c-shieldT', 'c-chargeT', 'c-autoLC', 'c-save', 'c-load', 'c-quality', 'c-reset', 'c-back'],   // M1-INP-02e: the pad-bindable rows (any set) M3-A11Y-04d
>>>>>>> REPLACE
<<<<<<< SEARCH
function lowQuality() { try { return settings.quality === 'low'; } catch (e) { return false; } }   // M3-ART-04a (exact name); try: resize() runs before settings exists; part b adds 'auto'
=======
const autoQ = { buf: [], low: false, calm: 0 };   // M3-ART-04b: frame work times (ms) of the last 120 rendered frames, the auto state, updates in a row < 10 ms
function lowQuality() { try { return settings.quality === 'low' || (settings.quality === 'auto' && autoQ.low); } catch (e) { return false; } }   // M3-ART-04a/b (exact name); try: resize() runs before settings / autoQ exist
function qualityTick(ms) {   // M3-ART-04b (exact name): called by loop() once per rendered frame with its work time
  const q = autoQ, was = q.low; q.buf.push(ms); if (q.buf.length > 120) q.buf.shift();
  q.calm = ms < 10 ? q.calm + 1 : 0;
  if (!q.low && q.buf.length === 120 && q.buf.slice().sort((a, b) => a - b)[114] > 15) q.low = true;   // 95th percentile of 120 > 15 ms
  else if (q.low && q.calm >= 600) { q.low = false; q.buf.length = 0; }   // 600 frames in a row < 10 ms
  if (q.low !== was && settings.quality === 'auto') resize();
}
>>>>>>> REPLACE
<<<<<<< SEARCH
function loop(now) {
  pollPadButtons();
=======
function loop(now) {
  const t0 = performance.now();   // M3-ART-04b: work time of this frame
  pollPadButtons();
>>>>>>> REPLACE
<<<<<<< SEARCH
  render();
  requestAnimationFrame(loop);
=======
  render();
  qualityTick(performance.now() - t0);   // M3-ART-04b
  requestAnimationFrame(loop);
>>>>>>> REPLACE
