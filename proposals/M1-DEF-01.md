PROPOSAL: M1-DEF-01
Lane: Lucas | After: none
Why: Melee shields scale with analog trigger pressure (SmashWiki "Shield" Analog shield data): light shield (s~0.307) is larger, depletes slower, takes more damage/shieldstun/defender pushback, less attacker pushback than hard (s=1). Current code is binary hard only: SHIELD_DRAIN=0.28, SHIELD_DMG_MULT=0.7, shieldstun floor((d+4.45)/2.235), pushback approximates hard. Keyboard has only one shield key (hard). ROADMAP: p.shieldPress 0.3-1.0, keyboard Shift=hard, second key=light.
Change: Add p.shieldPress (0.3 light to 1.0 hard). Keyboard: existing shield key (Shift) sets 1.0, add a light-shield key (`;` default, remappable) sets 0.3. Touch: S button hard; long-press then slide down on S sets light (needs M1-TOUCH-05 space, for now stub a note). In controlPlayer, set p.shieldPress when starting shield. In simStep drain: use lerp drain = 0.28 * (0.06 + 0.94 * press) (light ~0.017, hard 0.28; estimate from SmashWiki depletion (a+0.1)*0.14 scaled). In applyHit shield block: dmgMult = 0.7 + 0.2*(1-press) (light ~0.9, hard 0.7); shieldstun uses analog a from SmashWiki; defender pushback scaled by light factor (higher for light); size not used yet (visual M1-ART-03). Powershield only on hard (press >= 0.95).
Data: SmashWiki "Shield" Analog shield data: s = n/140 (n=43..140), lightest s=0.30714; damage mult a+0.7 with a=0.2*(1-(s-0.3)/0.7); depletion (a+0.1)*0.14; shieldstun (d*(a+0.3)*1.5 +2)*200/201; defender push (d*(a+0.09)+0.4)*shield. Estimate our scale 5.26 units/Melee. Hard numbers match current code.
Pitfall: do not change the hard-shield numbers (tests for current shieldstun/pushback must still pass at press=1.0); do not put analog into startAttack or frame data; powershield window stays for full press only; light shield key must not conflict with existing bindings.
Done when: tests at press 0.3 vs 1.0: drain per frame lower at light, damage to shield higher at light, shieldstun higher at light, defender pushback higher at light; hard matches current values; G1 G2.
Edit sites: constants (index-07), controlPlayer shield set (index-06), simStep drain (index-09), applyHit shield block (index-05). No overlap with current REVIEW items (ATK-07/06/09/CPU-05).
<<<<<<< ANCHOR view/index-07.txt
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
>>>>>>>
<<<<<<< ANCHOR view/index-06.txt
// Shield: grounded only, never while attacking, deciding an attack, or in jumpsquat
const wasShield = p.shielding;
p.shielding = !!inp.shield && p.onGround && !attacking && !p.pending && p.jumpsquat === 0 && p.shieldHP > 0;
>>>>>>>
<<<<<<< ANCHOR view/index-09.txt
if (p.shielding) { p.shieldHP -= SHIELD_DRAIN; if (p.shieldHP <= 0) shieldBreak(p); }
>>>>>>>
<<<<<<< ANCHOR view/index-05.txt
if (victim.shielding || victim.shieldStun > 0) {
  const powershield = victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;
  if (powershield) { victim.powershieldT = 12; victim.flash = 6; emit('powershield', victim.id); }
  else victim.shieldHP -= dmg * SHIELD_DMG_MULT;   // Melee: blocked hits damage the shield, not your %
>>>>>>>
