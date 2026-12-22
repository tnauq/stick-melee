ITEM: M2-STG-08e
CHANGELOG:
- Rolls and techrolls stop at the edge of the solid body they stand on (p.onPlat), not only platforms[0]
- Wall-tech startAction passes dir of the wall side; wall-tech jump uses a.dir to jump away
- TODO: M2-STG-08e: roll from 1370 stops at <= 1394, grounded at y 632; wall-tech jump off the body's left wall: wallDir -1, vx <= -6.5; the main-body roll guard <= 1094
- Deviation: none
<<<<<<< SEARCH
      if (p.onGround && Math.abs(p.y - (main.y - 40)) < 2 && (p.x + p.vx < main.x + 6 || p.x + p.vx > main.x + main.w - 6)) p.vx = 0;
=======
      const rb = platforms[p.onPlat]; if (p.onGround && rb && rb.main && (p.x + p.vx < rb.x + 6 || p.x + p.vx > rb.x + rb.w - 6)) p.vx = 0;   // M2-STG-08e: the solid body it stands on (p.onPlat)
>>>>>>> REPLACE
<<<<<<< SEARCH
            startAction(p, 'walltech'); emit('sfx', 'tech');
=======
            startAction(p, 'walltech', { dir: px <= L ? -1 : 1 }); emit('sfx', 'tech');   // M2-STG-08e: dir = the side of the body the wall is on (-1 = its left wall)
>>>>>>> REPLACE
<<<<<<< SEARCH
  if (a.type === 'walltech' && inp.jumpPressed && p.s.wallJump && !p.wallJumped) { const m = platforms[0]; p.wallDir = p.x < m.x + m.w / 2 ? -1 : 1; p.action = null; p.intangible = 0; wallJump(p); return; }
=======
  if (a.type === 'walltech' && inp.jumpPressed && p.s.wallJump && !p.wallJumped) { const m = platforms[0]; p.wallDir = a.dir || (p.x < m.x + m.w / 2 ? -1 : 1); p.action = null; p.intangible = 0; wallJump(p); return; }   // M2-STG-08e: away from the wall it teched on
>>>>>>> REPLACE
