ITEM: M3-ART-04a
CHANGELOG:
- Added settings.quality ('high'|'low'|'auto'), lowQuality() helper, particles x0.25, no blood/trails, dpr cap 1 in low quality
- TODO: M3-ART-04a: TODO line passes (default high, sanitize high / low / auto else high; low: particles <= 40 % of high and > 0, no blood, fewer strokes in the swing, canvas 1280 wide at devicePixelRatio 2)
- Deviation: none
<<<<<<< SEARCH
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100 };
=======
const SETTINGS_DEFAULTS = { p1: 'stick', p2: 'stick', level: 1, blood: true, sound: true, players: 1, stage: 'battlefield', padLayout: 'gc', music: 1, settingsVersion: 1, tapJump: true, inputDisplay: true, flashes: 'normal', shake: 100, quality: 'high' };   // M3-ART-04a: quality 'high' | 'low' | 'auto'
>>>>>>> REPLACE
<<<<<<< SEARCH
  out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes) ? raw.flashes : raw.reduceFlash === true ? 'off' : 'normal';   // M3-A11Y-02a
=======
  out.quality = ['high', 'low', 'auto'].includes(raw.quality) ? raw.quality : 'high';   // M3-ART-04a
  out.flashes = ['normal', 'reduced', 'off'].includes(raw.flashes) ? raw.flashes : raw.reduceFlash === true ? 'off' : 'normal';   // M3-A11Y-02a
>>>>>>> REPLACE
<<<<<<< SEARCH
function flashMode() { return settings.reduceFlash ? 'off' : (settings.flashes || 'normal'); }   // M3-A11Y-02: 'normal' | 'reduced' | 'off'; the old reduceFlash flag (M1-ART-04) = off
=======
function lowQuality() { try { return settings.quality === 'low'; } catch (e) { return false; } }   // M3-ART-04a (exact name); try: resize() runs before settings exists; part b adds 'auto'
function flashMode() { return settings.reduceFlash ? 'off' : (settings.flashes || 'normal'); }   // M3-A11Y-02: 'normal' | 'reduced' | 'off'; the old reduceFlash flag (M1-ART-04) = off
>>>>>>> REPLACE
<<<<<<< SEARCH
function spawnParticles(x, y, n, dir = 0, palette = null) {
  for (let i = 0; i < n; i++) {
=======
function spawnParticles(x, y, n, dir = 0, palette = null) {
  if (lowQuality()) n = Math.ceil(n * 0.25);   // M3-ART-04a: particles x 0.25
  for (let i = 0; i < n; i++) {
>>>>>>> REPLACE
<<<<<<< SEARCH
function spawnBlood(x, y, n, dx, dy, power) {
  if (!settings.blood) return;
=======
function spawnBlood(x, y, n, dx, dy, power) {
  if (!settings.blood || lowQuality()) return;   // M3-ART-04a: no blood in low quality
>>>>>>> REPLACE
<<<<<<< SEARCH
  dpr = Math.min(window.devicePixelRatio || 1, 2);
=======
  dpr = Math.min(window.devicePixelRatio || 1, lowQuality() ? 1 : 2);   // M3-ART-04a: dpr capped at 1 in low quality
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { if (p.stocks > 0) drawTrail(p); });
=======
  if (!lowQuality()) players.forEach(p => { if (p.stocks > 0) drawTrail(p); });   // M3-ART-04a: no trails in low quality
>>>>>>> REPLACE
