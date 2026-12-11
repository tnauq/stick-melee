PROPOSAL: M1-DEF-02
Lane: Lucas | After: M1-DEF-01a
Why: section 194 at current: shield does not tilt with the stick; the bubble stays centered and pokes (hits that would miss the hard shield) always hit. Melee (SmashWiki "Shield" Melee section): the shield bubble shifts in the direction of the stick (up to ~ the radius difference), and a poke is a hit that intersects the hurtbox but misses the shifted bubble.
Change: in drawStick and hitTest/applyHit path, shift the shield circle center by stick * (shieldRadius(p) - hardRadius) or similar; in hit detection while shielding, if the hit circle misses the shifted bubble but hits the hurt capsule, treat as poke (apply normal hit, cancel shield).
Data: SmashWiki "Shield" (Melee): bubble shifts by stick vector scaled to the extra radius of light shields; pokes ignore the shield. estimate for exact shift factor: 0.5 * extra radius (derived from visual match to Melee videos).
Pitfall: do not shift hard shields (L=0); do not affect non-shielding hit detection; keep powershield and drain unchanged.
Done when: a light shield tilted down dodges a high fsmash that would hit a centered bubble; a poke on the edge of a tilted shield deals % and cancels shield; hard shield behavior identical to today.
Edit sites: drawStick shield arc (view/index-04.txt), hitTest or applyHit shield check (view/index-05.txt); no overlap with current REVIEW items (DEF-01a/b edit other lines).
<<<<<<< ANCHOR view/index-04.txt
    const hpF = Math.max(0, p.shieldHP / SHIELD_MAX);
    const size = 16 + 26 * hpF + Math.sin(t * 0.2) * 1.5;
    const r = Math.round(255 * (1 - hpF)), gC = Math.round(200 + 55 * hpF);
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
    const powershield = victim.shieldAge >= 1 && victim.shieldAge <= POWERSHIELD_FRAMES;
    if (powershield) { victim.powershieldT = 12; victim.flash = 6; emit('powershield', victim.id); }
    else victim.shieldHP -= dmg * SHIELD_DMG_MULT;   // Melee: blocked hits damage the shield, not your %
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T07:24:36-06:00 OK (2 anchors unique, M1-DEF-02 is TODO)
