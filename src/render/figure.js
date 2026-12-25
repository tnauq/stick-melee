// A fighter drawn: body, clothes, hat, weapon, trail, aura.
import { Math } from '../sim/exact.js';
import { SPECIAL_MOVES } from '../data/actions.js';
import { CHARGE_MAX, SHIELD_MAX } from '../data/const.js';
import { FIGHTERS } from '../data/fighters.js';
import { WIRE_COL } from '../data/fx.js';
import { glowOf, hotOf, TRAILS } from '../data/glow.js';
import { HUD_FACE } from '../data/hud.js';
import { ITEM_KINDS } from '../data/item-kinds.js';
import { SPORES } from '../data/moves.js';
import { STAGES } from '../data/stages.js';
import { voiceOf } from '../data/voices.js';
import { canopy } from '../sim/gadgets.js';
import { haveMove, ownMove } from '../sim/kit.js';
import { SLOT_SHAPES } from '../sim/lineup.js';
import { hasSpecial } from '../sim/rules.js';
import { SPECIALS } from '../sim/specials.js';
import { currentStage, gameMode, isCpu, items, lineup, matchFrames, matchState, platforms, players, projectiles, rules, settings, slotOf, solo, teamOf } from '../sim/world.js';
import { activeHitboxes, armJoints, atkData, ballBody, bodyCapsule, bodyPose, handWorld, hurtCapsule, legJoints, longer, moveBoxes, sized, weaponAngle, weaponGrip, weaponLen } from '../sim/body.js';
import { chainGrab, isIntangible, shieldCentre, shieldLight, shieldRadius } from '../sim/blows.js';
import { heldItem } from '../sim/things.js';
import { copyOf, gadgetApi, specialOf } from '../sim/moves.js';
import { SFX } from '../audio/sound.js';
import { drawHump } from './crew-b.js';
import { drawCrewLines, drawLineMore, PROP_ART } from './crew.js';
import { clothOf, drawFighter, drawShine, INK, ribbonDraw, ribbonStep } from './fighters.js';
import { drawCanopy, drawField, drawInk, drawLoose, drawShout } from './gadgets.js';
import { drawProp } from './glitch.js';
import { OWN_HATS } from './hats-own.js';
import { drawHat } from './hats.js';
import { hookTip } from './hook.js';
import { drawBreath, drawLick } from './mimic.js';
import { CRANE_LEAD } from './scenes.js';
import { drawChain } from './shade.js';
import { drawDizzy, smColor } from './shroom.js';
import { SIGN_LEAD } from './signs.js';
import { drawStraw, drawWire } from './solo.js';
import { drawBits, drawSwing, swingFill } from './trail.js';
import { drawUnfold } from './twins.js';
import { drawStar, fxRandom } from './effects.js';
import { scenery } from './view.js';
import { ctx } from '../ui/page.js';
import { flashMode, lowQuality, tagsOn } from '../ui/saves.js';
import { sideColor, slotName, stranger } from '../ui/flow.js';
import { photo } from '../ui/photo.js';

function capAway(p) { return projectiles.some(q => q.kind === 'cap' && q.owner === p.id); }   // (exact name) he has thrown it and it is not back yet
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.round(v * f).toString(16).padStart(2, '0');
  return '#' + c((n >> 16) & 255) + c((n >> 8) & 255) + c(n & 255);
}
export function drawHurtboxes() {
  players.forEach(p => {
    if (p.stocks <= 0) return;
    const c = hurtCapsule(p);
    ctx.save(); ctx.globalAlpha = 0.45; ctx.lineCap = 'round';
    ctx.strokeStyle = isIntangible(p) ? '#3399ff' : '#ffdd33'; ctx.lineWidth = c.r * 2;
    ctx.beginPath(); ctx.moveTo(c.x1, c.y1); ctx.lineTo(c.x2, c.y2); ctx.stroke();
    ctx.restore();
    activeHitboxes(p).forEach(h => {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#ff3333';
      ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  });
}
// M1-HIT-07: a player in hitlag after being hit shakes sideways (presentation only); harder hits shake more
function hitlagShake(p) {
  if (!(p.hitstop > 0 && p.hitstun > 0)) return 0;
  const amp = Math.min(6, 1.5 + (p.lastKB || 0) / 40);
  return (p.hitstop % 2 ? 1 : -1) * amp;
}
// M2-COS-01: alternate outfits: kit.alts[0] = {} (the player's own colour), 1-5 = { name, body, ink, cloth }; p.alt = the one worn.
function altOf(p) { return (p.s && p.s.alts && p.s.alts[p.alt || 0]) || {}; }   // (exact name)
export function bodyColor(p) { return altOf(p).body || p.color; }   // (exact name)
export let picture = false, markS = 1;   // the camera's scale this frame: markers keep a readable size on small screens
export function pictureTo(v) { return (picture = v); }
export function markSTo(v) { return (markS = v); }
export function slotShape(id, x, y, r) {   // M3-ENG-04 (exact name): the outline of slot id's shape around (x, y): circle, square, triangle, diamond
  const k = SLOT_SHAPES[id % SLOT_SHAPES.length]; ctx.beginPath();
  if (k === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2); else if (k === 'square') ctx.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
  else { const P = k === 'triangle' ? [[-1.12, -0.86], [1.12, -0.86], [0, 1.1]] : [[0, -1.25], [1.12, 0], [0, 1.25], [-1.12, 0]]; P.forEach(([a, b], i) => (i ? ctx.lineTo(x + a * r, y + b * r) : ctx.moveTo(x + a * r, y + b * r))); ctx.closePath(); }
}
function drawMarker(p) {   // M3-ENG-04: whose fighter this is: its slot's shape in the colour of its side, and P1 to P4 over the people
  const r = Math.max(6.4, 5.4 / markS), y = p.y - (p.s.ball ? 42 : 82) - (p.cone > 0 ? 34 : items.some(o => o.on === p.id) ? 40 : 0) - r + Math.sin(p.animT * 0.08) * 2; ctx.save(); ctx.lineJoin = 'round'; slotShape(p.id, p.x, y, r); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.72; ctx.stroke(); ctx.fillStyle = sideColor(p); ctx.fill();
  if ((lineup || tagsOn[p.id]) && !isCpu(p)) { ctx.font = '800 ' + (r * 2.1).toFixed(1) + 'px ' + HUD_FACE; ctx.textAlign = 'center'; ctx.lineWidth = r * 0.6; ctx.strokeText(slotName(p), p.x, y - r * 1.5); ctx.fillStyle = '#fff'; ctx.fillText(slotName(p), p.x, y - r * 1.5); }
  ctx.restore();
}
export function unseen(p) { return !!(p.sp && p.sp.gone) || inside(p) || gameMode === 'versus' && matchState === 'playing' && !picture && hasSpecial(rules, 'invisible') && !(p.hitstop > 0) && !(p.hitstun > 0) && !(p.action && p.action.type === 'respawn'); }   // M3-MODE-07 (exact name)
export function drawStick(p) {   // M2-ITM-14: another size is drawn about the feet
  if (p.s && p.s.look === 'mole' && p.sp && p.sp.gone && p.attackType === 'dspecial' && !silhouette && !picture) drawHump(ctx, p, crewLook({ owner: p.id }), INK);   // M2-FTR-MORE: he is under the floor
  if (((p.sp && p.sp.gone) || inside(p)) && !silhouette && !picture) return;   // M2-FTR-SHADE: nobody is there; M2-FTR-MIMIC: he is in there
  if (unseen(p)) { const k = matchFrames % 120; if (k >= 14) return; ctx.save(); ctx.globalAlpha = 0.3 * Math.sin(Math.PI * (k + 1) / 15); const keep = silhouette; silhouette = '#ffffff'; drawSized(p); silhouette = keep; ctx.restore(); return; }   // a faint outline every two seconds
  const alone = (picture || matchState === 'menu') && p.lead === undefined && p.s && p.s.partner; if (alone) { if (picture) { ctx.save(); ctx.translate(15 * p.facing, 0); } drawSized(Object.assign({}, p, { lead: p.id, hat: null, x: p.x - (picture ? 30 : 36) * p.facing })); }   // M2-ENG-04: in the menus and on pictures nobody plays the second body: it stands beside the first
  if (p.trip > 0 && !silhouette && !picture) for (const d of [-1, 1]) { ctx.save(); ctx.globalAlpha *= 0.34; ctx.translate(d * (7 + 3 * Math.sin(p.animT * 0.07)), Math.sin(p.animT * 0.05 + d) * 3); silhouette = smColor('#d04fe8', p.animT * 0.03 + d * 2, 62); drawSized(p); silhouette = null; ctx.restore(); }   // M2-FTR-SHROOM: he sees himself three times
  const out = stranger(p) && !silhouette && !picture; if (out) silhouette = '#070816'; drawSized(p); if (alone && picture) ctx.restore(); if (!silhouette && !picture && p.s && (p.s.snap || p.s.look === 'shroom' || p.s.props)) drawProps(p); if (p.trip > 0 && !silhouette && !picture) drawDizzy(ctx, p.x, p.y - 104, p.animT, p.trip / SPORES.trip); const out1 = !silhouette && !picture ? lineOut(p) : null; if (p.s && p.s.look === 'chest' && !silhouette && !picture && p.attackType === 'nspecial' && !p.variant && !copyOf(p)) { const m = atkData(p), f = p.attackFrame - m.startup; if (f > 0 && f <= m.active + 2) drawBreath(ctx, p.x + p.facing * 20, p.y + 6, p.facing, m.reach, p.animT); }
  if (!silhouette && !picture && p.s && p.s.partner && p.lead === undefined && p.attackType === 'uspecial' && p.sp && p.sp.n !== undefined) { const m = atkData(p), o = players[p.sp.n]; if (o && p.attackFrame > m.startup + 1 && o.variant === 'up') drawUnfold(ctx, p.x, p.y - 42, o.x, o.y + 18, p.color); }
  if (out1 && p.s.look === 'chest') { const a = p.attackType, h = a === 'sspecial' ? handWorld(p) : null; drawLick(ctx, h ? 'key' : a === 'usmash' ? 'spring' : 'tongue', h ? h.x : p.x + p.facing * (a === 'usmash' ? -2 : 14), h ? h.y : p.y + (a === 'usmash' ? -6 : 10), out1.x, out1.y); } else if (out1 && drawLineMore(ctx, p.s.look, handWorld(p), out1, crewLook({ owner: p.id }), INK)) { /* src/render/crew.js */ } else if (out1) { const h = handWorld(p); drawChain(ctx, h.x, h.y, out1.x, out1.y, p.s.look === 'dive' ? hookTip : null); } if (out) silhouette = null;   // M3-UNL-01: only an outline until the match begins
}
function lineOut(p) {   // M2-FTR-HOOK (exact name): the end of the chain he has out, or null
  const d = p.action ? chainGrab(p) : 0; if (d > 34) return { x: p.x + p.facing * d, y: p.y - 20 }; const b = p.sp && p.sp.x !== undefined && p.attackType ? moveBoxes(p)[0] : null; return b && b.joint === 'tip' ? p.sp : null;
}
function gadgetPart(p) { const m = p.attackFrame > 0 ? ownMove(p) : null; return m && m.use ? p.attackFrame / (m.startup + m.active + m.recovery) : 0; }   // (exact name) how far the move with a tool is
export function drawGadgets() {   // (exact name) what the thirteen items do to the picture besides their models: before the fighters
  projectiles.forEach(q => { if (q.crew) drawCrewLines(ctx, q, crewLook(q), INK); }); platforms.forEach(q => { if (q.ink) drawInk(ctx, q, matchFrames, INK); }); items.forEach(it => { if (it.holder < 0 && (it.live || it.x0 !== undefined)) drawLoose(ctx, it, matchFrames, INK, HUD_FACE); });
  players.forEach(p => { if (p.stocks <= 0) return; const k = (p.s && p.s.scale) || 1; if (canopy(p, gadgetApi)) drawCanopy(ctx, p.x + p.facing * 8, p.y - 58 * k, INK); const m = p.attackFrame > 0 ? ownMove(p) : null; if (!m || !m.use) return; const f = p.attackFrame, end = m.startup + m.active;
    if (m.use === 'pull' && f > m.startup && f <= end + 6) drawField(ctx, p.x, p.y - 14, p.facing, ITEM_KINDS.magnet.pull.reach, f / 40, f > end - 16, INK); if (m.use === 'shout' && f > m.startup) drawShout(ctx, p.x + p.facing * 24, p.y - 18, p.facing, ITEM_KINDS.mega.shout.reach, (f - m.startup) / 24); });
}
function drawProps(p) {   // M2-FTR-GLITCH (exact name): what a move of his holds up, at its first live circle and two updates longer than it hits; `prop` = a kind of src/render/glitch.js or { kind, at: [dx, dy, r], all (one per circle), back }
  const FL = flairOf(p), m = p.attackFrame > 0 && p.attackType ? atkData(p) : null, held = p.stored ? p.stored.n : 0, K = m && m.prop ? (typeof m.prop === 'string' ? { kind: m.prop } : m.prop) : null, f0 = p.attackFrame - (m ? m.startup : 0);
  if (held && !p.action && !p.s.props) drawProp(ctx, 'cells', p.x, p.y - 104, 7, { f: 1, t: p.animT, held });
  if (p.attackType === 'uspecial' && p.sp && p.sp.y && !p.s.props) drawProp(ctx, 'arrow', p.sp.x, p.sp.y, 17, { f: 1 });
  if (!K || f0 < 1 || f0 > m.active + 2) { FL.prop = null; return; }
  const now = K.at ? [{ x: p.x + K.at[0] * p.facing, y: p.y + K.at[1], r: K.at[2] }] : activeHitboxes(p); if (now.length) FL.prop = (K.all ? now : now.slice(0, 1)).map(h => [h.x - p.x, h.y - p.y, h.r]);
  (FL.prop || []).forEach(([dx, dy, r]) => { const o = { f: K.back ? -p.facing : p.facing, t: f0, n: p.variant, held, side: Math.sign(dx) * p.facing || 1 }, f = PROP_ART[K.kind]; if (f) f(ctx, p.x + dx, p.y + dy, r, o); else drawProp(ctx, K.kind, p.x + dx, p.y + dy, r, o); });
}
function stringPoints(p) {   // M2-FTR-MORE (exact name): where the strings of a puppet are tied: near hand, far hand, near knee, far knee, top of the head
  const bp = bodyPose(p), th = bp.tilt * Math.PI / 180, arm = p.arm || { fS: 15, fE: 30 }, leg = p.leg || { nH: 15, nK: 5, fH: -15, fK: 5, drop: 0 }, at = (x, y) => sized(p, { x: p.x + x * p.facing * Math.cos(th) - y * Math.sin(th), y: p.y + leg.drop + x * p.facing * Math.sin(th) + y * Math.cos(th) }), f = longer(p, armJoints(arm.fS, arm.fE), 'hand', true), a = legJoints(leg.nH, leg.nK), b = legJoints(leg.fH, leg.fK); return [handWorld(p), at(f.hx, bp.headY + 28 + f.hy), at(a.kx, a.ky), at(b.kx, b.ky), at(0, bp.headY - p.s.head * 1.4)];
}
export function crewLook(q) { const p = players[q.owner], c = p ? bodyColor(p) : '#ffffff', L = palette(c); return { p, col: c, far: L.far, dark: L.dark, cl: p ? clothOf(altOf(p).cloth) : clothOf(''), t: scenery.t ? Math.floor(scenery.t * 60) : matchFrames, mf: matchFrames, hand: p && p.hand ? p.hand : p, pts: p && q.kind === 'bar' ? stringPoints(p) : null, glow: p ? glowOf(p.fighter) : '#fff', calm: flashMode() !== 'normal' }; }   // (exact name) M2-FTR-MORE: whose it is, in his colours
function drawSized(p) {
  const k = p.s && p.s.scale; if (!k || k === 1) { drawBody(p); return; }
  ctx.save(); ctx.translate(p.x, p.y + 40); ctx.scale(k, k); ctx.translate(-p.x, -p.y - 40); drawBody(p); ctx.restore();
}
function drawBody(p) {

  const t = p.animT;
  const hurt = p.hitstun > 0;
  const bp = bodyPose(p);
  const BB = p.s && p.s.ball ? ballBody(p) : null, bodyTilt = bp.tilt, headY = BB ? p.s.ball.y : bp.headY;
  const leg = p.leg || { nH: 15, nK: 5, fH: -15, fK: 5, drop: 0 };

  const arm = p.arm || { nS: 15, nE: 30, fS: -10, fE: 30 };
  const shoulderY = headY + 28;

  if (p.action && p.action.type === 'respawn') { ctx.save(); ctx.globalAlpha = 0.8; ctx.fillStyle = p.color; ctx.fillRect(p.x - 30, p.y + 40, 60, 6); ctx.restore(); }   // M1-HIT-08: the respawn platform under the feet
  const FL = flairOf(p), white = p.flash > 0 && flashMode() !== 'off', col = white ? '#ffffff' : flairOf(p).star ? ['#ff4f8b', '#ffd23f', '#5dff9a', '#2de2ff'][Math.floor(t / 5) % 4] : bodyColor(p);   // M3-A11Y-02b: no white body with flashes off
  const shakeX = (p.pending && p.pending.charging ? (fxRandom() - 0.5) * 2.5 * Math.min(1, p.pending.c / CHARGE_MAX) : 0) + (p.struggleT > 0 ? (fxRandom() - 0.5) * 4 : 0) + hitlagShake(p);
  if (FL.star && !(p.invincible > 0)) FL.star = false; const star = FL.star && !white;
  const LW = p.s ? p.s.line : 3.2, HR = p.s ? p.s.head : 15, look = p.s ? p.s.look : 'round';
  const pal = palette(star ? ['#ff4f8b', '#ffd23f', '#5dff9a', '#2de2ff'][Math.floor(t / 5) % 4] : bodyColor(p)), alt = altOf(p), cl = clothOf(alt.cloth), nA = longer(p, armJoints(arm.nS, arm.nE), 'hand'), fA = longer(p, armJoints(arm.fS, arm.fE), 'hand', true), nL = longer(p, legJoints(leg.nH, leg.nK), 'foot'), fL = longer(p, legJoints(leg.fH, leg.fK), 'foot', true);
  const F = { look, ball: BB ? { arm: p.s.ball.arm, leg: p.s.ball.leg, r: BB.r, sq: BB.sq } : null, head: HR, headY, shoulderY, nArm: nA, fArm: fA, nLeg: nL, fLeg: fL, col, far: white ? '#e6ecff' : pal.far, dark: white ? '#aab4d8' : pal.dark, hairLit: white ? '#ffffff' : pal.hair, gad: gadgetPart(p), gn: (heldItem(p) || {}).n || 0, weapon: p.s && p.s.weapon ? { a: weaponAngle(p), len: weaponLen(p), grip: weaponGrip(p), style: p.s.weapon.style, two: !!p.s.weapon.two && !(p.action && !/^(taunt|landing|ledgeattack|getupattack)$/.test(p.action.type)) } : null, cl, ink: white ? '#ffffff' : alt.ink || INK, rimX: -1.1 * p.facing * (scenery.rimX || 1), rimY: -1, mood: moodOf(p), t, blow: scenery.wind * p.facing, sil: silhouette, out: !!lineOut(p), stored: p.stored ? Math.min(1, p.stored.n / ((haveMove(p, 'nspecial') || {}).turns || (haveMove(p, 'nspecial') || {}).most || 3)) : 0, lid: p.lid, bare: look === 'shroom' && !picture && matchState !== 'menu' && capAway(p), full: look === 'chest' && !!p.grabInfo && p.attackFrame > 0, copy: copyLook(p), second: p.lead !== undefined, own: p.own || null, sp: p.sp || null, at: p.attackFrame, open: !!(p.attackFrame > 0 && p.s.props && ((ownMove(p) || {}).open || [99])[0] <= p.attackFrame && ((ownMove(p) || {}).open || [99, 0])[1] >= p.attackFrame), flat: !!(p.overs && p.overs.some(q => q.use === 'hose:flat')), under: p.attackType === 'dspecial' && !!(p.sp && p.sp.gone), move: p.attackFrame > 0 ? p.attackType : null, variant: p.variant || null, air: !p.onGround && matchState !== 'menu', vx: (p.vx || 0) * p.facing, vy: p.vy || 0, act: p.action ? p.action.type : null, face: p.facing };
  const wire = !!slotOf(p).wire && matchState !== 'menu', figure = look === 'straw' ? drawStraw : wire && !silhouette ? (c, f) => drawWire(c, f, white ? '#ffffff' : WIRE_COL) : drawFighter;
  if (!silhouette && !lowQuality() && !wire) FL.ghosts.forEach((g, k) => { const n = FL.ghosts.length; if (k % 2) return; ctx.save(); ctx.globalAlpha = 0.07 + 0.26 * k / n; const gc = Math.cos(g.tilt * Math.PI / 180), gs = Math.sin(g.tilt * Math.PI / 180); ctx.transform(gc * g.facing, gs * g.facing, -gs, gc, g.x, g.y + g.drop); (look === 'straw' ? drawStraw : drawFighter)(ctx, Object.assign({}, F, { headY: BB ? headY : g.headY, shoulderY: g.headY + 28, nArm: g.nA, fArm: g.fA, nLeg: g.nL, fLeg: g.fL, weapon: null, sil: p.color })); ctx.restore(); });
  ctx.save();
  if (isIntangible(p) || (p.invincible > 0 && !star)) ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 0.9);
  if (wire) ; else if (look === 'scarf') { ribbonDraw(ctx, FL.a, 9, cl.scarf, cl.scarfShade, F.ink, silhouette); ribbonDraw(ctx, FL.b, 7.5, cl.scarf, cl.scarfShade, F.ink, silhouette); }
  else if (look === 'cape') { ribbonDraw(ctx, FL.a, 26, cl.cape, cl.capeShade, F.ink, silhouette); }
  else if (look === 'plume') { ribbonDraw(ctx, FL.a, 15, cl.plume, cl.plumeShade, F.ink, silhouette); }
  else if (look === 'horns') { ribbonDraw(ctx, FL.a, 17, cl.hide, cl.hideShade, F.ink, silhouette); }
  else if (look === 'coat') { ribbonDraw(ctx, FL.a, 19, cl.coat, cl.coatShade, F.ink, silhouette); }
  else if (look === 'skate') { ribbonDraw(ctx, FL.a, 13, cl.cap, cl.capShade, F.ink, silhouette); }
  else if (look === 'ball') { ribbonDraw(ctx, FL.a, 4.6, cl.band, cl.bandShade, F.ink, silhouette); }
  else if (look === 'round') { ribbonDraw(ctx, FL.a, 5.6, cl.band, cl.bandShade, F.ink, silhouette); ribbonDraw(ctx, FL.b, 5, cl.band, cl.bandShade, F.ink, silhouette); }
  if (BB) ctx.translate(p.x + shakeX, BB.y - p.s.ball.y); else ctx.translate(p.x + shakeX, p.y + leg.drop);
  if (p.flash > 0 && flashMode() === 'off') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -20, 36, 0, Math.PI * 2); ctx.stroke(); }   // the flash as a ring around the body
  // Rolls spin around the torso (pivot), everything else around the hips.
  const pivot = BB ? p.s.ball.y : bp.pivot; if (pivot) ctx.translate(0, pivot);
  ctx.rotate(bodyTilt * Math.PI / 180);
  if (pivot) ctx.translate(0, -pivot);
  ctx.scale(p.facing, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round'; const hat = wire ? null : p.cone > 0 ? 'cone' : p.hat && (look !== 'straw' || OWN_HATS[p.hat]) ? p.hat : null;
  if ((alt.body || (lineup && lineup.teams && !solo && matchState !== 'menu')) && !silhouette) { const G = Object.assign({}, F, { sil: matchState === 'menu' ? p.color : sideColor(p), grow: 3.4 }); drawFighter(ctx, G); if (hat) drawHat(ctx, hat, G); }   // M2-COS-01: an alternate outfit keeps the player's colour as an outline; M3-ENG-04: in teams everybody wears the team's
  if (settings.contrast && !silhouette && !picture && !wire && matchState !== 'menu') for (const [sil, grow] of [[INK, 11], ['#ffffff', 6.5]]) { const G = Object.assign({}, F, { sil, grow }); drawFighter(ctx, G); if (hat) drawHat(ctx, hat, G); }   // M3-A11Y-01c: strong outlines
  figure(ctx, F); if (hat) drawHat(ctx, hat, F);   // M2-COS-02
  ctx.lineWidth = LW;
  if (p.zap && p.hitstop > 0 && p.hitstun > 0 && Math.floor(p.hitstop / 2) % 2 === 0) {   // M1-ART-02b: electric skeleton flicker (Melee)
    ctx.strokeStyle = '#fffde0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, headY + 15); ctx.lineTo(0, 0); for (let r = 0; r < 3; r++) { ctx.moveTo(-6, headY + 20 + r * 6); ctx.lineTo(6, headY + 20 + r * 6); } ctx.stroke();
    ctx.beginPath(); ctx.arc(0, headY, HR * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = LW;
  }
  ctx.restore();

  if (star && !silhouette) { ctx.save(); ctx.lineJoin = 'round'; for (let i = 0; i < 6; i++) { const g = t * 0.09 + i * Math.PI / 3, x = p.x + Math.cos(g) * 40, y = p.y - 14 + Math.sin(g) * 50, r = 6 + 2 * Math.sin(t * 0.3 + i); ctx.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? r * 0.36 : r, u = k * Math.PI / 4 + t * 0.05; ctx.lineTo(x + Math.cos(u) * q, y + Math.sin(u) * q); } ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#fffde0'; ctx.fill(); } ctx.restore(); }   // M2-ITM-13: a ring of stars, so invincibility does not depend on seeing colours
  if (!silhouette && !picture && p.lead === undefined && ((tagsOn[p.id] && matchState !== 'menu' && p.stocks > 0) || (solo ? (p.id === 0 && players.length > 2) || (teamOf(p) === 0 && p.id > 0) : lineup ? p.stocks > 0 && matchState !== 'menu' : alt.body && !p.action)) && !(photo.on && !photo.hud)) drawMarker(p);
  // Shield bubble (world space, not rotated): shrinks and reddens as shield HP drops
  if (p.shielding || p.shieldStun > 0) {
    const hpF = Math.max(0, p.shieldHP / SHIELD_MAX);
    const size = shieldRadius(p) + Math.sin(t * 0.2) * 1.5;   // M1-DEF-01a
    const sc = shieldCentre(p);   // M1-DEF-02b: draw the bubble where the sim puts it
    const r = Math.round(255 * (1 - hpF)), gC = Math.round(200 + 55 * hpF);
    ctx.save();
    const la = 1 - 0.5 * shieldLight(p);   // M1-ART-03: a light shield is paler
    ctx.fillStyle = `rgba(${r}, ${gC}, 255, ${0.22 * la})`;
    ctx.strokeStyle = p.shieldStun > 0 ? 'rgba(255, 120, 120, 0.9)' : `rgba(${r}, ${gC}, 255, ${0.75 * la})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.lineWidth = 1.2; ctx.globalAlpha = 0.34 * la; ctx.beginPath();   // hexagon plates that slide over the bubble; they crack as it weakens
    for (let q = -5; q <= 5; q++) for (let w = -5; w <= 5; w++) { const hx = sc.x + (q + (w & 1) / 2) * 17 + (t * 0.25) % 17, hy = sc.y + w * 14.7, d = Math.hypot(hx - sc.x, hy - sc.y) / size; if (d > 1.15 || (hpF < 0.6 && Math.abs(Math.sin(q * 7 + w * 13)) > hpF + 0.35)) continue; for (let e = 0; e <= 6; e++) { const g = (e + 0.5) * Math.PI / 3, X = hx + Math.cos(g) * 8.6, Y = hy + Math.sin(g) * 8.6; e ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } }
    ctx.stroke(); ctx.globalAlpha = 0.8 * la; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(sc.x, sc.y, size * 0.78, 3.6, 4.5); ctx.stroke(); ctx.restore();
    if (p.powershieldT > 0) {
      const f = p.powershieldT / 12;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.5 * f) + ')';
      ctx.beginPath(); ctx.arc(sc.x, sc.y, size, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e8fbff';
      ctx.globalAlpha = f;
      ctx.lineWidth = 2;
      const ringR = size + (12 - p.powershieldT) * 3;
      ctx.beginPath(); ctx.arc(sc.x, sc.y, ringR, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
    // M1-ART-02a: status effect visuals (shapes, not colour only)
    const st = p.action ? p.action.type : null;
    if (st === 'asleep' || (p.attackFrame > 6 && atkData(p).mood === 'blink')) { ctx.save(); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; for (let i = 0; i < 3; i++) { const k = (t * 0.02 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.fillText('Z', p.x + 14 + k * 16, p.y - 70 + leg.drop - k * 30); } ctx.restore(); }
    if (st === 'frozen') { ctx.save(); ctx.fillStyle = 'rgba(191, 239, 255, 0.35)'; ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.rect(p.x - 24, p.y - 80 + leg.drop, 48, 120); ctx.fill(); ctx.stroke(); ctx.restore(); }
    if (st === 'stunned') { ctx.save(); ctx.fillStyle = '#fff7a0'; for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * Math.PI / 2; ctx.fillRect(p.x + Math.cos(a) * 16 - 1.5, p.y - 72 + leg.drop + Math.sin(a) * 5 - 1.5, 3, 3); } ctx.restore(); }
    if (st === 'buried') { ctx.save(); ctx.fillStyle = '#6b4a2b'; ctx.fillRect(p.x - 28, p.y + 34, 56, 8); ctx.restore(); }
  if (p.attackType === 'dspecial' && p.attackFrame > 0 && specialOf(p) === SPECIALS.shine) { const m = atkData(p); if (p.attackFrame <= m.startup + m.active + 1) drawShine(ctx, p.x, p.y - 8, t, Math.min(1, p.attackFrame / 3), p.attackFrame <= 2); }   // M2-FTR-VOLT
  // Dizzy stars after a shield break
  if (p.action && p.action.type === 'shieldbreak') {
    for (let i = 0; i < 3; i++) {
      const a = t * 0.12 + i * Math.PI * 2 / 3;
      drawStar(p.x + Math.cos(a) * 20, p.y - 72 + leg.drop + Math.sin(a) * 6, 5, t * 0.2, '#ffe36e', 0.9);
    }
  }

}
function copyLook(p) { const k = copyOf(p), a = k && FIGHTERS[k]; return a ? { look: a.look, head: a.ball ? 13 : Math.min(17, a.head), cl: clothOf(null) } : null; }   // (exact name) whose head looks out of him
function inside(v) { const by = v.action && v.action.type === 'grabbed' ? players[v.action.by] : null; return !!by && !!(ownMove(by) || {}).inside && !!by.grabInfo; }   // M2-FTR-MIMIC (exact name): in somebody's mouth: not to be seen
// ---- the fighters' show-only state: cloth, afterimages, smoke (kept outside the players, so no snapshot or test of the sim ever sees it)
const flairs = new WeakMap();
export let puffs = [], silhouette = null;
export function puffsTo(v) { return (puffs = v); }
export function silhouetteTo(v) { return (silhouette = v); }
const palCache = {};
export function flairOf(p) { let F = flairs.get(p); if (!F) flairs.set(p, F = { a: {}, b: {}, ghosts: [], ground: true }); return F; }
export function tint(c, k) { return k ? '#' + [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('') : c; }   // c mixed with white
function palette(c) { return palCache[c] || (palCache[c] = { far: shade(c, 0.74), dark: shade(c, 0.36), hair: shade(c, 0.62) }); }
function moodOf(p) {
  const a = p.action && p.action.type; if (p.tumble || a === 'shieldbreak') return 'out'; if (p.hitstun > 0 || p.shieldStun > 0 || /grabbed|stunned|frozen|buried|knockdown/.test(a || '')) return 'hurt';
  if (p.pending && p.pending.charging) return 'charge'; if (p.attackFrame > 3 && p.attackType && atkData(p).mood) return atkData(p).mood; if (p.attackFrame > 0 || /throw|pummel|grab|ledgeattack|getupattack/.test(a || '')) return 'fierce'; if (a === 'asleep') return 'blink';
  return (p.animT + p.id * 71) % 210 < 7 ? 'blink' : Math.abs(p.vx) > 5 || p.hp >= 100 ? 'set' : 'calm';
}
export function puff(x, y, r, vx, vy, dur, tone) { if (puffs.length < 90) puffs.push({ x, y, r, vx, vy, t: 0, dur, tone }); }
export function stepFlair(list) {
  if (matchState === 'playing' && settings.hazards === true) { const B = STAGES.craneyard.ball, W = (STAGES[currentStage] || {}).wind; if ((currentStage === 'craneyard' && matchFrames % B.every === B.every - B.dur - CRANE_LEAD) || (W && matchFrames % W.every === W.every - W.dur - 170) || (currentStage === 'lavatemple' && matchFrames % STAGES.lavatemple.lava.every === STAGES.lavatemple.lava.start - 20) || (currentStage === 'isles' && matchFrames % (STAGES.isles.isles.stay + STAGES.isles.isles.move) === STAGES.isles.isles.stay - SIGN_LEAD)) SFX.horn(); }   // the hazard announces itself
  puffs = puffs.filter(q => { q.x += q.vx; q.y += q.vy; q.vx *= 0.92; q.vy = q.vy * 0.92 - 0.03; return ++q.t < q.dur; });
  list.forEach(p => {
    if (p.stocks > 0 && p.attackFrame > 0 && p.attackType && matchState === 'playing') { const m = atkData(p), S = flairOf(p); if (p.attackFrame === m.startup + 2 && !(p.hitstop > 0) && S.swung !== p.attackType + matchFrames && !m.special) { S.swung = p.attackType + matchFrames; SFX.swing(p.fighter, m.dmg >= 13, voiceOf(p.fighter).hit); } }   // M3-AUD-01
    if (p.stocks <= 0 || !p.arm || !p.leg) return; const F = flairOf(p), h = p.s.scale ? bodyCapsule(Object.assign({}, p, { s: Object.assign({}, p.s, { scale: 0 }) })) : hurtCapsule(p), th = bodyPose(p).tilt * Math.PI / 180, look = p.s.look, f = p.facing, v = Math.hypot(p.vx, p.vy), k = Math.hypot(p.kbVx || 0, p.kbVy || 0), air = !p.onGround;
    if (look !== 'square' && look !== 'bolt') { const back = look === 'scarf' ? [-3, 15] : look === 'cape' ? [-5, 21] : look === 'plume' ? [-13, -19] : look === 'horns' ? [-8, 44] : look === 'coat' ? [-6, 40] : look === 'skate' ? [-7, 52] : look === 'ball' ? [-2, -21] : [-13, -7], x = h.x2 + (back[0] * Math.cos(th) * f - back[1] * Math.sin(th)), y = h.y2 + back[0] * f * Math.sin(th) + back[1] * Math.cos(th), o = { n: look === 'scarf' ? 9 : 7, len: look === 'scarf' ? 7.5 : look === 'cape' ? 8.4 : 6, dir: f, wind: scenery.wind, t: p.animT }; ribbonStep(F.a, x, y, o); ribbonStep(F.b, x, y + 2, Object.assign({}, o, { n: o.n - 2, t: o.t + 31 })); }
    const fast = !p.hitstop && (k > 11 || (look === 'scarf' ? v > 8.5 : v > 12.5) || (p.attackFrame > 0 && (p.attackType === 'sspecial' || p.attackType === 'uspecial')));
    if (fast) { const b = bodyPose(p); F.ghosts.push({ x: p.x, y: p.y, drop: p.leg.drop, tilt: b.tilt, headY: b.headY, facing: f, nA: armJoints(p.arm.nS, p.arm.nE), fA: armJoints(p.arm.fS, p.arm.fE), nL: legJoints(p.leg.nH, p.leg.nK), fL: legJoints(p.leg.fH, p.leg.fK) }); if (F.ghosts.length > 7) F.ghosts.shift(); } else F.ghosts.shift();
    if (lowQuality()) return; const rnd = fxRandom;
    if (k > 10 && p.hitstun > 0 && !p.hitstop) puff(p.x + (rnd() - 0.5) * 16, p.y - 18 + (rnd() - 0.5) * 20, 5 + rnd() * 6 + k * 0.22, (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8, 20 + rnd() * 12, p.hp > 90 ? 1 : 0);
    if (!air && !F.ground) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) puff(p.x + s * 8, p.y + 37, 4 + rnd() * 3, s * (1.6 + i + rnd()), -0.4 - rnd() * 0.5, 13 + rnd() * 6, 0);
    if (air && F.ground && p.vy < -8) for (let i = 0; i < 3; i++) puff(p.x + (i - 1) * 9, p.y + 38, 4 + rnd() * 3, (i - 1) * 1.1, -0.3, 13, 0);
    if (!air && (p.dashT > 0 || p.running) && p.animT % 6 === 0 && Math.abs(p.vx) > 5) puff(p.x - f * 12, p.y + 37, 3 + rnd() * 3, -f * 1.2, -0.5, 14, 0);
    if (p.hp >= 100 && p.animT % 11 === 0) puff(h.x2 + (rnd() - 0.5) * 18, h.y2 - 12, 3 + rnd() * 3, 0, -1.3, 24, 2);
    F.ground = !air;
  });
}
export function drawPuffs() {
  ctx.save(); const tone = [['#f4f0e6', '#c9c2b8'], ['#4a4458', '#2a2638'], ['#ffe9d6', '#ffc9a8']]; ctx.lineWidth = 2.6; ctx.strokeStyle = INK;
  for (const pass of [0, 1, 2]) for (const q of puffs) { const k = q.t / q.dur, r = q.r * (0.6 + 0.9 * Math.sqrt(k)) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1); if (r < 0.6) continue; ctx.globalAlpha = q.tone === 2 ? 0.55 : 1; ctx.beginPath(); ctx.arc(q.x - (pass === 2 ? r * 0.18 : 0), q.y - (pass === 2 ? r * 0.2 : 0), pass === 2 ? r * 0.72 : r, 0, Math.PI * 2); if (pass === 0) { if (q.tone !== 2) ctx.stroke(); } else { ctx.fillStyle = tone[q.tone][pass === 1 ? 1 : 0]; ctx.fill(); } }
  ctx.restore();
}
export function drawAura(p) {   // a charging fighter burns: jagged flames that climb with the charge
  const ch = p.pending && p.pending.charging; if (!ch) return; const k = Math.min(1, p.pending.c / CHARGE_MAX), B = p.pending.kind === 'B', n = 22, R = 30 + 20 * k, t = p.animT;
  ctx.save(); ctx.lineJoin = 'miter'; for (const [s, c, a] of [[1.12, INK, 0.8], [1, B ? glowOf(p.fighter) : '#ff8a1e', 0.85], [0.74, B ? hotOf(glowOf(p.fighter)) : '#ffe36e', 0.9]]) { ctx.globalAlpha = a * (0.4 + 0.6 * k); ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < n; i++) { const g = i / n * Math.PI * 2, up = Math.max(0, -Math.sin(g)), z = i % 2 ? 0.74 : 1 + (0.18 + 0.75 * up * k) * Math.abs(Math.sin(t * 0.37 + i * 2.4)); ctx.lineTo(p.x + Math.cos(g) * R * 0.82 * z * s, p.y - 14 + Math.sin(g) * R * 1.25 * z * s); } ctx.closePath(); ctx.fill(); } ctx.restore();
}
export function drawTrail(p) {   // the swing as one brush stroke: inked, tapered at the tail, with a white-hot edge
  if (p.trail.some(q => q.s)) { const T = p.trail, cut = (L, w, a) => { if (L.length < 2) return; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = a; ctx.strokeStyle = '#dfe8ff'; ctx.lineWidth = w; ctx.beginPath(); L.forEach((q, k) => k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)); ctx.stroke(); ctx.restore(); }; cut(T.filter((q, k) => q.s || (T[k - 1] && T[k - 1].s) || (T[k + 1] && T[k + 1].s)), 2.4, 0.5); }   // M2-ART-FTR-03: the swing outside its active frames is a thin pale line
  const T = p.trail.filter(q => !q.s); if (T.length < 2) return;
  const B = p.trailKind === 'B', own = !B && p.trailSet ? TRAILS[p.trailSet] : null, W = B ? 21 : p.trailHeavy ? 19 : 12;   // M2-ART-FTR-02: a special in the fighter's own colour; M2-COS-02: his own trail
  drawSwing(ctx, T, W, B ? glowOf(p.fighter) : own ? swingFill(ctx, T, own.body) : p.trailHeavy ? '#ffd84a' : p.color, B ? hotOf(glowOf(p.fighter)) : own ? own.hot : '#ffffff'); if (own) drawBits(ctx, T, own, p.animT);
}
// Hand glow: an orb in the fighter's own colour on B moves; growing orb while charging; twinkle star at full charge.
export function drawHandFx(p) {
  if (!p.hand || p.lid < -0.3) return;
  const h = p.s && p.s.look === 'chest' ? { x: p.x + p.facing * 20, y: p.y + 4 } : p.hand, t = p.animT;
  const orb = (r, color, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  if (p.attackFrame > 0 && SPECIAL_MOVES.has(p.attackType)) {
    const atk = atkData(p);
    if (p.attackFrame <= atk.startup + atk.active) { orb(11 + Math.sin(t * 0.8) * 2, glowOf(p.fighter), 0.3); orb(5, hotOf(glowOf(p.fighter)), 0.9); }
  }
  if (p.pending && p.pending.charging) {
    const fr = Math.min(1, p.pending.c / CHARGE_MAX);
    const col = p.pending.kind === 'B' ? glowOf(p.fighter) : '#ffffff';
    orb(4 + 9 * fr + Math.sin(t * 0.9) * 1.5, col, 0.25 + 0.2 * fr); orb(2 + 3 * fr, '#fff', 0.9);
  }
  if (p.twinkle > 0) {
    const a = Math.min(1, p.twinkle / 12);
    drawStar(h.x, h.y, 9 + (30 - p.twinkle) * 0.25, t * 0.25, '#fff', a);
    drawStar(h.x + 10, h.y - 12, 5, -t * 0.3, '#ffe36e', a * 0.8);
  }
}
