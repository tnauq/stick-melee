ITEM: M2-STG-08c
CHANGELOG:
- getPlatforms now appends S.bodies as additional solid main bodies with offsets, depth, ledges
- ledgeSide uses the body the player is hanging from
- ledgejump, ledgegetup etc. use the body's y and edges
- simStep ledge loop iterates over all solid bodies, sets p.ledgeBody
- TODO: M2-STG-08c: platforms include bodies, ledge from correct body, edge-hog per body, ledgeBody set
- Deviation: none
FILE: index.html
<<<<<<< SEARCH
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }]   // M2-STG-00d: [left, right] grabbable
=======
  return [{ x: mainX, y: mainY, w: mainW, h: 18, main: true, soft: false, depth: STAGE_DEPTH, ledges: S.main.ledges || [true, true] }].concat((S.bodies || []).map(b => ({ x: mainX + b.dx, y: mainY - b.dy, w: b.w, h: 18, main: true, soft: false, depth: b.depth || STAGE_DEPTH, ledges: b.ledges || [true, true] })))   // M2-STG-08c: S.bodies [{ dx, dy, w, depth, ledges }] = more solid bodies, offsets like plats
>>>>>>> REPLACE
<<<<<<< SEARCH
function ledgeSide(p) { return p.x < WORLD_W / 2 ? -1 : 1; }
=======
function ledgeSide(p) { const b = platforms[p.ledgeBody || 0] || platforms[0]; return p.x < b.x + b.w / 2 ? -1 : 1; }   // M2-STG-08c: the side of the body whose ledge p holds (main body: WORLD_W / 2 as before)
>>>>>>> REPLACE
<<<<<<< SEARCH
          p.x = a.x0; p.y = a.y0 + (main.y - 50 - a.y0) * Math.min(1, a.t / a.dur);
=======
          const lb = platforms[p.ledgeBody || 0] || main; p.x = a.x0; p.y = a.y0 + (lb.y - 50 - a.y0) * Math.min(1, a.t / a.dur);   // M2-STG-08c: rises from the body it hung from
>>>>>>> REPLACE
<<<<<<< SEARCH
      const edgeX = a.side < 0 ? main.x : main.x + main.w;
=======
      const lb = platforms[p.ledgeBody || 0] || main, edgeX = a.side < 0 ? lb.x : lb.x + lb.w;   // M2-STG-08c
>>>>>>> REPLACE
<<<<<<< SEARCH
      const xt = edgeX + inward * D, yt = main.y - 40;
=======
      const xt = edgeX + inward * D, yt = lb.y - 40;
>>>>>>> REPLACE
<<<<<<< SEARCH
    const main = platforms[0];
    const snapRangeX = 28;
    const snapRangeY = 36;
    for (const side of [-1, 1]) {
      const edgeX = side < 0 ? main.x : main.x + main.w;
      const occupied = players.some(o => o !== p && o.ledge && ledgeSide(o) === side);
=======
    const snapRangeX = 28;
    const snapRangeY = 36;
    platforms.forEach((main, bi) => { if (!main.main) return;   // M2-STG-08c: the ledges of every solid body (bi = its platforms index)
    for (const side of [-1, 1]) {
      const edgeX = side < 0 ? main.x : main.x + main.w;
      const occupied = players.some(o => o !== p && o.ledge && (o.ledgeBody || 0) === bi && ledgeSide(o) === side);   // M2-STG-08c: edge-hog per body
>>>>>>> REPLACE
<<<<<<< SEARCH
        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab
      }
    }
=======
        p.intangible = LEDGE_INV;   // Melee: 7-frame catch + 30 frames on every grab
        p.ledgeBody = bi;   // M2-STG-08c (exact name): the platforms index of the body whose ledge p holds
      }
    }
    });
>>>>>>> REPLACE
