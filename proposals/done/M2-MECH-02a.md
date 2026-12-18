PROPOSAL: M2-MECH-02a
Lane: Benjamin | After: none
Why: projectileHits only reflects on powershield (owner swap, vx reverse, dmg * POWERSHIELD_REFLECT=0.5). No move can reflect; activeHitboxes have no reflect field. A reflector hitbox should reverse an enemy projectile on contact the same way.
Change: Add optional `reflect: <factor>` (number > 0) to a hitbox in attacks data. In projectileHits, after the powershield check, scan the opponent's activeHitboxes; if any has data.reflect and the circle touches it, set q.owner = op.id, q.vx = -q.vx, q.dmg *= data.reflect, emit fx, and return true (projectile lives, now owned by the reflector). Do not destroy. Use the same touch test as clank (Math.hypot < r + box.r). Data-only: no default move gets it yet; harness can inject a test move with reflect: 1.2.
Data: POWERSHIELD_REFLECT = 0.5 from SmashWiki Power shield (already in code). Factor for a move: estimate 1.0 (full reverse) or 1.2 (slight amp), source none found; Melee reflectors vary (Falco 1.5x etc.).
Pitfall: Only reflect reflectable projectiles; do not reverse own projectiles; keep the powershield path first so both can coexist; do not apply knockback or hit the owner.
Done when: a test projectile with reflectable=true is reversed (owner, vx sign flip, dmg * factor) by a dummy move whose hitbox has reflect:1.5, and is not reversed by a normal hitbox; powershield still works unchanged.
Edit sites: projectileHits in view/index-05.txt (adds a loop after the powershield if); attacks data in index-02 or wherever HITBOXES live. No overlap with current open items (CPU RNG, quality, stages).
<<<<<<< ANCHOR view/index-05.txt
      if (q.reflectable && op.shielding && shieldLight(op) === 0 && op.shieldAge >= 1 && op.shieldAge <= POWERSHIELD_FRAMES) { q.owner = op.id; q.vx = -q.vx; q.dmg *= POWERSHIELD_REFLECT; op.powershieldT = 12; op.flash = 6; emit('powershield', op.id); return true; }   // M2-ENG-03c: powershield reflect (same condition as applyHit's), no shield damage
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-05.txt
function projectileHits() {   // M2-ENG-03b (exact name): each projectile hits the first other player its circle touches, then is destroyed
>>>>>>> ANCHOR

# CI CHECK 2026-12-17T15:15:59-06:00 OK (2 anchors unique, M2-MECH-02a is TODO)
# REVIEWED 2026-12-17T20:55-06:00 -> Backlog [READY] 157 (reflect checked in projectileClashes on hitbox contact, not in projectileHits on hurtbox contact; factor read from attacks[type].hitboxes[k].reflect because atkData drops unknown fields; q.hit cleared; clank test gated by q.clanks; test section 303 with an injected ftilt reflect 1.5)
