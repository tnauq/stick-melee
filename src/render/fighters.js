// The fighters' drawing: inked, tapered limbs over the same joints the sim uses (hitboxes come from the joints, so nothing here moves one).
// Each look has its own silhouette: Stick = spiky mullet and headband, Brick = flat-top, spiked shoulder pad and slab fists, Zip = visor, fin and scarf, Volt = a jagged bolt of hair, a mask and lightning seams, Blade = swept fringe, circlet, collar and cape, Puff = a tied balloon with a sash, mittens and boots, Ogre = two horns, tusks, a mane, a hide over the shoulders and heavy boots, Echo = combed back hair, a round mirror on the forehead and a long coat, Slick = a cap with a long brim over a cloud of curls, a shirt tied around the hips and roller skates, Lancer = a helmet with a tall plume, a breastplate over a skirt of strips and a pole held in both hands; Golem (golem.js) = boulders with moss on the shoulders and a tiny head; Shade (shade.js) = a wide straw hat over a wrapped face and a cloak of straw; Hook (hook.js) = a round brass helmet with a window, lead boots, a hook for a hand; Mimic (mimic.js) = a treasure chest with eyes on the lid, teeth, a tongue and brass paws; Twins (twins.js) = two white paper dolls with a cut edge around them, a folded hat and a bow, each with half a pair of scissors.
// Everything is drawn in the fighter's own frame (facing right, hips at 0, 0); the caller sets position, lean and facing.
// F = { look, head (radius), headY, shoulderY, nArm, fArm { ex, ey, hx, hy }, nLeg, fLeg { kx, ky, fx, fy }, col, far, dark, ink, rim, rimX, rimY, mood, t, cl (accessory colours, clothOf), sil (one flat colour), grow }
import { gadgetTool } from './gadgets.js';
import { ballEnd } from '../sim/kit.js';
import { drawPixel, drawPixelHead } from './glitch.js';
import { drawRock, drawRockHead } from './golem.js';
import { drawKasa, drawKasaHead } from './shade.js';
import { drawDive, drawDiveHead } from './hook.js';
import { drawChest, drawChestHead } from './mimic.js';
import { drawPaper, drawPaperHead } from './twins.js';
import { drawShroom, drawShroomHead } from './shroom.js';
import { drawCoil, drawCoilHead, drawTower, drawTowerHead, drawMop, drawMopHead, drawSnow, drawSnowHead, drawPen, drawPenHead, drawVeil, drawVeilHead } from './looks-a.js';
import { drawSumo, drawSumoHead, drawHose, drawHoseHead, drawKiteGirl, drawKiteHead, drawMiner, drawMinerHead, drawGranny, drawGrannyHead, drawMole, drawMoleHead } from './looks-b.js';
import { drawPuppet, drawPuppetHead, drawGym, drawGymHead, drawChef, drawChefHead, drawAstro, drawAstroHead, drawMagnet, drawMagnetHead } from './looks-c.js';
import { moreWeapons } from './weapons.js';
import { fiSil, fiLimb, fiPoly, fiInked, fiPart, fiEyes, fiMouth } from './ink.js';
export const INK = '#0b0e22', CLOTH = { band: '#fff3d6', bandShade: '#d9b88c', scarf: '#ffd23f', scarfShade: '#d08a1e', steel: '#c9d2e8', steelShade: '#77809f', volt: '#f6ff7a', voltShade: '#a9b51f', cape: '#7a4de0', capeShade: '#4a2a9c', gold: '#ffcf5a', goldShade: '#b97f1e', hide: '#9a6238', hideShade: '#5f3a1f', horn: '#f6ead0', hornShade: '#bfa374', coat: '#f1f4ff', coatShade: '#a7b1d6', cap: '#ff7a45', capShade: '#b8431f', plume: '#35d07f', plumeShade: '#168049', moss: '#86dd52', mossShade: '#3f8f33', straw: '#f0cf78', strawShade: '#b5852f', strawDeep: '#6e4a18', brass: '#f0b64c', brassShade: '#a86c20', lock: '#ffd35c', lockShade: '#b5791c', twin: '#fff1c4', twinShade: '#d6bf86', shroom: '#d04fe8', shroomSpot: '#fff6d2', shroomGill: '#ffb7dc', shroomCream: '#fff1d2', shroomCreamShade: '#d9bd94',
  mitt: '#ff5a4a', mittShade: '#a82a2a', wall: '#d8434a', wallShade: '#86202c', work: '#4a86e0', workShade: '#24488c', wool: '#ff7a45', woolShade: '#b03f1e', paper: '#fff6e0', paperShade: '#cdbd94', strawHat: '#f2dc9a', strawHatShade: '#b58d44',
  belt: '#5a3fae', beltShade: '#2f1f6a', rescue: '#e8a23a', rescueShade: '#8a5414', plait: '#c8602a', beard: '#e0793a', beardShade: '#96431a', coatRed: '#b8405a', coatRedShade: '#701f34', hardHat: '#ffd23f', hardHatShade: '#b98a10',
  motley: '#ffd23f', motleyShade: '#b07f14', leotard: '#5a35b0', leotardShade: '#331a70', apron: '#fffaf0', apronShade: '#c3b89c', visor: '#ffb52e', visorShade: '#a8640e' };
const LOOKS = { pixel: [drawPixel, drawPixelHead], rock: [drawRock, drawRockHead], kasa: [drawKasa, drawKasaHead], dive: [drawDive, drawDiveHead], chest: [drawChest, drawChestHead], paper: [drawPaper, drawPaperHead], shroom: [drawShroom, drawShroomHead],
  coil: [drawCoil, drawCoilHead], tower: [drawTower, drawTowerHead], mop: [drawMop, drawMopHead], snow: [drawSnow, drawSnowHead], pen: [drawPen, drawPenHead], veil: [drawVeil, drawVeilHead],
  sumo: [drawSumo, drawSumoHead], hose: [drawHose, drawHoseHead], kite: [drawKiteGirl, drawKiteHead], miner: [drawMiner, drawMinerHead], granny: [drawGranny, drawGrannyHead], mole: [drawMole, drawMoleHead],
  puppet: [drawPuppet, drawPuppetHead], gym: [drawGym, drawGymHead], chef: [drawChef, drawChefHead], astro: [drawAstro, drawAstroHead], magnet: [drawMagnet, drawMagnetHead] };   // looks drawn in files of their own: the whole figure, the head
// Accessory colours: CLOTH, or an alternate outfit's one colour on whatever the look wears (band, scarf, cape, steel ...).
const mix = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join(''), outfits = {};
export function clothOf(c) {
  if (!c) return CLOTH; if (outfits[c]) return outfits[c]; const d = mix(c, 0.66), o = outfits[c] = Object.assign({}, CLOTH);
  for (const k of ['band', 'scarf', 'steel', 'volt', 'cape', 'hide', 'coat', 'cap', 'plume', 'moss', 'straw', 'brass', 'lock', 'twin', 'mitt', 'wall', 'work', 'wool', 'paper', 'strawHat', 'belt', 'rescue', 'plait', 'beard', 'coatRed', 'hardHat', 'motley', 'leotard', 'apron', 'visor']) { o[k] = c; o[k + 'Shade'] = d; } o.strawDeep = mix(c, 0.4); o.shroom = c; return o;
}
const FI = {
  round:  { arm: [5.4, 4.4, 5], leg: [7, 5.4, 5], chest: 7.2, waist: 4.4, fist: 5, foot: 9.5 },
  square: { arm: [9.5, 8, 9.5], leg: [10.5, 8.6, 10], chest: 12.5, waist: 8.6, fist: 8, foot: 13 },
  bolt:   { arm: [4.8, 3.4, 4], leg: [6.8, 4.4, 3.6], chest: 6.6, waist: 3.4, fist: 4.6, foot: 11 },
  ball:   { arm: [7, 6.4, 6], leg: [7.6, 7, 6.6], chest: 0, waist: 0, fist: 6.6, foot: 12 },
  cape:   { arm: [5, 3.8, 4.4], leg: [6.6, 4.8, 4.2], chest: 6.8, waist: 4, fist: 4.6, foot: 10 },
  plume:  { arm: [5.8, 4.6, 5.2], leg: [7.4, 5.8, 5.8], chest: 8.8, waist: 5, fist: 5, foot: 10.5 },
  coat:   { arm: [7.4, 6.4, 7], leg: [7, 5.4, 5], chest: 8.6, waist: 6.4, fist: 5, foot: 9.5 },
  horns:  { arm: [10, 8.4, 9], leg: [12, 9.6, 9.6], chest: 14, waist: 8, fist: 7.6, foot: 14 },
  skate:  { arm: [4.6, 3.6, 4.2], leg: [6.4, 4.6, 4], chest: 6.4, waist: 3.8, fist: 4.6, foot: 12.5 },
  scarf:  { arm: [4, 3.2, 3.6], leg: [5.8, 4, 3], chest: 5.6, waist: 3.2, fist: 3.8, foot: 10.5 },
};
function fiZig(c, F, a, b, w, n = 5) {   // a lightning seam from a to b
  if (F.sil) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; c.beginPath();
  for (let i = 0; i <= n; i++) { const k = i / n, z = i === 0 || i === n ? 0 : (i % 2 ? w : -w); c.lineTo(a[0] + (b[0] - a[0]) * k + nx * z, a[1] + (b[1] - a[1]) * k + ny * z); }
  c.lineJoin = 'miter'; c.strokeStyle = F.ink; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = F.cl.volt; c.lineWidth = 1.7; c.stroke(); c.lineJoin = 'round';
}
// The weapon in the near hand (ROADMAP M2-ENG-09): F.weapon = { a (its direction, the arms' angle convention), len, grip, style }. The sim's hitboxes sit on this very line.
function fiWeapon(c, F, at) {   // at = [x, y] of the hand if it is not the usual arm's (round fighters)
  const W = F.weapon; if (!W) return; const L = W.len * (1 - W.grip), B = -W.len * W.grip; c.save(); if (at) c.translate(at[0], at[1]); else c.translate(F.nArm.hx, F.shoulderY + F.nArm.hy); c.rotate(Math.atan2(Math.cos(W.a), Math.sin(W.a))); c.lineJoin = 'miter';
  const part = (pts, fill, lit) => { fiPoly(c, pts); if (F.sil) { fiSil(c, F); return; } c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = fill; c.fill(); if (lit) { fiPoly(c, lit[0]); c.fillStyle = lit[1]; c.fill(); } };
  if (W.style === 'bat') { part([[B, -2], [L * 0.34, -2.4], [L * 0.6, -4.6], [L - 2, -5.4], [L, -3], [L, 3], [L - 2, 5.4], [L * 0.6, 4.6], [L * 0.34, 2.4], [B, 2]], '#9aa3bd', [[[L * 0.3, -2], [L * 0.6, -4], [L - 3, -4.8], [L - 3, -0.8], [L * 0.3, -0.4]], '#eef2ff']); part([[B - 2, -3], [B + 11, -2.4], [B + 11, 2.4], [B - 2, 3]], '#e8243f', [[[B - 1, -2.4], [B + 11, -2], [B + 11, -0.4], [B - 1, -0.4]], '#ff7a6a']); }
  else if (W.style === 'neon') { if (!F.sil) { c.save(); c.globalAlpha *= 0.32; c.fillStyle = '#ff4fd8'; c.beginPath(); c.ellipse(L * 0.55, 0, L * 0.56, 11, 0, 0, Math.PI * 2); c.fill(); c.restore(); } part([[8, -4], [L - 3, -4], [L, 0], [L - 3, 4], [8, 4]], '#ff4fd8', [[[9, -2], [L - 4, -2], [L - 2, 0], [L - 4, 1.4], [9, 1.4]], '#fff0fb']); part([[-7, -3.4], [8, -4.4], [8, 4.4], [-7, 3.4]], '#3a4166', [[[-6, -2.6], [8, -3.4], [8, -0.6], [-6, -0.6]], '#8f98b8']); }
  else if (W.style === 'fan') { const n = 7, R = L, rib = []; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * 1.9; rib.push([Math.cos(a) * R * (i % 2 ? 0.94 : 1), Math.sin(a) * R * (i % 2 ? 0.94 : 1)]); } part([[2, -1.5], ...rib, [2, 1.5]], '#fff3d6', [[[4, -1], ...rib.slice(0, 5), [4, 1]], '#ffffff']); if (!F.sil) { c.strokeStyle = '#e8243f'; c.lineWidth = 1.6; c.beginPath(); for (const [x, y] of rib) { c.moveTo(3, 0); c.lineTo(x * 0.94, y * 0.94); } c.stroke(); } part([[-6, -2], [4, -2.2], [4, 2.2], [-6, 2]], '#7a2fd0'); }
  else if (W.style === 'sling') { part([[-8, -2.2], [L * 0.5, -2.4], [L, -9], [L + 4, -7], [L * 0.76, 0], [L + 4, 7], [L, 9], [L * 0.5, 2.4], [-8, 2.2]], '#8a5a34', [[[-7, -1.6], [L * 0.5, -1.6], [L + 1, -7.6], [L * 0.6, -0.4], [-7, -0.2]], '#c98f56']); if (!F.sil) { c.strokeStyle = '#2b2f45'; c.lineWidth = 2; c.beginPath(); c.moveTo(L + 2, -8); c.lineTo(L - 9, 0); c.lineTo(L + 2, 8); c.stroke(); } }
  else if (W.style === 'lance') {   // the pole: a leaf of steel at either end, and wound with cord where it hurts most
    const at0 = k => B + W.len * k; part([[B + 14, -2.6], [L - 14, -2.6], [L - 14, 2.6], [B + 14, 2.6]], '#6e452a', [[[B + 14, -2.6], [L - 14, -2.6], [L - 14, -0.5], [B + 14, -0.5]], '#a87448']);
    for (const [x, d] of [[B, -1], [L, 1]]) { part([[x - 17 * d, -2.6], [x - 13 * d, -6.4], [x - 4 * d, -3.6], [x + 5 * d, 0], [x - 4 * d, 3.6], [x - 13 * d, 6.4], [x - 17 * d, 2.6]], '#77809f', [[[x - 16 * d, -2], [x - 13 * d, -5.2], [x - 4 * d, -2.6], [x + 4 * d, 0], [x - 16 * d, 0]], '#eef3ff']); part([[x - 20 * d, -3.6], [x - 16 * d, -3.6], [x - 16 * d, 3.6], [x - 20 * d, 3.6]], F.cl.goldShade, [[[x - 20 * d, -3.6], [x - 16 * d, -3.6], [x - 16 * d, -0.6], [x - 20 * d, -0.6]], F.cl.gold]); }
    for (const [a, b] of [[0.3, 0.42], [0.58, 0.7]]) part([[at0(a), -3.6], [at0(b), -3.6], [at0(b), 3.6], [at0(a), 3.6]], F.cl.plumeShade, [[[at0(a), -3.6], [at0(b), -3.6], [at0(b), -0.4], [at0(a), -0.4]], F.cl.plume]); }
  else if (W.style === 'half') {   // half a pair of scissors: a ring for the fingers, a blade with a straight edge
    if (F.sil) { c.beginPath(); c.arc(-9, 0, 8, 0, Math.PI * 2); c.strokeStyle = F.sil; c.lineWidth = 5 + (F.grow || 0) * 2; c.stroke(); } else for (const [w, col] of [[8, F.ink], [4.4, F.cl.twin]]) { c.beginPath(); c.arc(-9, 0, 8, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    part([[-3, -2.6], [10, -4], [L - 12, -6.4], [L, 2.4], [8, 2.8], [-3, 2.4]], '#7d88a8', [[[4, -2.8], [L - 12, -5.2], [L - 3, 1], [4, 0.4]], '#f2f6ff']); if (!F.sil) { c.fillStyle = F.ink; c.beginPath(); c.arc(8, -0.6, 1.7, 0, Math.PI * 2); c.fill(); }
  }
  else if (W.style === 'staff') { part([[B, -2.4], [L, -2.4], [L, 2.4], [B, 2.4]], '#8a5a34', [[[B, -2.4], [L, -2.4], [L, -0.6], [B, -0.6]], '#b98350']); for (const [x, d] of [[B, -1], [L, 1]]) part([[x - 9 * d, -4], [x, -4], [x + 5 * d, 0], [x, 4], [x - 9 * d, 4]], F.cl.steelShade, [[[x - 9 * d, -4], [x, -4], [x + 5 * d, 0], [x - 9 * d, 0]], F.cl.steel]); }
  else if (moreWeapons(c, W.style, L, B, part, F)) { /* src/render/weapons.js */ }
  else if (gadgetTool(c, W.style, L, part, F)) { /* one of the thirteen: src/render/gadgets.js */ }
  else { part([[-11, -1.8], [4, -1.8], [4, 1.8], [-11, 1.8]], F.cl.goldShade); part([[3, -8], [7, -8], [7, 8], [3, 8]], F.cl.goldShade, [[[3, -8], [7, -8], [7, 0], [3, 0]], F.cl.gold]); part([[7, -3.6], [L - 9, -2.8], [L, 0], [L - 9, 2.8], [7, 3.6]], F.cl.steelShade, [[[7, -3.6], [L - 9, -2.8], [L, 0], [7, 0]], '#f2f6ff']); }
  c.restore();
}
function fiArm(c, F, S, j, col, lit) {
  const skin = col, skinLit = lit; if (F.look === 'coat' && !F.sil) { col = F.cl.coatShade; lit = j === F.nArm ? F.cl.coat : F.cl.coatShade; }
  const P = [[0, F.shoulderY], [j.ex, F.shoulderY + j.ey], [j.hx, F.shoulderY + j.hy]]; fiInked(c, F, (x, y, k) => fiLimb(c, P, S.arm.map(v => v * k), x, y), col, lit);
  if (F.look === 'bolt') fiZig(c, F, P[0], P[1], 2, 4);
  const a = Math.atan2(P[2][1] - P[1][1], P[2][0] - P[1][0]); c.save(); c.translate(P[2][0], P[2][1]); c.rotate(a); const r = S.fist;
  if (F.look === 'square') { fiInked(c, F, (x, y, k) => fiPoly(c, [[-r * 0.8 * k + x, -r * k], [r * 1.1 * k + x, -r * k], [r * 1.1 * k + x, r * k], [-r * 0.8 * k + x, r * k]]), F.cl.steelShade, F.cl.steel); if (!F.sil) { c.strokeStyle = F.ink; c.lineWidth = 1.2; c.beginPath(); for (const y of [-0.33, 0.33]) { c.moveTo(r * 0.35, r * y); c.lineTo(r * 1.05, r * y); } c.stroke(); } }
  else if (F.look === 'horns') { fiPart(c, F, [[-r * 2.1, -r * 0.8], [-r * 1.66, -r * 1.5], [-r * 1.3, -r * 0.92], [-r * 0.86, -r * 1.5], [-r * 0.5, -r * 0.9], [-r * 0.5, r * 0.9], [-r * 2.1, r * 0.8]], F.cl.hideShade); if (!F.sil) { c.fillStyle = F.cl.hide; c.fillRect(-r * 2, -r * 0.66, r * 1.42, r * 0.62); } fiInked(c, F, (x, y, k) => { c.beginPath(); c.arc(r * 0.2 + x * 0.6, y * 0.6, r * (k === 1 ? 1 : 0.62), 0, Math.PI * 2); }, col, lit); if (!F.sil) { c.strokeStyle = F.ink; c.lineWidth = 1.3; c.beginPath(); for (const y of [-0.34, 0.14, 0.58]) { c.moveTo(r * 0.55, r * y); c.lineTo(r * 1.12, r * y * 0.9); } c.stroke(); } }
  else { if (!F.sil && F.look === 'round') { c.fillStyle = F.cl.band; c.strokeStyle = F.ink; c.lineWidth = 1.4; for (const x of [-r * 1.5, -r * 0.75]) { c.beginPath(); c.rect(x, -r * 0.72, r * 0.62, r * 1.44); c.stroke(); c.fill(); } } fiInked(c, F, (x, y, k) => { c.beginPath(); c.arc(r * 0.25 + x * 0.5, y * 0.5, r * (k === 1 ? 1 : 0.6), 0, Math.PI * 2); }, F.look === 'round' ? F.cl.bandShade : F.look === 'bolt' ? F.cl.voltShade : skin, F.look === 'round' ? F.cl.band : F.look === 'bolt' ? F.cl.volt : skinLit); if (!F.sil && F.look === 'bolt') { c.fillStyle = F.cl.volt; c.strokeStyle = F.ink; c.lineWidth = 1.4; fiPoly(c, [[-r * 2.3, -r * 0.2], [-r * 0.7, -r * 0.95], [-r * 0.5, r * 0.95], [-r * 1.5, r * 0.8]]); c.stroke(); c.fill(); } }
  c.restore();
}
function fiSkate(c, F, L) {   // a boot on two wheels with a stopper at the toe; the wheels stand where the other looks have their soles
  fiPart(c, F, [[-L * 0.48, L * 0.16], [L * 0.74, L * 0.16], [L * 0.8, L * 0.34], [-L * 0.5, L * 0.34]], F.cl.steelShade, 2.4);
  for (const x of [-0.26, 0.5]) { c.beginPath(); c.arc(L * x, L * 0.52, L * 0.26, 0, Math.PI * 2); if (F.sil) { fiSil(c, F); continue; } c.strokeStyle = F.ink; c.lineWidth = 2.6; c.stroke(); c.fillStyle = F.cl.gold; c.fill(); c.fillStyle = F.ink; c.beginPath(); c.arc(L * x, L * 0.52, L * 0.09, 0, Math.PI * 2); c.fill(); }
  c.beginPath(); c.arc(L * 0.86, L * 0.36, L * 0.14, 0, Math.PI * 2); if (F.sil) fiSil(c, F); else { c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fillStyle = F.cl.capShade; c.fill(); }
  fiPart(c, F, [[-L * 0.42, -L * 0.6], [L * 0.2, -L * 0.6], [L * 0.28, -L * 0.24], [L * 0.7, -L * 0.1], [L * 0.8, L * 0.18], [-L * 0.46, L * 0.18]], F.cl.capShade); if (F.sil) return;
  fiPoly(c, [[-L * 0.32, -L * 0.52], [L * 0.12, -L * 0.52], [L * 0.2, -L * 0.18], [L * 0.62, -L * 0.03], [L * 0.66, L * 0.06], [-L * 0.36, L * 0.06]]); c.fillStyle = F.cl.cap; c.fill(); c.fillStyle = '#fff'; c.fillRect(-L * 0.42, -L * 0.62, L * 0.62, L * 0.14); c.strokeStyle = '#fff'; c.lineWidth = 1.1; c.beginPath(); for (const k of [0, 0.13]) { c.moveTo(L * (0.04 + k), -L * (0.32 - k)); c.lineTo(L * (0.24 + k), -L * (0.3 - k)); } c.stroke();
}
function fiLeg(c, F, S, j, col, lit) {
  if (F.look === 'skate') { const l = Math.hypot(j.fx - j.kx, j.fy - j.ky) || 1, k = Math.min(1, 8 / l); fiInked(c, F, (x, y, w) => fiLimb(c, [[0, 0], [j.kx, j.ky], [j.fx + (j.kx - j.fx) * k, j.fy + (j.ky - j.fy) * k]], S.leg.map(v => v * w), x, y), col, lit); c.save(); c.translate(j.fx, j.fy); c.rotate(Math.max(-1.5, Math.min(1.2, Math.atan2(j.fx - j.kx, j.fy - j.ky) * -0.86))); c.translate(0, -7.8); fiSkate(c, F, S.foot); c.restore(); return; }
  const P = [[0, 0], [j.kx, j.ky], [j.fx, j.fy]]; fiInked(c, F, (x, y, k) => fiLimb(c, P, S.leg.map(v => v * k), x, y), col, lit);
  if (F.look === 'bolt') fiZig(c, F, P[0], P[1], 2.4, 4);
  if (F.look === 'horns') { const L = S.foot; c.save(); c.translate(j.fx, j.fy - 1.6); c.rotate(Math.max(-1.1, Math.min(1.1, Math.atan2(j.fx - j.kx, j.fy - j.ky) * -0.62))); fiPart(c, F, [[-L * 0.46, -L * 0.62], [L * 0.32, -L * 0.62], [L * 0.38, -L * 0.24], [L * 0.86, -L * 0.1], [L * 0.94, L * 0.26], [-L * 0.46, L * 0.26]], F.cl.hideShade); if (!F.sil) { fiPoly(c, [[L * 0.44, -L * 0.17], [L * 0.86, -L * 0.1], [L * 0.94, L * 0.24], [L * 0.44, L * 0.24]]); c.lineWidth = 1.6; c.strokeStyle = F.ink; c.stroke(); c.fillStyle = F.cl.steel; c.fill(); c.fillStyle = F.cl.hide; c.fillRect(-L * 0.36, -L * 0.3, L * 0.62, L * 0.18); } fiPart(c, F, [[-L * 0.58, -L * 0.86], [L * 0.44, -L * 0.86], [L * 0.5, -L * 0.58], [L * 0.28, -L * 0.42], [L * 0.1, -L * 0.56], [-L * 0.1, -L * 0.38], [-L * 0.3, -L * 0.56], [-L * 0.52, -L * 0.42]], F.cl.hide, 2.4); c.restore(); return; }
  const L = S.foot, h = F.look === 'square' ? 8 : F.look === 'scarf' ? 4.4 : 5.4, lean = Math.max(-0.9, Math.min(0.9, Math.atan2(j.fx - j.kx, j.fy - j.ky) * -0.55));
  c.save(); c.translate(j.fx, j.fy); c.rotate(lean); const toe = F.look === 'scarf' ? L * 1.05 : L * 0.72;
  fiInked(c, F, (x, y, k) => fiPoly(c, F.look === 'square' ? [[-L * 0.42 * k, -h * 0.75 * k], [L * 0.3 * k, -h * 0.75 * k], [toe * k, -h * 0.1 * k], [toe * k, h * 0.35 * k], [-L * 0.42 * k, h * 0.35 * k]] : [[-L * 0.34 * k, -h * 0.6 * k], [L * 0.14 * k, -h * 0.72 * k], [toe * k, h * 0.2 * k], [toe * 0.9 * k, h * 0.42 * k], [-L * 0.36 * k, h * 0.42 * k]]), F.dark, F.look === 'round' ? F.cl.bandShade : F.look === 'square' || F.look === 'plume' ? F.cl.steelShade : F.look === 'bolt' ? F.cl.volt : F.cl.scarf);
  c.restore();
}
// Puff's whole body: a balloon, knot on top, sash around the middle. R = its radius, sq = how flat a crouch presses it.
function fiBall(c, F, R) {
  const sq = F.ball ? F.ball.sq : 1, s = R / 15, X = R * (2 - sq) ** 0.5, Y = R * sq; c.save();
  fiPoly(c, [[-R * 0.1, -Y * 0.94], [-R * 0.34, -Y * 1.3], [-R * 0.04, -Y * 1.2], [R * 0.2, -Y * 1.42], [R * 0.24, -Y * 1.1], [R * 0.14, -Y * 0.94]]); if (F.sil) { fiSil(c, F); } else { c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = F.dark; c.fill(); c.fillStyle = F.cl.bandShade; c.beginPath(); c.ellipse(0, -Y * 0.99, R * 0.17, R * 0.09, 0, 0, Math.PI * 2); c.lineWidth = 2; c.stroke(); c.fill(); }
  fiInked(c, F, (dx, dy, k) => { c.beginPath(); c.ellipse(dx * 2.6, dy * 2.6, X * (k === 1 ? 1 : 0.84), Y * (k === 1 ? 1 : 0.84), 0, 0, Math.PI * 2); }, F.far, F.col, 3.6);
  if (!F.sil) {
    c.save(); c.beginPath(); c.ellipse(0, 0, X, Y, 0, 0, Math.PI * 2); c.clip();
    c.strokeStyle = F.ink; c.lineWidth = R * 0.4; c.beginPath(); c.ellipse(0, Y * 0.12, X * 1.12, Y * 0.44, 0, 0.12, Math.PI - 0.12); c.stroke(); c.strokeStyle = F.cl.band; c.lineWidth = R * 0.27; c.stroke(); c.strokeStyle = F.cl.bandShade; c.lineWidth = R * 0.08; c.beginPath(); c.ellipse(0, Y * 0.2, X * 1.12, Y * 0.44, 0, 0.12, Math.PI - 0.12); c.stroke();
    c.restore(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-X * 0.42, -Y * 0.52, R * 0.2, R * 0.11, -0.7, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(-X * 0.64, -Y * 0.22, R * 0.055, 0, Math.PI * 2); c.fill();
    fiEyes(c, F, R * 0.3, -Y * 0.2, s * 0.86); fiMouth(c, F, R * 0.4, Y * 0.2, s * 0.8);
  }
  c.restore();
}
export function drawHead(c, F) {
  if (LOOKS[F.look]) { LOOKS[F.look][1](c, F, drawHead); return; }
  if (F.look === 'ball') { c.save(); c.translate(0, F.headY); c.lineJoin = 'round'; fiBall(c, F, F.head); c.restore(); return; }
  const R = F.head, y = F.headY, s = R / 15, hair = F.dark, gl = F.hairLit; c.save(); c.translate(0, y); c.lineJoin = 'round';
  if (F.look === 'horns') {
    const P = L => L.map(([x, q]) => [x * R, q * R]), sway = Math.sin(F.t * 0.13) * 0.05 + (F.blow || 0) * 0.1, horn = (L, band) => { fiPart(c, F, P(L), F.cl.hornShade); if (F.sil) return; fiPoly(c, P(band)); c.fillStyle = F.cl.horn; c.fill(); };
    fiPart(c, F, [[0.3, -0.95], [-0.2, -1.42], [-0.55, -1.0], [-1.42, -1.2], [-1.18, -0.6], [-2.05, -0.3], [-1.3, 0.06], [-2.2, 0.86], [-1.16, 0.7], [-1.62, 1.66], [-0.46, 1.1], [0, 0]].map(([x, q], i) => [x * R * (i % 2 ? 1 + sway : 1), q * R + (i % 2 ? sway * R : 0)]), hair, 3.4);
    horn([[0.36, -0.8], [0.72, -1.28], [1.2, -1.6], [1.74, -2.1], [1.66, -1.46], [1.34, -0.96], [0.98, -0.5]], [[0.6, -0.86], [0.92, -1.28], [1.32, -1.58], [1.66, -1.96], [1.3, -1.42], [0.96, -0.98]]);
    fiPart(c, F, P([[-0.5, -0.02], [-1.34, -0.42], [-0.86, 0.34], [-0.4, 0.4]]), F.far, 2.6);   // the ear
    fiInked(c, F, (dx, dy, k) => fiPoly(c, [[-0.86, -0.66], [-0.2, -0.98], [0.55, -0.92], [0.98, -0.5], [0.94, -0.1], [1.14, 0.3], [1.1, 0.8], [0.62, 1.1], [-0.12, 1.08], [-0.74, 0.72], [-0.98, 0.08]].map(([x, q]) => [x * R * k + dx, q * R * k + dy])), F.far, F.col, 3.4);
    if (!F.sil) {
      fiEyes(c, F, R * 0.3, R * 0.02, s * 0.88); if (F.mood !== 'hurt' && F.mood !== 'out') { fiPoly(c, P([[-0.36, -0.52], [1.0, -0.5], [0.98, -0.24], [0.34, -0.14], [-0.3, -0.3]])); c.fillStyle = F.ink; c.fill(); }
      fiMouth(c, F, R * 0.46, R * 0.72, s * 1.05); for (const x of [0.2, 0.86]) { fiPoly(c, P([[x, 0.78], [x + 0.04, 0.22], [x + 0.24, 0.72]])); c.strokeStyle = F.ink; c.lineWidth = 1.8; c.stroke(); c.fillStyle = F.cl.horn; c.fill(); }
      c.strokeStyle = F.ink; c.lineWidth = 3.4; c.beginPath(); c.arc(R * 1.02, R * 0.38, R * 0.17, -0.4, Math.PI * 1.3); c.stroke(); c.strokeStyle = F.cl.gold; c.lineWidth = 1.7; c.stroke();
    }
    horn([[-0.7, -0.62], [-1.04, -1.2], [-0.94, -1.86], [-0.4, -2.46], [-0.48, -1.78], [-0.34, -1.3], [0.04, -0.88]], [[-0.44, -0.78], [-0.72, -1.24], [-0.7, -1.76], [-0.46, -2.24], [-0.6, -1.76], [-0.5, -1.3], [-0.22, -0.88]]);
  } else if (F.look === 'plume') {   // a crest of feathers over an open helmet
    const P = L => L.map(([x, q]) => [x * R, q * R]), sway = Math.sin(F.t * 0.12) * 0.07 + (F.blow || 0) * 0.14, B = (x, q) => [x + sway * (-1 - q) * 0.9, q];
    fiPart(c, F, P([[0.46, -0.96], B(0.98, -1.62), B(0.62, -1.72), B(0.7, -2.2), B(0.2, -2.04), B(-0.02, -2.5), B(-0.46, -2.16), B(-1.02, -2.36), B(-1.16, -1.84), B(-1.78, -1.7), B(-1.5, -1.22), B(-1.9, -0.7), [-1.2, -0.56], [-0.6, -0.8]]), F.cl.plumeShade, 3.4);
    if (!F.sil) { fiPoly(c, P([[0.4, -1.0], B(0.76, -1.54), B(0.44, -1.58), B(0.46, -1.96), B(0.08, -1.82), B(-0.08, -2.2), B(-0.42, -1.9), B(-0.86, -2.04), B(-0.96, -1.62), B(-1.4, -1.5), [-0.9, -1.1], [-0.3, -1.0]])); c.fillStyle = F.cl.plume; c.fill(); c.strokeStyle = F.cl.plumeShade; c.lineWidth = 1.5; c.beginPath(); for (const [a, b, d, e] of [[0.1, -1.0, 0.3, -1.74], [-0.2, -1.02, -0.26, -1.9], [-0.5, -0.98, -0.86, -1.72]]) { c.moveTo(a * R, b * R); c.lineTo((d + sway * 0.6) * R, e * R); } c.stroke(); }
    fiInked(c, F, (dx, dy, k) => { c.beginPath(); c.arc(dx * 1.6, dy * 1.6, R * (k === 1 ? 1 : 0.8), 0, Math.PI * 2); }, F.far, F.col, 3.4); if (!F.sil) { fiEyes(c, F, R * 0.3, R * 0.12, s * 0.94); fiMouth(c, F, R * 0.4, R * 0.7, s * 0.9); }
    fiPart(c, F, P([[-1.12, 0.62], [-1.16, -0.1], [-0.96, -0.72], [-0.46, -1.1], [0.2, -1.18], [0.74, -0.92], [1.06, -0.44], [1.1, -0.2], [0.42, -0.34], [0.2, -0.16], [-0.24, -0.2], [-0.3, 0.42], [-0.06, 0.98], [-0.62, 1.02]]), F.cl.steelShade, 3);   // the bowl and the cheek piece
    if (!F.sil) { fiPoly(c, P([[-0.92, -0.42], [-0.44, -0.96], [0.2, -1.04], [0.66, -0.82], [0.9, -0.48], [0.3, -0.52], [-0.36, -0.42], [-0.6, 0.1]])); c.fillStyle = F.cl.steel; c.fill(); c.strokeStyle = F.ink; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-0.98 * R, -0.34 * R); c.lineTo(1.04 * R, -0.36 * R); c.stroke(); c.strokeStyle = F.cl.gold; c.lineWidth = 2.2; c.stroke(); }
    fiPart(c, F, P([[0.62, -0.42], [0.86, -0.42], [0.94, 0.3], [0.78, 0.42]]), F.cl.goldShade, 2.2); if (!F.sil) { fiPoly(c, P([[0.68, -0.4], [0.8, -0.4], [0.86, 0.26], [0.79, 0.3]])); c.fillStyle = F.cl.gold; c.fill(); }   // the nose guard
  } else if (F.look === 'square') {
    fiInked(c, F, (dx, dy, k) => fiPoly(c, [[-R * k + dx, -R * 0.86 * k + dy], [R * k + dx, -R * 0.86 * k + dy], [R * 1.02 * k + dx, R * 0.55 * k + dy], [R * 0.72 * k + dx, R * k + dy], [-R * 0.6 * k + dx, R * k + dy], [-R * k + dx, R * 0.6 * k + dy]]), F.far, F.col, 3.4);
    if (F.sil) { fiPoly(c, [[-R * 1.08, -R * 0.72], [-R * 1.02, -R * 1.5], [R * 1.1, -R * 1.58], [R * 1.06, -R * 0.8]]); fiSil(c, F); }
    else {
      const top = []; for (let i = 0; i <= 8; i++) top.push([-R * 1.05 + i * R * 0.27, -R * (i % 2 ? 1.42 : 1.6)]); fiPoly(c, [[-R * 1.1, -R * 0.1], ...top, [R * 1.08, -R * 0.62], [R * 0.2, -R * 0.74], [-R * 0.62, -R * 0.62], [-R * 0.66, -R * 0.05]]); c.lineWidth = 3; c.strokeStyle = F.ink; c.stroke(); c.fillStyle = hair; c.fill();
      fiPoly(c, [[-R * 0.9, -R * 1.34], [R * 0.9, -R * 1.42], [R * 0.86, -R * 1.24], [-R * 0.88, -R * 1.14]]); c.fillStyle = gl; c.fill();
      fiEyes(c, F, R * 0.24, -R * 0.12, s * 0.94); if (F.mood !== 'hurt' && F.mood !== 'out') { c.fillStyle = F.ink; fiPoly(c, [[-R * 0.42, -R * 0.62], [R * 0.98, -R * 0.62], [R * 0.95, -R * 0.4], [R * 0.24, -R * 0.24], [-R * 0.4, -R * 0.42]]); c.fill(); }
      c.strokeStyle = F.cl.band; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-R * 0.5, R * 0.5); c.lineTo(-R * 0.18, R * 0.22); c.stroke(); fiMouth(c, F, R * 0.3, R * 0.56, s); c.fillStyle = F.ink; c.globalAlpha *= 0.28; fiPoly(c, [[-R * 0.5, R * 0.98], [R * 0.72, R * 0.98], [R * 0.98, R * 0.56], [R * 0.7, R * 0.8], [-R * 0.3, R * 0.82]]); c.fill();
    }
  } else {
    const spikes = F.look === 'coat' ? [[0.3, -0.96], [-0.3, -1.42], [-0.7, -1.02], [-1.75, -1.2], [-1.16, -0.56], [-2.2, -0.36], [-1.2, 0.02], [-1.9, 0.6], [-0.9, 0.5]] : F.look === 'cape' ? [[0.4, -0.96], [-0.1, -1.4], [-0.5, -1.06], [-1.2, -1.3], [-1.06, -0.7], [-1.66, -0.5], [-1.14, -0.1], [-1.72, 0.34], [-1.02, 0.42], [-1.4, 1.1], [-0.6, 0.86]] : F.look === 'bolt' ? [[0.62, -0.8], [0.5, -1.6], [0.2, -1.3], [-0.28, -2.95], [-0.5, -1.8], [-1.7, -2.65], [-1.1, -1.35], [-2.75, -1.55], [-1.2, -0.6], [-2.05, -0.1], [-0.94, 0.36]] : F.look === 'round' ? [[-0.2, -0.98], [-0.62, -1.62], [-0.72, -1.02], [-1.42, -1.38], [-1.06, -0.66], [-1.86, -0.62], [-1.12, -0.16], [-1.78, 0.36], [-1.04, 0.3], [-1.5, 1.02], [-0.66, 0.78]] : [[0.3, -0.98], [-0.5, -1.5], [-2.15, -1.36], [-1.05, -0.92], [-2.5, -0.62], [-1.08, -0.3], [-1.9, 0.12], [-0.9, 0.42]], sway = Math.sin(F.t * 0.16) * 0.05 + (F.blow || 0) * 0.12;
    if (F.look === 'skate') { const L = [[-0.5, -0.86, 0.5], [-1.02, -0.5, 0.52], [-1.3, 0.06, 0.52], [-1.24, 0.62, 0.48], [-0.86, 1.06, 0.46], [-0.4, 0.96, 0.4], [-0.7, 0.3, 0.7]].map(([x, q, z], i) => [x * R + sway * R * (i % 2 ? 2 : 1), q * R, z * R]), all = () => { c.beginPath(); for (const [x, y2, z] of L) { c.moveTo(x + z, y2); c.arc(x, y2, z, 0, Math.PI * 2); } }; all(); if (F.sil) fiSil(c, F); else { c.strokeStyle = F.ink; c.lineWidth = 6.4; c.stroke(); all(); c.fillStyle = hair; c.fill(); c.strokeStyle = gl; c.lineWidth = 1.5; for (const [x, y2, z] of L.slice(1, 5)) { c.beginPath(); c.arc(x + z * 0.1, y2, z * 0.5, 2.4, 5.2); c.stroke(); } } }   // curls
    else { const back = spikes.map(([x, q], i) => [x * R * (i % 2 ? 1 + sway : 1), q * R + (i % 2 ? sway * R * 1.4 : 0)]); fiPoly(c, [...back, [0, 0]]); if (!F.sil) { c.strokeStyle = F.ink; c.lineWidth = 3.4; c.stroke(); } c.fillStyle = F.sil || hair; c.fill(); }
    fiInked(c, F, (dx, dy, k) => { c.beginPath(); c.arc(dx * 1.6, dy * 1.6, R * (k === 1 ? 1 : 0.8), 0, Math.PI * 2); }, F.far, F.col, 3.4);
    if (!F.sil && F.look === 'round') {
      fiEyes(c, F, R * 0.24, R * 0.16, s); fiMouth(c, F, R * 0.34, R * 0.66, s);
      c.save(); c.beginPath(); c.arc(0, 0, R + 0.6, 0, Math.PI * 2); c.clip(); c.fillStyle = F.ink; c.fillRect(-R - 2, -R * 0.68, R * 2 + 4, R * 0.5); c.fillStyle = F.cl.band; c.fillRect(-R - 2, -R * 0.6, R * 2 + 4, R * 0.34); c.fillStyle = F.cl.bandShade; c.fillRect(-R - 2, -R * 0.6, R * 0.9, R * 0.34); c.restore();
      const top = [[-0.86, -0.62], [-0.62, -1.62], [-0.3, -1.06], [0.02, -1.66], [0.22, -1.02], [0.66, -1.38], [0.62, -0.86], [1.12, -0.86], [0.8, -0.56]].map(([x, q], i) => [x * R, q * R + (i % 2 ? sway * R : 0)]); fiPoly(c, top); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = hair; c.fill(); fiPoly(c, [[-0.52, -0.92], [-0.56, -1.36], [-0.26, -0.96], [0.06, -1.34], [0.22, -0.9]].map(([x, q]) => [x * R, q * R])); c.fillStyle = gl; c.fill();
    } else if (F.look === 'coat') {
      if (!F.sil) {
        fiEyes(c, F, R * 0.26, R * 0.16, s * 0.98); fiMouth(c, F, R * 0.36, R * 0.66, s * 0.95);
        c.save(); c.beginPath(); c.arc(0, 0, R + 0.6, 0, Math.PI * 2); c.clip(); c.fillStyle = F.ink; c.fillRect(-R - 2, -R * 0.62, R * 2 + 4, R * 0.3); c.fillStyle = F.cl.coatShade; c.fillRect(-R - 2, -R * 0.55, R * 2 + 4, R * 0.16); c.restore();
        const top = [[-0.9, -0.5], [-0.74, -1.16], [-0.1, -1.36], [0.62, -1.22], [0.96, -0.72], [0.5, -0.78], [0.1, -0.66], [-0.4, -0.7]].map(([x, q], i) => [x * R, q * R + (i === 2 || i === 3 ? sway * R * 0.6 : 0)]); fiPoly(c, top); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = hair; c.fill(); fiPoly(c, [[-0.6, -0.9], [-0.1, -1.18], [0.5, -1.06], [0.1, -0.96]].map(([x, q]) => [x * R, q * R])); c.fillStyle = gl; c.fill();
      }
      c.beginPath(); c.arc(R * 0.74, -R * 0.74, R * 0.42, 0, Math.PI * 2); if (F.sil) fiSil(c, F); else { c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = '#dfe9ff'; c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(R * 0.62, -R * 0.86, R * 0.17, 0, Math.PI * 2); c.fill(); c.fillStyle = F.ink; c.beginPath(); c.arc(R * 0.78, -R * 0.7, R * 0.1, 0, Math.PI * 2); c.fill(); }   // the mirror
    } else if (F.look === 'skate') {
      const P = L => L.map(([x, q]) => [x * R, q * R]); if (!F.sil) { fiEyes(c, F, R * 0.3, R * 0.2, s * 0.96); fiMouth(c, F, R * 0.4, R * 0.68, s * 0.95); }
      fiPart(c, F, P([[0.2, -0.62], [1.3, -0.74], [2.14, -0.5], [2.3, -0.2], [1.5, -0.3], [0.5, -0.22]]), F.cl.capShade); fiPart(c, F, P([[-1.1, -0.22], [-1.06, -0.86], [-0.6, -1.32], [0.1, -1.46], [0.76, -1.2], [1.06, -0.62], [0.98, -0.26]]), F.cl.cap);
      if (!F.sil) { fiPoly(c, P([[-0.3, -1.3], [0.2, -1.38], [0.72, -1.1], [0.9, -0.5], [0.24, -0.44], [0.06, -0.9]])); c.fillStyle = '#fff'; c.globalAlpha *= 0.92; c.fill(); c.globalAlpha /= 0.92; c.strokeStyle = F.ink; c.lineWidth = 1.4; c.stroke(); fiPoly(c, P([[0.62, -0.98], [0.44, -0.7], [0.6, -0.72], [0.46, -0.5], [0.8, -0.8], [0.62, -0.8]])); c.fillStyle = F.cl.capShade; c.fill(); c.strokeStyle = F.cl.capShade; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-1.04 * R, -0.3 * R); c.lineTo(0.96 * R, -0.34 * R); c.stroke(); }
    } else if (!F.sil && F.look === 'cape') {
      fiEyes(c, F, R * 0.26, R * 0.14, s * 0.96); fiMouth(c, F, R * 0.36, R * 0.66, s * 0.9);
      c.save(); c.beginPath(); c.arc(0, 0, R + 0.6, 0, Math.PI * 2); c.clip(); c.fillStyle = F.ink; c.fillRect(-R - 2, -R * 0.56, R * 2 + 4, R * 0.3); c.fillStyle = F.cl.gold; c.fillRect(-R - 2, -R * 0.49, R * 2 + 4, R * 0.16); c.restore(); fiPoly(c, [[R * 0.62, -R * 0.78], [R * 0.84, -R * 0.42], [R * 0.62, -R * 0.1], [R * 0.4, -R * 0.42]]); c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fillStyle = '#7fe7ff'; c.fill();
      const lock = [[-0.9, -0.5], [-0.66, -1.2], [0, -1.32], [0.66, -1.06], [1.06, -0.5], [1.02, 0.06], [0.74, -0.42], [0.3, -0.7], [-0.02, -0.3], [-0.24, -0.72], [-0.6, -0.36]].map(([x, q], i) => [x * R, q * R + (i > 4 && i < 9 ? sway * R : 0)]); fiPoly(c, lock); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = hair; c.fill(); fiPoly(c, [[-0.5, -0.94], [-0.1, -1.16], [0.44, -1.0], [0.1, -0.86], [-0.3, -0.72]].map(([x, q]) => [x * R, q * R])); c.fillStyle = gl; c.fill();
    } else if (!F.sil && F.look === 'bolt') {
      fiPoly(c, [[-0.42, -0.42], [1.02, -0.5], [1.0, 0.5], [0.5, 0.36], [0.1, 0.56], [-0.5, 0.3]].map(([x, q]) => [x * R, q * R])); c.fillStyle = F.ink; c.fill();   // the mask
      fiEyes(c, F, R * 0.3, R * 0.02, s * 0.92); fiMouth(c, F, R * 0.36, R * 0.72, s * 0.9);
      const lock = [[-0.7, -0.62], [-0.2, -1.24], [0.02, -0.9], [0.5, -1.5], [0.5, -0.96], [1.3, -1.02], [0.74, -0.5], [0.36, -0.66], [0.1, -0.42], [-0.2, -0.7]].map(([x, q], i) => [x * R, q * R + (i % 2 ? sway * R : 0)]); fiPoly(c, lock); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = hair; c.fill();
      fiPoly(c, [[-0.5, -1.86], [-0.24, -1.62], [-0.44, -1.36], [0.06, -1.06], [-0.5, -0.86], [-0.36, -1.18], [-0.78, -1.46]].map(([x, q]) => [x * R, q * R])); c.strokeStyle = F.ink; c.lineWidth = 1.6; c.stroke(); c.fillStyle = F.cl.volt; c.fill();   // the lit streak in the hair
    } else if (!F.sil) {
      const hurt = F.mood === 'hurt' || F.mood === 'out'; fiPoly(c, [[-R * 0.5, -R * 0.5], [R * 1.12, -R * 0.62], [R * 1.2, R * 0.02], [R * 0.7, R * 0.3], [-R * 0.42, R * 0.16]]); c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = hurt ? '#4a3a5e' : '#1b1f45'; c.fill();
      const g = hurt ? 0.5 : (F.t * 0.02) % 1.6; c.save(); c.clip(); c.fillStyle = F.mood === 'fierce' || F.mood === 'charge' ? '#fff7c9' : F.cl.scarf; fiPoly(c, [[-R * 0.3, -R * 0.24], [R * 1.1, -R * 0.38], [R * 1.12, -R * 0.12], [-R * 0.3, -R * 0.02]]); c.fill(); c.fillStyle = 'rgba(255,255,255,0.85)'; fiPoly(c, [[R * (g * 1.6 - 0.8), -R], [R * (g * 1.6 - 0.5), -R], [R * (g * 1.6 - 0.9), R], [R * (g * 1.6 - 1.2), R]]); c.fill(); c.restore();
      if (hurt) { c.strokeStyle = '#fff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(R * 0.2, -R * 0.5); c.lineTo(R * 0.42, -R * 0.14); c.lineTo(R * 0.3, R * 0.02); c.lineTo(R * 0.56, R * 0.24); c.stroke(); } fiMouth(c, F, R * 0.36, R * 0.64, s * 0.9);
      fiPoly(c, [[-0.3, -0.86], [0.1, -1.5], [0.36, -0.94], [0.92, -1.16], [0.86, -0.62]].map(([x, q]) => [x * R, q * R])); c.strokeStyle = F.ink; c.lineWidth = 2.8; c.stroke(); c.fillStyle = hair; c.fill();
    }
  }
  c.restore();
}
// The arm of a round fighter: a stub that grows out of the side of the body, no elbow, no hand. The near one's root has no ink, so it belongs to the ball.
function fiStub(c, F, j, col, shadeCol, near) {
  const x = j.hx, y = j.hy, l = Math.hypot(x, y) || 1, B = F.ball, e = ballEnd(B, x, y, B.arm), Y = F.headY, ux = x / l, uy = y / l, r0 = 9, r1 = 7, f = Math.atan2(uy, ux), ax = ux * B.r * 0.88, ay = Y + uy * B.r * 0.88, shape = (dx, dy) => { c.beginPath(); c.moveTo(ax - uy * r0 + dx, ay + ux * r0 + dy); c.arc(e.x + dx, Y + e.y + dy, r1, f + Math.PI / 2, f - Math.PI / 2, true); c.lineTo(ax + uy * r0 + dx, ay - ux * r0 + dy); c.closePath(); };
  shape(0, 0); if (F.sil) { fiSil(c, F); return; } c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = shadeCol; c.fill(); c.save(); c.clip(); shape(-1.4, -2.6); c.fillStyle = col; c.fill(); c.restore(); if (!near) return;
  c.save(); c.beginPath(); c.arc(0, Y, B.r - 1.2, 0, Math.PI * 2); c.clip(); c.beginPath(); c.arc(ax, ay, r0 + 0.6, 0, Math.PI * 2); c.fillStyle = col; c.fill(); c.restore();
}
// Limbs of a round fighter: two joints between the rim and the end that ballEnd gives, a boot (or a mitten) on it.
function fiBallLimb(c, F, S, j, leg, col, lit) {
  const x = leg ? j.fx : j.hx, y = leg ? j.fy : j.hy, mx = leg ? j.kx : j.ex, my = leg ? j.ky : j.ey, l = Math.hypot(x, y) || 1, B = F.ball, k = leg ? B.leg : B.arm, e = ballEnd(B, x, y, k), Y = F.headY, r = B.r * 0.7, a = [x / l * r, Y + y / l * r], q = [a[0] + mx * k, a[1] + my * k], E = [e.x, Y + e.y];
  fiInked(c, F, (dx, dy, w) => fiLimb(c, [a, [(q[0] + E[0]) / 2, (q[1] + E[1]) / 2], E], (leg ? S.leg : S.arm).map(v => v * w), dx, dy), col, lit); c.save(); c.translate(E[0], E[1]);
  if (leg) { c.rotate(Math.max(-1.3, Math.min(1.3, Math.atan2(x, y) * -0.8))); const L = S.foot; fiInked(c, F, (dx, dy, w) => { c.beginPath(); c.ellipse(L * 0.16 + dx * 0.4, -1.5 + dy * 0.4, L * 0.62 * (w === 1 ? 1 : 0.62), L * 0.42 * (w === 1 ? 1 : 0.6), 0, 0, Math.PI * 2); }, F.dark, F.cl.bandShade); }
  else fiInked(c, F, (dx, dy, w) => { c.beginPath(); c.arc(dx * 0.6, dy * 0.6, S.fist * (w === 1 ? 1 : 0.62), 0, Math.PI * 2); }, F.cl.bandShade, F.cl.band);
  c.restore();
}
// Both hands on a pole: the far arm bent so that its hand lies on it, behind the near one or in front, whichever is nearer to the far hand's own pose; out of reach = the pose as it is.
function fiReach(F) {
  const W = F.weapon, n = F.nArm, f = F.fArm, U = Math.hypot(f.ex, f.ey), V = Math.hypot(f.hx - f.ex, f.hy - f.ey), dx = Math.sin(W.a), dy = Math.cos(W.a); let best = null;
  for (const k of [-20, -14, 14, 20]) { if (k < -W.len * W.grip + 16 || k > W.len * (1 - W.grip) - 16) continue; const x = n.hx + dx * k, y = n.hy + dy * k, d = Math.hypot(x, y); if (d > U + V - 0.6 || d < 6) continue; const q = Math.hypot(x - f.hx, y - f.hy) + (k > 0 ? 6 : 0); if (!best || q < best.q) best = { x, y, d, q }; }
  if (!best) return f; const { x, y, d } = best, a = (U * U - V * V + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - a * a)), px = -y / d, py = x / d, s = py > 0 ? 1 : -1; return { ex: x / d * a + px * h * s, ey: y / d * a + py * h * s, hx: x, hy: y };   // the elbow hangs down
}
export function drawFighter(c, F) {
  if (LOOKS[F.look]) { LOOKS[F.look][0](c, F, fiWeapon, drawHead); return; }
  if (F.look === 'ball' && F.ball) { const S = FI.ball, lit = F.sil ? null : F.col, far = F.sil ? null : F.far; c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; fiBallLimb(c, F, S, F.fLeg, 1, F.dark, far); fiStub(c, F, F.fArm, F.far, F.dark, false); fiBallLimb(c, F, S, F.nLeg, 1, F.far, lit); c.translate(0, F.headY); fiBall(c, F, F.ball.r); c.translate(0, -F.headY); if (F.weapon) { const e = ballEnd(F.ball, F.nArm.hx, F.nArm.hy, F.ball.arm); fiWeapon(c, F, [e.x, F.headY + e.y]); } fiStub(c, F, F.nArm, F.col, F.far, true); c.restore(); return; }
  if (F.weapon && F.weapon.two) F = Object.assign({}, F, { fArm: fiReach(F) });
  const S = FI[F.look] || FI.round, sy = F.shoulderY, lit = F.sil ? null : F.col, farLit = F.sil ? null : F.far; c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  fiLeg(c, F, S, F.fLeg, F.dark, farLit); fiArm(c, F, S, F.fArm, F.dark, farLit);
  fiInked(c, F, (dx, dy, k) => fiPoly(c, [[-S.chest * 0.42 * k + dx, sy - 7], [S.chest * 0.42 * k + dx, sy - 7], [S.chest * k + dx, sy - 2], [S.chest * 0.86 * k + dx, sy + 7], [S.waist * k + dx, -3], [-S.waist * k + dx, -3], [-S.chest * 0.86 * k + dx, sy + 7], [-S.chest * k + dx, sy - 2]]), F.far, lit);
  if (F.look === 'plume') {   // strips below the belt
    const L = [[-9.4, 9], [-5.6, 13], [-1.8, 11], [2, 14], [5.8, 10]]; for (const [x, h] of L) fiPart(c, F, [[x * 0.72, -4], [x * 0.72 + 3.6, -4], [x + 4.4, h], [x + 0.2, h + 1.4]], F.cl.plumeShade, 2); if (!F.sil) for (const [x, h] of L) { fiPoly(c, [[x * 0.72 + 0.8, -3], [x * 0.72 + 2.6, -3], [x + 2.8, h - 1.6], [x + 0.9, h - 1]]); c.fillStyle = F.cl.plume; c.fill(); }
  }
  if (F.look === 'horns') {   // belt with a flap, the hide over both shoulders
    fiPart(c, F, [[-8.4, -4], [8.4, -4], [9.6, 9], [5.4, 15], [1.6, 10], [-2.6, 16], [-6, 10], [-9.4, 12]], F.cl.hideShade); if (!F.sil) { c.fillStyle = F.cl.hide; fiPoly(c, [[-7, -2], [7, -2], [7.8, 6.5], [3, 9], [-2, 7], [-7.4, 8.4]]); c.fill(); }
  }
  if (!F.sil) {
    c.strokeStyle = F.col; c.lineWidth = Math.max(2, S.waist * 0.7); c.beginPath(); c.moveTo(0, sy - 6); c.lineTo(0, -3); c.stroke();
    if (F.look === 'round') { c.fillStyle = F.cl.band; c.strokeStyle = F.ink; c.lineWidth = 1.6; c.beginPath(); c.rect(-5.4, -6.5, 10.8, 4.4); c.stroke(); c.fill(); c.fillStyle = F.cl.bandShade; c.fillRect(-5.4, -3.8, 10.8, 1.7); }
    else if (F.look === 'square') { c.strokeStyle = F.ink; c.lineWidth = 6; c.beginPath(); c.moveTo(-9.5, sy - 2); c.lineTo(7.5, -5); c.stroke(); c.strokeStyle = F.cl.steelShade; c.lineWidth = 3.4; c.stroke(); c.fillStyle = F.ink; c.fillRect(-10, -7.5, 20, 7); c.fillStyle = F.cl.steel; c.fillRect(-3.6, -7, 7.2, 6); }
    else if (F.look === 'plume') { fiPoly(c, [[-6.6, sy - 7], [6.4, sy - 7], [9, sy], [7.6, sy + 11], [0.6, sy + 14.5], [-7.4, sy + 11], [-9, sy]]); c.strokeStyle = F.ink; c.lineWidth = 2.4; c.stroke(); c.fillStyle = F.cl.steelShade; c.fill(); fiPoly(c, [[-5, sy - 5.4], [5, sy - 5.4], [6.8, sy], [5.4, sy + 6], [0.4, sy + 9], [-1.6, sy + 1]]); c.fillStyle = F.cl.steel; c.fill(); c.strokeStyle = F.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1, sy - 6); c.lineTo(0.6, sy + 13); c.stroke(); c.fillStyle = F.ink; c.fillRect(-7, -6.8, 14, 4.6); c.fillStyle = F.cl.gold; c.fillRect(-6, -5.8, 12, 2.6); }
    else if (F.look === 'cape') { c.fillStyle = F.cl.capeShade; fiPoly(c, [[-8.6, sy - 8], [7.6, sy - 8], [4.8, sy - 1], [0, sy + 3], [-6, sy]]); c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fill(); c.fillStyle = F.cl.gold; c.beginPath(); c.arc(3.4, sy - 1.6, 2.3, 0, Math.PI * 2); c.stroke(); c.fill(); c.fillStyle = F.ink; c.fillRect(-5, -6.4, 10, 3.8); c.fillStyle = F.cl.gold; c.fillRect(-1.6, -6.4, 3.8, 3.8); }
    else if (F.look === 'bolt') { fiPoly(c, [[2.6, sy - 6], [-4.4, sy + 5], [-0.6, sy + 5.4], [-3.4, -6], [4.8, sy + 2.6], [0.8, sy + 2.2], [5, sy - 6]]); c.strokeStyle = F.ink; c.lineWidth = 2; c.stroke(); c.fillStyle = F.cl.volt; c.fill(); c.fillStyle = F.ink; c.fillRect(-4.8, -5.4, 9.6, 3); }
    else if (F.look === 'skate') { c.strokeStyle = F.ink; c.lineWidth = 5.4; c.beginPath(); c.moveTo(-5.6, sy - 1); c.lineTo(5.6, sy + 1.4); c.stroke(); c.strokeStyle = F.cl.cap; c.lineWidth = 2.6; c.stroke(); }
    else if (F.look === 'horns') { c.fillStyle = F.ink; c.fillRect(-9.6, -8, 19.2, 6.6); c.fillStyle = F.cl.goldShade; c.beginPath(); c.arc(1.6, -4.8, 4.2, 0, Math.PI * 2); c.strokeStyle = F.ink; c.lineWidth = 1.8; c.stroke(); c.fill(); c.fillStyle = F.cl.gold; c.beginPath(); c.arc(2.1, -5.3, 2.7, 0, Math.PI * 2); c.fill(); }
    else { c.fillStyle = F.ink; c.fillRect(-4.6, -6, 9.2, 3.4); }
  }
  if (F.look === 'skate') { fiPart(c, F, [[-6.4, -9], [6.2, -9], [7.4, -2], [5.4, 3], [6.6, 13], [1.4, 12], [0.6, 3], [-7.6, 4]], F.cl.capShade, 2.6); if (!F.sil) { c.fillStyle = F.cl.cap; c.fillRect(-5.2, -7.6, 10.6, 3.4); c.fillRect(2.2, 0, 2.6, 9.6); } }   // a shirt, its sleeves knotted in front
  if (F.look === 'horns') { fiPart(c, F, [[-14.5, sy + 4], [-18.5, sy - 3], [-16, sy - 11], [-6, sy - 15], [8, sy - 14], [16, sy - 8], [17, sy + 1], [13, sy + 11], [9, sy + 4], [5, sy + 14], [0.6, sy + 5.5], [-4, sy + 14.5], [-7.6, sy + 5], [-12, sy + 12]], F.cl.hideShade); if (!F.sil) { fiPoly(c, [[-15, sy - 3], [-13, sy - 9], [-5, sy - 12.4], [7, sy - 11.6], [13.4, sy - 6], [13, sy + 1], [8.6, sy - 2], [4.6, sy + 5], [0, sy - 1], [-4.4, sy + 5.4], [-8, sy - 1.4], [-11.6, sy + 3.4]]); c.fillStyle = F.cl.hide; c.fill(); } }
  if (F.look === 'coat') { const a = Math.min(F.nLeg.kx, F.fLeg.kx), b = Math.max(F.nLeg.kx, F.fLeg.kx), y = Math.max(F.nLeg.ky, F.fLeg.ky); fiPart(c, F, [[-8.4, sy - 6], [7.6, sy - 6], [8.8, sy + 6], [6.6, -4], [b + 9, y + 3], [b * 0.4 + 1, y - 2], [a - 11, y + 7], [-7.6, -4], [-9.4, sy + 6]], F.cl.coatShade); if (!F.sil) { fiPart(c, F, [[1.6, sy - 6], [7.4, sy - 5], [5.4, sy + 7], [2.4, -5], [-0.4, sy + 6]], F.far, 1.6); c.fillStyle = F.ink; c.fillRect(-7, -6.4, 13.4, 2.6); } }
  drawHead(c, F); fiLeg(c, F, S, F.nLeg, F.far, lit); if (F.look === 'coat') { const k = F.nLeg; fiPart(c, F, [[-7.6, sy + 2], [-0.6, sy - 2], [1.8, -5], [k.kx * 0.9 + 4.6, k.ky * 0.9 + 4], [k.kx * 0.8 - 8.6, k.ky * 0.9 + 7], [-8.4, -3]], F.cl.coat, 2.4); } fiWeapon(c, F); fiArm(c, F, S, F.nArm, F.far, lit);
  if (F.look === 'plume') { fiPart(c, F, [[-8.5, sy + 5], [-10.5, sy - 3], [-6, sy - 10], [1.5, sy - 11.5], [8, sy - 7], [9, sy + 1], [5, sy + 5.5], [-2, sy + 2.5]], F.cl.steelShade, 2.8); if (!F.sil) { fiPoly(c, [[-8, sy - 3], [-4.6, sy - 7.8], [1.4, sy - 9], [6, sy - 5.6], [5.6, sy - 1.4], [-2, sy - 0.8]]); c.fillStyle = F.cl.steel; c.fill(); c.fillStyle = F.cl.gold; c.beginPath(); c.arc(-0.4, sy - 4, 1.9, 0, Math.PI * 2); c.fill(); } }   // a round plate on the near shoulder
  if (F.look === 'square') {   // the spiked shoulder pad on the near shoulder
    const P = [[-12, sy + 5], [-15, sy - 6], [-19, sy - 15], [-9, sy - 11], [-3, sy - 20], [2, sy - 11.5], [13, sy - 14], [11, sy - 5], [12, sy + 4], [0, sy + 1]]; fiPoly(c, P); if (F.sil) { fiSil(c, F); } else { c.strokeStyle = F.ink; c.lineWidth = 3; c.stroke(); c.fillStyle = F.cl.steelShade; c.fill(); fiPoly(c, [[-13, sy - 6], [-3, sy - 11], [10, sy - 6], [9, sy - 1], [0, sy - 4], [-10, sy]]); c.fillStyle = F.cl.steel; c.fill(); }
  }
  c.restore();
}

// Cloth and hair ribbons: a chain of points that follows its anchor (world space). One step per update; purely for show.
export function ribbonStep(R, x, y, o) {
  if (!R.p || Math.hypot(R.p[0][0] - x, R.p[0][1] - y) > 260) R.p = Array.from({ length: o.n }, (_, i) => [x - o.dir * i * o.len, y, x - o.dir * i * o.len, y]);
  R.p.forEach((q, i) => { if (!i) { q[0] = q[2] = x; q[1] = q[3] = y; return; } const vx = (q[0] - q[2]) * 0.86, vy = (q[1] - q[3]) * 0.86; q[2] = q[0]; q[3] = q[1]; q[0] += vx - o.dir * 0.34 + (o.wind || 0) * 1.5 + Math.sin(o.t * 0.21 + i * 0.9) * 0.16; q[1] += vy + 0.26 + Math.sin(o.t * 0.17 + i * 1.3) * 0.34; });
  for (let k = 0; k < 3; k++) for (let i = 1; i < R.p.length; i++) { const a = R.p[i - 1], b = R.p[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = (l - o.len) / l; if (i > 1) { a[0] += dx * f * 0.4; a[1] += dy * f * 0.4; b[0] -= dx * f * 0.6; b[1] -= dy * f * 0.6; } else { b[0] -= dx * f; b[1] -= dy * f; } }
}
export function ribbonDraw(c, R, w, col, shadeCol, ink, sil) {
  const P = R.p; if (!P) return; const L = [], N = []; P.forEach((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = w * (0.55 + 0.6 * Math.sin((i + 0.6) / P.length * 2.6)) / 2, nx = -(b[1] - a[1]) / l * k, ny = (b[0] - a[0]) / l * k; L.push([q[0] + nx, q[1] + ny]); N.unshift([q[0] - nx, q[1] - ny]); });
  c.lineJoin = 'round'; fiPoly(c, L.concat(N)); if (sil) { c.fillStyle = sil; c.fill(); return; } c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); c.fillStyle = shadeCol; c.fill(); fiPoly(c, L.concat(P.slice().reverse())); c.fillStyle = col; c.fill();
}
// A manga burst: a jagged star around (x, y), inked, white, with a coloured heart.
export function drawBurst(c, x, y, r, seed, col, ink, a) {
  const n = 9 + seed % 4, pts = k => Array.from({ length: n * 2 }, (_, i) => { const h = Math.abs(Math.sin(seed * 12.9 + i * 78.2)), q = i % 2 ? r * 0.42 * k : r * (0.72 + 0.5 * h) * k, t = i / n * Math.PI + seed; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; });
  c.save(); c.globalAlpha *= a; c.lineJoin = 'miter'; fiPoly(c, pts(1)); c.strokeStyle = ink; c.lineWidth = 4; c.stroke(); c.fillStyle = col; c.fill(); fiPoly(c, pts(0.72)); c.fillStyle = '#fff'; c.fill(); c.restore();
}
// Volt's reflector: a hexagon of light around (x, y); k = 0..1 grows on the first frames, hit = the frame that hurts.
export function drawShine(c, x, y, t, k, hit) {
  const hex = (r, a) => { c.beginPath(); for (let i = 0; i < 6; i++) { const g = a + i * Math.PI / 3; c.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); } c.closePath(); };
  c.save(); c.lineJoin = 'miter'; const r = 47 * (0.55 + 0.45 * k); hex(r, Math.PI / 6); c.fillStyle = hit ? 'rgba(255,255,255,0.75)' : 'rgba(110, 220, 255, 0.24)'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#8fe9ff'; c.lineWidth = 3.6; c.stroke(); hex(r * (0.45 + 0.4 * ((t * 0.09) % 1)), Math.PI / 6); c.globalAlpha *= 0.85; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = CLOTH.volt; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < 3; i++) { const g = t * 0.31 + i * 2.1, a = [x + Math.cos(g) * r * 0.9, y + Math.sin(g) * r * 0.9], b = [x + Math.cos(g + 0.9) * r * 0.9, y + Math.sin(g + 0.9) * r * 0.9]; c.moveTo(a[0], a[1]); c.lineTo((a[0] + b[0]) / 2 + 5, (a[1] + b[1]) / 2 - 5); c.lineTo((a[0] + b[0]) / 2 - 4, (a[1] + b[1]) / 2 + 3); c.lineTo(b[0], b[1]); } c.stroke(); c.restore();
}
// Echo's ball of sound: a bright core and waves that run off it.
export function drawPing(c, q, col) {
  const t = q.life; c.save(); c.translate(q.x, q.y); for (let i = 0; i < 3; i++) { const k = ((130 - t) * 0.05 + i / 3) % 1; c.globalAlpha = (1 - k) * 0.7; c.strokeStyle = col; c.lineWidth = 2.6 * (1 - k) + 0.6; c.beginPath(); c.arc(0, 0, q.r * (0.9 + k * 1.9), 0, Math.PI * 2); c.stroke(); }
  c.globalAlpha = 1; c.beginPath(); c.arc(0, 0, q.r * 0.86, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = col; c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(-q.r * 0.18, -q.r * 0.2, q.r * 0.44, 0, Math.PI * 2); c.fill(); c.restore();
}
// Slick's ball of sparks: a hot core and rays that jump about.
export function drawSpark(c, q) {
  const t = q.life; c.save(); c.translate(q.x, q.y); c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = i * 0.698 + t * 0.21 * (i % 2 ? 1 : -1), l = q.r * (1.25 + 0.75 * Math.abs(Math.sin(t * 0.37 + i * 1.9))), x = Math.cos(a) * l, y = Math.sin(a) * l; c.strokeStyle = INK; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x * 0.4, y * 0.4); c.lineTo(x, y); c.stroke(); c.strokeStyle = i % 3 ? '#ffb13d' : '#fff3b0'; c.lineWidth = 2; c.stroke(); }
  c.beginPath(); c.arc(0, 0, q.r * 0.72, 0, Math.PI * 2); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke(); c.fillStyle = '#ff8a2e'; c.fill(); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(0, 0, q.r * 0.4, 0, Math.PI * 2); c.fill(); c.restore();
}
// A thrown dart: a short lightning bolt that points where it flies; thin = the one thrown in the air.
export function drawDart(c, q) {
  const f = Math.sign(q.vx) || 1, w = q.flinch === false ? 0.62 : 1, z = Math.floor(q.life / 2) % 2 ? 1 : -1, P = [[22, 0], [4, -5 * w], [6, -1.4 * w], [-18, -4.6 * w * z], [-5, 1.2 * w], [-8, 4.8 * w], [6, 2 * w]];
  c.save(); c.translate(q.x, q.y); c.scale(f, 1); c.lineJoin = 'miter'; c.globalAlpha *= 0.4; c.fillStyle = CLOTH.volt; c.fillRect(-46, -1.6 * w, 34, 3.2 * w); c.globalAlpha /= 0.4; fiPoly(c, P); c.strokeStyle = INK; c.lineWidth = 5 * w + 1; c.stroke(); c.fillStyle = CLOTH.volt; c.fill(); fiPoly(c, [[17, 0], [4, -2 * w], [-6, 0], [5, 1.4 * w]]); c.fillStyle = '#fff'; c.fill(); c.restore();
}
