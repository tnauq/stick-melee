ITEM: M3-HUD-01a
CHANGELOG:
- emit dmgnum event from applyHit with the percent added
- add dmgNumbersOn() deciding when popups show (training default)
- handle dmgnum in presentEvents to push effect
- sanitize dmgNumbers boolean
- draw dmgnum effects rising and fading in drawEffects
- TODO: M3-HUD-01a: training ftilt 9%: one dmgnum v=9 dur=45 at victim drawn as "9%" gone after 60; default none; dmgNumbers true one; training false none; sanitize booleans
- Deviation: none
<<<<<<< SEARCH
  const hp0 = victim.hp; victim.hp = Math.min(999, victim.hp + dealt); creditHit(attacker, victim, victim.hp - hp0);   // M3-STAT-01a
=======
  const hp0 = victim.hp; victim.hp = Math.min(999, victim.hp + dealt); creditHit(attacker, victim, victim.hp - hp0);   // M3-STAT-01a
  emit('dmgnum', victim.x, victim.y - 75, victim.hp - hp0);   // M3-HUD-01a: the percent this hit added, for the optional popup (presentation decides)
>>>>>>> REPLACE
<<<<<<< SEARCH
function presentEvents() {
=======
function dmgNumbersOn() { return settings.dmgNumbers === true || (settings.dmgNumbers !== false && gameMode === 'training'); }   // M3-HUD-01a (exact name): absent = in training only (the default), true = every mode, false = never
function presentEvents() {
>>>>>>> REPLACE
<<<<<<< SEARCH
    else if (type === 'say') say(args[0]);   // M3-AUD-03
=======
    else if (type === 'say') say(args[0]);   // M3-AUD-03
    else if (type === 'dmgnum') { if (dmgNumbersOn() && args[2] > 0) effects.push({ kind: 'dmgnum', x: args[0], y: args[1], t: 0, dur: 45, v: args[2], color: '#ffffff' }); }   // M3-HUD-01a
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (raw.announcer === false) out.announcer = false;   // M3-AUD-03 (absent = on)
=======
  if (raw.announcer === false) out.announcer = false;   // M3-AUD-03 (absent = on)
  if (typeof raw.dmgNumbers === 'boolean') out.dmgNumbers = raw.dmgNumbers;   // M3-HUD-01a (absent = in training only)
>>>>>>> REPLACE
<<<<<<< SEARCH
    if (e.kind === 'ring') { ctx.lineWidth = 4 * al + 1; ctx.beginPath(); ctx.arc(e.x, e.y, 6 + e.r * f, 0, Math.PI * 2); ctx.stroke(); }
=======
    if (e.kind === 'dmgnum') { const s = Math.round(e.v) + '%', y = e.y - 40 * f; ctx.font = 'bold 26px ' + HUD_FACE; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(s, e.x, y); ctx.fillText(s, e.x, y); }   // M3-HUD-01a: rises 40 units and fades over its 45 updates
    else if (e.kind === 'ring') { ctx.lineWidth = 4 * al + 1; ctx.beginPath(); ctx.arc(e.x, e.y, 6 + e.r * f, 0, Math.PI * 2); ctx.stroke(); }
>>>>>>> REPLACE
