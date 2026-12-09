ITEM: M1-GRAB-06
CHANGELOG:
- Add struggleT = 6 on mash press in actionInput grabbed branch, countdown next to diShowT in simStep, init struggleT: 0 on both player literals, add (fxRandom()-0.5)*4 to shakeX in drawStick when struggleT > 0.
- TODO: M1-GRAB-06: passes (offset > 0.5 within 6 frames of each of 2 presses, < 0.01 later)
- Deviation: none
<<<<<<< SEARCH
  if (a.type === 'grabbed') {
    const h = players[a.by];
    if (h.grabInfo && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) h.grabInfo.timer -= 6;
  }
=======
  if (a.type === 'grabbed') {
    const h = players[a.by];
    if (h.grabInfo && (inp.attackPressed || inp.specialPressed || inp.jumpPressed || inp.sideEdge || inp.shieldPressed || inp.downEdge)) { h.grabInfo.timer -= 6; p.struggleT = 6; }
  }
>>>>>>> REPLACE
<<<<<<< SEARCH
  players.forEach(p => { if (p.diShowT > 0) p.diShowT--; });
=======
  players.forEach(p => { if (p.diShowT > 0) p.diShowT--; if (p.struggleT > 0) p.struggleT--; });
>>>>>>> REPLACE
<<<<<<< SEARCH
const shakeX = p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0;
=======
const shakeX = (p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0) + (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0);
>>>>>>> REPLACE
<<<<<<< SEARCH
facing: 1, color: '#33ccff', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle' },
=======
facing: 1, color: '#33ccff', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle', struggleT: 0 },
>>>>>>> REPLACE
<<<<<<< SEARCH
facing: -1, color: '#ff5a5a', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle' },
=======
facing: -1, color: '#ff5a5a', hp: 0, stocks: START_STOCKS, jumps: 2, shielding: false, shieldStun: 0, attackFrame: 0, attackType: null, jumpsquat: 0, jumpHeld: false, jumpWasDown: false, input: {move:0, jump:false, attack:false, special:false, shield:false, down:false, up:false}, hitstop: 0, hitstun: 0, tumble: false, ledge: false, pose: 'idle', fastFalling: false, hitThisMove: false, animT: 0, arm: null, leg: null, landT: 0, wasGround: false, groundFrames: 0, heavy: false, pending: null, helpless: false, djCancel: null, hopT: 0, action: null, intangible: 0, invincible: 0, shieldHP: 60, techT: 0, lcancelT: 0, grabInfo: null, ledgeT: 0, ledgeInvUsed: false, noLedgeT: 0, flash: 0, twinkle: 0, chargeMult: 1, attackAir: false, trail: [], kbVx: 0, kbVy: 0, lastKB: 0, crouching: false, onSoft: false, dropT: 0, fighter: 'stick', s: null, wallT: 0, wallDir: 0, wallJumped: false, staleQueue: [], shieldAge: 0, powershieldT: 0, ledgeGrabs: 0, dashT: 0, running: false, turnT: 0, pivotT: 0, state: 'idle', struggleT: 0 },
>>>>>>> REPLACE
