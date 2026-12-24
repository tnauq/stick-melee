// What training says beside the fight (M1-HUD-04): what the last hit was worth, and what is pressed. Plain functions; index.html hands over the numbers and the canvas.
const OTHERS = { fthrow: 'Forward throw', bthrow: 'Back throw', uthrow: 'Up throw', dthrow: 'Down throw', pummel: 'Pummel', getupattack: 'Getup attack', ledgeattack: 'Ledge attack', hit: 'Something thrown' };
export function practiceRows(T, grabs, nameOf) {   // -> [what, value] line by line, '-' while there is nothing to say; T = the numbers of training, grabs = the ledge grabs of both, nameOf = the name of a move
  const m = T.lastMove, n = T.combo, a = T.adv ? T.adv.val : null, once = v => Math.round(v * 10) / 10;
  return [
    ['Combo', n ? n + (n === 1 ? ' hit, ' : ' hits, ') + Math.round(T.comboDmg) + '%' : '-'],
    ['Last hit', m ? (OTHERS[m.type] || nameOf(m.type)) + ' ' + once(m.dmg) + '%' : '-'],
    ['KO from', m ? (m.ko >= 0 ? m.ko + '%' : 'never') : '-'],
    ['Start / hit / end', m && m.startup ? m.startup + ' / ' + m.active + ' / ' + m.recovery : '-'],
    ['Advantage', a === null ? '-' : (a > 0 ? '+' : '') + a],
    ...(T.lc.total ? [['L-cancels', T.lc.ok + ' of ' + T.lc.total]] : []), ...(grabs.some(Boolean) ? [['Ledge grabs', grabs.join(' / ')]] : []),   // these two only once there are any
  ];
}
export const PRACTICE_W = 184;   // the panel's width at size 1
export function drawPractice(c, { x, y, k, rows, input, face }) {   // input = what is pressed, null = not shown
  const w = PRACTICE_W, line = 14.4, h = 9 + rows.length * line + (input ? 34 : 0); c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(8, 10, 28, 0.58)'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.fillRect(0, 0, 3, h);
  rows.forEach(([what, value], i) => { const at = 15.5 + i * line; c.textAlign = 'left'; c.font = '600 11.5px ' + face; c.fillStyle = '#aab6e0'; c.fillText(what, 11, at); const room = w - 28 - c.measureText(what).width; c.textAlign = 'right'; c.font = '700 12.5px ' + face; c.fillStyle = value === '-' ? '#7e8bbd' : '#fff'; c.fillText(value, w - 8, at, room); });
  if (input) {
    const cy = h - 18, stick = (cx, v, color) => { c.strokeStyle = '#8fa3d9'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.stroke(); c.fillStyle = color; c.fillRect(cx + (v.x || 0) * 10 - 3, cy + (v.y || 0) * 10 - 3, 6, 6); }; stick(26, { x: input.stickX, y: input.stickY }, '#fff'); stick(60, input.cstickHeld || {}, '#ffd23f');
    c.textAlign = 'center'; c.font = '700 11.5px ' + face; [['A', input.attackHeld || input.attackPressed], ['B', input.specialHeld || input.specialPressed], ['J', input.jump], ['S', input.shield], ['Z', input.grabPressed]].forEach(([t, on], i) => { const bx = 82 + i * 19; c.fillStyle = on ? '#ffd23f' : 'rgba(143, 163, 217, 0.25)'; c.fillRect(bx, cy - 8, 16, 16); c.fillStyle = on ? '#0b0e22' : '#aab6e0'; c.fillText(t, bx + 8, cy + 4); });
  }
  c.restore();
}
