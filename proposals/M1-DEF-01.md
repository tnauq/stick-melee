PROPOSAL: M1-DEF-01
Lane: Harper | After: none
Why: Melee shields scale with analog trigger pressure (light shield larger, slower drain, more damage taken, more defender pushback). Current binary shielding always uses hard-shield constants (SHIELD_DRAIN 0.28, SHIELD_DMG_MULT 0.7, fixed pushback, size 16+26*hpF). Keyboard/digital always hard; no light option.
Change: Add p.shieldPress (0.3 light to 1.0 hard). Gamepad: max of L/R trigger value (0-1), clamped. Keyboard: existing shield keys = hard (1.0); new remappable light-shield key ';' (default) = 0.3. Touch: hard for now (M1-TOUCH-05 later for slider). In simStep drain: use lerp drain = 0.0167 + (0.28-0.0167)*(press-0.3)/0.7. In applyHit: dmg mult = 0.898 + (0.7-0.898)*(press-0.3)/0.7; defender pushback scaled by 1.2 - 0.2*(press-0.3)/0.7 (light more push). Visual size in drawStick: base * (1.15 - 0.15*(press-0.3)/0.7) so light larger. Store press on the player while shielding.
Data: SmashWiki "Shield" Analog shield data (Melee only): s=n/140 (n=43..140), lightest s~0.307, full s=1. Damage mult lightest 0.898x vs full 0.7x; depletion lightest ~0.0167/frame vs full 0.28; size light larger (multiplier ~0.995 vs denser smaller); defender pushback higher on light. Source: https://www.ssbwiki.com/Shield. Keyboard/digital = hard (s=1). Estimate for visual size lerp (GDD deviations).
Pitfall: do not change powershield (still digital hard only); keep existing shieldHP / SHIELD_MAX scaling; do not apply light multipliers when not shielding or on shieldStun only; keyboard light key must not conflict with existing binds.
Done when: tests at shieldPress 0.3 vs 1.0: visual radius larger at 0.3, drain per frame slower at 0.3, shieldHP loss higher at 0.3, defender vx pushback higher at 0.3. Hard (1.0) matches current numbers. G1, G2.
Edit sites: sampleP1Input (view/index-05.txt) for press detection and keymap; simStep shield drain (view/index-09.txt); applyHit shield block (view/index-05.txt); drawStick shield size (view/index-04.txt). No overlap with current REVIEW items (ATK-07/06/09/CPU-05).
<<<<<<< ANCHOR view/index-05.txt
    shield: any(KM.shield) || T.shield || gpShield,
>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-09.txt
    if (p.shielding) { p.shieldHP -= SHIELD_DRAIN; if (p.shieldHP <= 0) shieldBreak(p); }
>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
    else victim.shieldHP -= dmg * SHIELD_DMG_MULT;   // Melee: blocked hits damage the shield, not your %
>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-04.txt
    const size = 16 + 26 * hpF + Math.sin(t * 0.2) * 1.5;
>>>>>> ANCHOR
