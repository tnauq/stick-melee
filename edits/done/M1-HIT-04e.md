ITEM: M1-HIT-04e
CHANGELOG:
- Added FIRE_PAL / DARK_PAL and effect-based pal selection in applyHit (presentation only)
- TODO: section 209's M1-HIT-04e: TODO line (fire/darkness sparks use distinct palettes; plain hit pal null)
- Deviation: none
<<<<<<< SEARCH
function pushStale(p, move) {
=======
const FIRE_PAL = ['#ff7a1a', '#ffd23f', '#fff4c2'], DARK_PAL = ['#6a2bb0', '#20103a', '#c9a0ff'];   // M1-HIT-04e: hit-spark colours of fire / darkness hits
function pushStale(p, move) {
>>>>>>> REPLACE
<<<<<<< SEARCH
  const pal = isSp ? [SPECIAL_COLOR, '#ffd6f5', '#fff'] : null;
=======
  const pal = opts.effect === 'fire' ? FIRE_PAL : opts.effect === 'darkness' ? DARK_PAL : isSp ? [SPECIAL_COLOR, '#ffd6f5', '#fff'] : null;   // M1-HIT-04e: effect palettes (presentation only)
>>>>>>> REPLACE
