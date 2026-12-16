ITEM: M2-STG-00d
CHANGELOG:
- Added ledges: [true, true] to main on battlefield and fd STAGES; getPlatforms copies them to the main platform; ledge-grab loop skips sides where !ledges[side]
- TODO: M2-STG-00d: a stage with ledges [false, true] refuses the left ledge (section 282)
- Deviation: none
<<<<<<< SEARCH
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720 }, spawns: [-144, 144, -72, 72], plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900 }, spawns: [-180, 180, -90, 90], plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w } M2-STG-00b: spawns offsets from centre
=======
const STAGES = { battlefield: { name: 'Proving Grounds', blast: [-224, 224, 200, -108.8], main: { w: 720, ledges: [true, true] }, spawns: [-144, 144, -72, 72], plats: [{ dx: 72, dy: 118, w: 187.2 }, { dx: 460.8, dy: 118, w: 187.2 }, { dx: 266.4, dy: 236, w: 187.2 }] }, fd: { name: 'Last Stand', blast: [-246, 246, 188, -140], main: { w: 900, ledges: [true, true] }, spawns: [-180, 180, -90, 90], plats: [] } };   // M2-STG-01 names; M2-STG-00a: main.w = main stage width, plats = soft platforms { dx from the main stage's left edge, dy above its top, w } M2-STG-00b: spawns offsets from centre M2-STG-00d: ledges [left, right] grabbable
>>>>>>> REPLACE
<<<<<<< SEARCH
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH }]
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
=======
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }]   // M2-STG-00d: [left, right] grabbable
    .concat((S.plats || []).map(q => ({ x: mainX + q.dx, y: mainY - q.dy, w: q.w, h: 12, soft: true, motion: q.motion || null, x0: mainX + q.dx, y0: mainY - q.dy })));   // M2-STG-00c: motion { ax, ay, period } around (x0, y0)
>>>>>>> REPLACE
<<<<<<< SEARCH
      const occupied = players.some(o => o !== p && o.ledge && ledgeSide(o) === side);
      const canGrab = !p.onGround && p.vy + p.kbVy > 0 && !p.ledge && !occupied && !(p.noLedgeT > 0) &&
=======
      const occupied = players.some(o => o !== p && o.ledge && ledgeSide(o) === side);
      if (main.ledges && !main.ledges[side < 0 ? 0 : 1]) continue;   // M2-STG-00d: no ledge on this side
      const canGrab = !p.onGround && p.vy + p.kbVy > 0 && !p.ledge && !occupied && !(p.noLedgeT > 0) &&
>>>>>>> REPLACE
