ITEM: M1-HIT-08
CHANGELOG:
- Add respawn action: frozen on platform at main.y-160, invincible 120 after leave, max 300f, CPU leaves at 20f, any input leaves.
- TODO: M1-HIT-08: respawn action exists, y0 = main.y - 160, 120 invincible frames left 90 updates after KO leave.
- Deviation: none
<<<<<<< SEARCH
  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)
=======
  ledgejump:   { dur: 15, inv: [1, 19] },             // ledge jump climb (Melee: intangible 1-14, airborne frame 15; 100%+: dur 20)
  respawn:     { dur: 300 },              // M1-HIT-08: respawn platform, max 300 frames (estimate); invincible, not intangible
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'walltech': case 'ceiltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;
=======
    case 'walltech': case 'ceiltech': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; break;
    case 'respawn': p.vx = 0; p.vy = 0; p.kbVx = 0; p.kbVy = 0; p.invincible = RESPAWN_INVINCIBLE; skipPhysics = true; if (isCpu(p) && a.t >= 20) p.action = null; break;   // M1-HIT-08: frozen on the platform; a CPU leaves after 20 frames (estimate)
>>>>>>> REPLACE
<<<<<<< SEARCH
function controlPlayer(p, inp) {
=======
function controlPlayer(p, inp) {
  if (p.action && p.action.type === 'respawn' && (Math.abs(inp.stickX) > 0.3 || Math.abs(inp.stickY) > 0.3 || inp.jumpPressed || inp.attackPressed || inp.specialPressed || inp.shieldPressed || inp.grabPressed || inp.cstick)) p.action = null;   // M1-HIT-08: any input leaves the platform and then acts below
>>>>>>> REPLACE
<<<<<<< SEARCH
  p.y = main.y - 80;
  p.vy = -4;
=======
  p.y = main.y - 160;   // M1-HIT-08: on the respawn platform, feet 120 above the stage
  p.vy = 0; p.onGround = false;
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (p.grabInfo) releaseGrab(p, false);
=======
  if (p.grabInfo) releaseGrab(p, false);
  startAction(p, 'respawn');
>>>>>>> REPLACE
<<<<<<< SEARCH
  const col = p.flash > 0 ? '#ffffff' : p.color;
=======
  if (p.action && p.action.type === 'respawn') { ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = p.color; ctx.fillRect(p.x - 30, p.y + 40, 60, 6); ctx.restore(); }   // M1-HIT-08: the respawn platform under the feet
  const col = p.flash > 0 ? '#ffffff' : p.color;
>>>>>>> REPLACE
<<<<<<< SEARCH
    case 'runturn': return { arms: A(-50, 30, -70, 20), stance: { near: 28, far: -10 }, drop: 12, tilt: -22 };
=======
    case 'runturn': return { arms: A(-50, 30, -70, 20), stance: { near: 28, far: -10 }, drop: 12, tilt: -22 };
    case 'respawn': return { arms: A(170, 0, -10, 20), stance: { near: 6, far: -6 }, drop: 0, tilt: 0 };   // M1-HIT-08: one arm raised on the platform
>>>>>>> REPLACE
