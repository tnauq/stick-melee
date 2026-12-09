ITEM: M1-GRAB-01b
CHANGELOG:
- Add AIR_RELEASE_VX=3, AIR_RELEASE_VY=-8 constants; airrelease action (dur 29); in stepAction timer expiry, if victim holds jump or up (and not pummel) start airrelease with air vel and onGround=false; distinct airrelease pose in actionPose.
- TODO: M1-GRAB-01b: passes (with up held victim in airrelease, airborne, rises 20+, ends 30+ away, 27-30 frames, not helpless; grabber in release; pose distinct)
- Deviation: none
<<<<<<< SEARCH
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
=======
const SHIELD_MAX = 60, SHIELD_DRAIN = 0.28, SHIELD_REGEN = 0.07, SHIELD_DMG_MULT = 0.7, POWERSHIELD_FRAMES = 4, RELEASE_PUSH = 6, WAVELAND_SIDE = 0.3, RESPAWN_INVINCIBLE = 120, PUMMEL_DMG = 3;
const AIR_RELEASE_VX = 3, AIR_RELEASE_VY = -8;   // M1-GRAB-01b: air release velocity (estimate; SmashWiki "Grab release" gives no numbers)
>>>>>>> REPLACE
<<<<<<< SEARCH
  release:     { dur: 29 },
=======
  release:     { dur: 29 },
  airrelease:  { dur: 29 },              // M1-GRAB-01b: forced air release, 29 frames like the ground release
>>>>>>> REPLACE
<<<<<<< SEARCH
            if (g.timer <= 0) { const v = players[g.victim]; releaseGrab(p, false); startAction(p, 'release'); startAction(v, 'release');
              p.vx = -p.facing * RELEASE_PUSH; v.vx = p.facing * RELEASE_PUSH; v.facing = -p.facing; }
=======
            if (g.timer <= 0) { const v = players[g.victim], air = a.type !== 'pummel' && !!(v.input && (v.input.jump || v.input.up)); releaseGrab(p, false); startAction(p, 'release'); startAction(v, air ? 'airrelease' : 'release');
              p.vx = -p.facing * RELEASE_PUSH; v.vx = p.facing * (air ? AIR_RELEASE_VX : RELEASE_PUSH); v.facing = -p.facing;
              if (air) { v.vy = AIR_RELEASE_VY; v.onGround = false; } }   // M1-GRAB-01b: jump / up held by the victim = air release (not while pummelled)
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'release': return { arms: A(-30, 30, -50, 30), stance: { near: 4, far: -18 }, drop: 4, tilt: -10 };
=======
    case 'release': return { arms: A(-30, 30, -50, 30), stance: { near: 4, far: -18 }, drop: 4, tilt: -10 };
    case 'airrelease': return { arms: A(150, 40, 120, 40), fk: [40, 70, -30, 50], drop: 0, tilt: -20 };   // thrown clear: arms up, legs tucked
>>>>>>> REPLACE
