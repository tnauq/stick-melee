// One picture of the match, from the back to the front.
import { Math } from '../sim/exact.js';
import { HUD_FACE } from '../data/hud.js';
import { STAGES } from '../data/stages.js';
import { leaksAt } from '../sim/stage.js';
import { countdown, currentStage, formsOn, frame, gameMode, goFlash, livesOn, mains, matchFrames, matchState, platforms, players, projectiles, settings, solo, suddenDeathMsgT } from '../sim/world.js';
import { lavaClock, lavaOn, lavaTop, leakEvery, pillarBox, wreckingBall } from '../sim/ground.js';
import { HOMERUN } from '../modes/solo.js';
import { dreams } from '../modes/wood.js';
import { drawActs, drawGround, drawOwnMarks, drawTide } from './acts.js';
import { drawEntrance, drawEntranceHud, drawLeaks, drawSlug, drawSpike } from './boss.js';
import { poleRing } from './crew-c.js';
import { drawCrew, drawShotMore } from './crew.js';
import { clothOf, drawDart, drawPing, drawSpark, INK } from './fighters.js';
import { drawPearl, drawPearls } from './gadgets.js';
import { drawProp } from './glitch.js';
import { drawAnchor, drawHookShot } from './hook.js';
import { drawCoins } from './mimic.js';
import { itemIcon } from './props.js';
import { drawNeedle } from './shade.js';
import { drawShoot } from './shoot.js';
import { drawFlyingCap, drawMindRing, drawSpores } from './shroom.js';
import { SIGN_LEAD, signsAt } from './signs.js';
import { drawSoloWorld } from './solo.js';
import { drawCamp, drawWaiting } from './camp.js';
import { drawPlane } from './twins.js';
import { bodyColor, crewLook, drawAura, drawGadgets, drawHandFx, drawHurtboxes, drawPuffs, drawStick, drawTrail, markSTo, silhouetteTo, unseen } from './figure.js';
import { drawBlood, drawEffects, drawShots, drawSky, fxRandom, impactT, keepSnap, particles, screenFlash, shake, shownProps, snapDue } from './effects.js';
import { drawDolls, drawGhosts, drawOffscreen, drawScenery, drawSign, drawTargetHints, scenery, viewCamera } from './view.js';
import { drawClock, drawSoloHud, hudPanelAt, hudPlace, hudSpots } from './hud.js';
import { drawNetNumbers } from '../net/play.js';
import { canvas, cssH, cssW, ctx, dpr, isTouch, msgEl, padConnected } from '../ui/page.js';
import { cinema, debugHitboxes, entrance, net, screen } from '../ui/now.js';
import { flashMode, lowQuality, saveData } from '../ui/saves.js';
import { drawStart } from '../ui/opening.js';
import { pauseAsk, soloView } from '../ui/flow.js';
import { drawCopycat, drawPracticePanel } from '../ui/drill.js';
import { drawWinners, overT } from '../ui/ending.js';
import { drawCinemaInputs } from '../ui/cinema.js';
import { photo } from '../ui/photo.js';
import { drawBuild } from '../ui/builder.js';
import { refreshTeach } from '../ui/aids.js';
import { tour } from '../ui/journeys.js';
import { credRun, drawGallery } from '../ui/extras.js';

function drawLava(cam) {   // M2-STG-09 (exact name): the lava in front of the fighters: how deep they stand in it is plain to see, in 3D and on the flat stage
  const y = lavaTop(), x0 = -cam.ox / cam.s, x1 = (cssW - cam.ox) / cam.s, y1 = (cssH - cam.oy) / cam.s; if (y > y1 + 30) return; const t = scenery.t || matchFrames / 60, wave = (x, k) => y + Math.sin(x * 0.021 + t * 1.7 + k) * 4 + Math.sin(x * 0.053 - t * 2.3 + k * 2) * 2.4;
  const edge = k => { ctx.beginPath(); for (let x = x0 - 12; x <= x1 + 12; x += 12) ctx.lineTo(x, wave(x, k)); }; ctx.save(); edge(0); ctx.lineTo(x1 + 12, y1 + 40); ctx.lineTo(x0 - 12, y1 + 40); ctx.closePath(); ctx.fillStyle = 'rgba(255, 92, 24, 0.62)'; ctx.fill(); ctx.lineJoin = 'round'; edge(0); ctx.strokeStyle = '#7c1a0a'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.fillStyle = 'rgba(255, 224, 120, 0.7)'; for (let i = 0; i < 16; i++) { const x = x0 + ((i * 137.5 + t * 26) % 1) + ((i * 0.618) % 1) * (x1 - x0), k = (t * (0.35 + (i % 5) * 0.08) + i * 0.37) % 1, r = 3 + (i % 4); ctx.globalAlpha = Math.sin(Math.PI * k) * 0.9; ctx.beginPath(); ctx.arc(x, wave(x, 0) + 34 - k * 30, r, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
}
export function render() {
  if (matchState === 'gameOver') drawWinners(); else if (screen === 'gallery') drawGallery('ga-pic'); else if (screen === 'tour' && tour && tour.over === 'won') drawGallery('j-p0');   // first: they borrow the canvas
  const cam = viewCamera(), menu = matchState === 'menu';
  let sxh = 0, syh = 0;
  const shk = shake * (settings.shake == null ? 100 : settings.shake) / 100;   // M3-A11Y-02a: settings.shake (%)
  if (shk > 0) { sxh = (fxRandom() - 0.5) * shk * 2; syh = (fxRandom() - 0.5) * shk * 2; }
  const deep = drawScenery(cam, sxh, syh);   // the 3D stage on the canvas behind this one; false = draw the flat stage here
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (deep) ctx.clearRect(0, 0, canvas.width, canvas.height);
  else { ctx.fillStyle = '#1a1a2e'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + sxh), dpr * (cam.oy + syh));
  markSTo(cam.s); if (menu) { if (screen === 'start') drawStart(); else if (screen === 'shoot' && credRun) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawShoot(ctx, credRun, cssW, cssH, HUD_FACE, flashMode() !== 'normal'); } else if (screen === 'build') { if (!deep) drawGround(ctx, platforms, '#1a1a2e'); drawBuild(); } else if (!screen) drawDolls(); return; }
  if (!deep) drawGround(ctx, platforms, '#1a1a2e');   // M2-STG-08a: a slope is drawn slanted
  const acts = { P: platforms, mf: matchFrames, on: livesOn(), t: scenery.t || matchFrames / 60, deep, calm: flashMode() !== 'normal', ink: INK, x0: -cam.ox / cam.s, x1: (cssW - cam.ox) / cam.s, y1: (cssH - cam.oy) / cam.s }; drawActs(ctx, currentStage, acts); if ((STAGES[currentStage] || {}).own) drawOwnMarks(ctx, acts);   // M2-STG-14, M5-STG-01
  platforms.forEach(q => { if (q.warn > 0) drawSign(q.x + q.w / 2, q.y - 30, 0, 60 - q.warn); });   // M3-ART-07a: a car about to leave (q.warn, M2-STG-07d)
  if (matchState !== 'gameOver') { const W = signsAt(currentStage, currentStage === 'lavatemple' ? lavaClock(matchFrames) : matchFrames, platforms, currentStage === 'arena' ? formsOn() : settings.hazards === true || lavaOn()); W.signs.forEach(q => drawSign(q.x, q.y, q.dir, SIGN_LEAD - q.left)); if (W.ghosts.length) drawGhosts(W.ghosts); }   // M3-ART-07b
  if (!deep && currentStage === 'lavatemple') STAGES.lavatemple.pillars.forEach((q, i) => { if (platforms[1 + q.plat].gone) return; const B = pillarBox(i); ctx.fillStyle = platforms[1 + q.plat].hp < 18 ? '#7a4a3a' : '#5f4856'; ctx.fillRect(B.x, B.y, B.w, B.h); });
  if ((STAGES[currentStage] || {}).leaks) drawLeaks(ctx, leaksAt(matchFrames, STAGES.mainframe.leaks, leakEvery()), { m: platforms[0], L: STAGES.mainframe.leaks, t: matchFrames, calm: flashMode() !== 'normal', deep, was: leaksAt(Math.max(0, matchFrames - 16), STAGES.mainframe.leaks, leakEvery()).wire });   // M3-BOSS-02
  if (entrance) drawEntrance(ctx, entrance.t, { x: platforms[0].x + platforms[0].w / 2, y: platforms[0].y, view: { x: (cssW / 2 - cam.ox) / cam.s, y: (cssH / 2 - cam.oy) / cam.s, h: cssH / cam.s }, me: players[0], deep });
  else if (solo) drawSoloWorld(ctx, solo.key, solo.S, { platforms, x0: -cam.ox / cam.s, x1: (cssW - cam.ox) / cam.s, t: matchFrames + 180 - Math.min(180, countdown), face: HUD_FACE, best: (saveData.solo[solo.key] || {})[solo.f] || 0, calm: flashMode() !== 'normal', hit: HOMERUN.hit, me: players[0], deep });
  if (solo && solo.S.camp && !menu) { const V = { t: matchFrames, face: HUD_FACE, deep }; drawWaiting(ctx, solo.S.camp, matchFrames); drawCamp(ctx, solo.S.camp, V); }   // M5-MODE-03
  drawBlood();
  drawEffects();
  drawGadgets(); if (!deep) shownProps().forEach(q => itemIcon(ctx, q.type, q.x, q.y - (q.state === 'live' ? q.r - q.base : 0), q.r, scenery.t + matchFrames / 60, INK));
  const wb = wreckingBall(matchFrames); if (wb && !deep) { const m0 = platforms[0], B = STAGES.craneyard.ball; ctx.strokeStyle = '#888'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m0.x + m0.w / 2, m0.y - B.pivot); ctx.lineTo(wb.x, wb.y); ctx.stroke(); ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(wb.x, wb.y, wb.r, 0, Math.PI * 2); ctx.fill(); }   // M2-STG-06b: cable and ball
  drawShots(); projectiles.forEach(q => { if (q.crew) { drawCrew(ctx, q, crewLook(q), INK); return; } if (q.kind && !q.item && drawShotMore(ctx, q, crewLook, INK)) return; if (q.item || q.kind === 'pebble' || q.kind === 'flame') return; if (q.kind === 'pearl') { drawPearl(ctx, q, INK); return; } if (q.kind === 'dart') { drawDart(ctx, q); return; } if (q.kind === 'mindring') { drawMindRing(ctx, q, scenery.t * 60); return; } if (q.kind === 'cap') { const o = players[q.owner], A = o && o.s.look === 'shroom' ? o.s.alts[o.alt || 0] : null; drawFlyingCap(ctx, q, scenery.t * 60, clothOf(A && A.cloth)); return; } if (q.kind === 'spores') { drawSpores(ctx, q, scenery.t * 60); return; } if (q.kind === 'puff') return; if (q.kind === 'needle') { drawNeedle(ctx, q); return; } if (q.kind === 'coins') { drawCoins(ctx, q); return; } if (q.kind === 'plane') { drawPlane(ctx, q); return; } if (q.kind === 'hook') { drawHookShot(ctx, q); return; } if (q.kind === 'anchor') { drawAnchor(ctx, q); return; } if (q.kind === 'slug') { drawSlug(ctx, q); return; } if (q.kind === 'spike') { drawSpike(ctx, q); return; } if (q.kind === 'spark') { drawSpark(ctx, q); return; } if (q.kind === 'pixel') { drawProp(ctx, 'pixel', q.x, q.y, q.r, { f: 1 }); return; } if (q.kind === 'ping') { drawPing(ctx, q, players[q.owner] ? bodyColor(players[q.owner]) : '#ffffff'); return; } const o = players[q.owner]; ctx.fillStyle = o ? o.color : '#fff'; ctx.fillRect(q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); });   // M2-ENG-03a: temporary art (a square of the owner's colour)
  if (!lowQuality()) { drawPuffs(); players.forEach(p => { if (p.stocks > 0 && !unseen(p)) drawAura(p); }); }
  players.forEach(p => { if (p.pole && p.stocks > 0 && !unseen(p)) poleRing(ctx, p, matchFrames, INK); });   // M2-FTR-MORE: the charge Magnus left on somebody
  if (!lowQuality()) players.forEach(p => { if (p.stocks > 0 && !unseen(p)) drawTrail(p); });   // M3-ART-04a: no trails in low quality
  particles.forEach(pt => {
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x, pt.y, 3, 3);
  });
  players.forEach(p => { if (p.stocks <= 0) return; const dream = solo && dreams(solo.S, p.id); const slip = net.live ? net.glide[p.id] : null; if (dream || slip) ctx.save(); if (dream) ctx.globalAlpha = 0.6 + 0.35 * Math.sin(matchFrames * 0.13 + p.id * 2); if (slip) ctx.translate(slip.x * slip.t / 4, slip.y * slip.t / 4); drawStick(p); drawHandFx(p); if (p.pearls && !unseen(p)) drawPearls(ctx, p.x, p.y, p.pearls.n, matchFrames); if (dream || slip) ctx.restore(); });   // dream (M3-BOSS-03): he is not really there
  players.forEach(p => {
    if (p.diShowT > 0 && p.baseLaunch != null && p.launch != null) {
      const L = 140;
      const ax = Math.cos(p.baseLaunch) * L, ay = -Math.sin(p.baseLaunch) * L;
      const bx = Math.cos(p.launch) * L, by = -Math.sin(p.launch) * L;
      const alpha = p.diShowT > 20 ? 1 : p.diShowT / 20;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#9a9aa8';
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 20); ctx.lineTo(p.x + ax, p.y - 20 + ay); ctx.stroke();
      ctx.strokeStyle = '#ffd23f';
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 20); ctx.lineTo(p.x + bx, p.y - 20 + by); ctx.stroke();
      ctx.restore();
    }
  });
  drawLava(cam); drawTide(ctx, currentStage, acts); drawSky('screen');
  if (deep ? scenery.cut > 0 : impactT > 0) {
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (deep) ctx.clearRect(0, 0, cssW, cssH);   // the scenery itself turns into a two-tone impact frame; the fighters become cut-outs on it
    else { ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillRect(0, 0, cssW, cssH); }
    ctx.restore();
    silhouetteTo(deep ? (scenery.cut > scenery.cutAt ? '#ffffff' : '#0a0a14') : null);
    players.forEach(p => { if (p.stocks > 0) { drawTrail(p); drawStick(p); if (!deep) drawHandFx(p); } });
    silhouetteTo(null);
  }
  if (debugHitboxes) drawHurtboxes();
  if (!entrance && (!soloView() || solo.M.bubble)) drawOffscreen(cam); if (solo && solo.S.targets && matchState !== 'gameOver') drawTargetHints(cam);

  if (snapDue) keepSnap(canvas, cam);
  if (photo.on && !photo.hud) return;   // M3-UI-13: only the picture
  // HUD in screen space (Smash-style: big % per player that reddens with damage, stock icons)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (screenFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${(screenFlash / 12) * 0.55 * (flashMode() === 'reduced' ? 0.3 : 1)})`; ctx.fillRect(0, 0, cssW, cssH); }
  if (entrance) { drawEntranceHud(ctx, entrance.t, cssW, cssH, HUD_FACE, padConnected ? 'Press a button to skip' : isTouch ? 'Tap to skip' : 'Press a key to skip'); return; }   // M3-BOSS-02: nothing else is on the screen
  if (matchState !== 'gameOver' || overT < 55) { const n = solo ? solo.M.plates : mains.length; hudPlace(hudSpots(n)).slice(0, n).forEach((q, i) => hudPanelAt(players[i], q)); }
  if (gameMode !== 'training' && (matchState !== 'gameOver' || overT < 55)) (solo ? drawSoloHud : drawClock)();
  if (gameMode === 'training' && matchState !== 'menu') drawCopycat();
  if (gameMode === 'training' && matchState === 'playing') drawPracticePanel();
  if (matchState === 'gameOver' && overT < 75) {
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '800 ' + (110 + 60 * Math.max(0, 1 - overT / 9)) + 'px ' + HUD_FACE; ctx.fillStyle = '#ffe36e'; ctx.strokeStyle = '#0b0e22'; ctx.lineWidth = 12; ctx.lineJoin = 'round'; const word = !solo ? 'GAME!' : solo.M.camp ? '' : solo.S.done.score === null ? 'FAILED' : solo.S.done.lost ? 'GAME OVER' : 'FINISH!'; ctx.strokeText(word, cssW / 2, cssH / 2 + 20, cssW * 0.94); ctx.fillText(word, cssW / 2, cssH / 2 + 20, cssW * 0.94); ctx.restore();
  }
  if (countdown > 0 && matchState === 'playing') {
    const n = Math.ceil(countdown / 60);
    const k = 1 + 0.6 * Math.max(0, (countdown % 60 || 60) - 50) / 10;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold ' + (96 * k) + 'px ' + HUD_FACE; ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.globalAlpha = 0.4 + 0.6 * ((countdown % 60) / 60);
    ctx.strokeText(String(n), cssW / 2, cssH / 2); ctx.fillText(String(n), cssW / 2, cssH / 2); ctx.restore();
  } else if (matchState === 'playing' && goFlash > 0) {
    const kg = 1 + 0.6 * Math.max(0, goFlash - 30) / 10;
    ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold ' + (96 * kg) + 'px ' + HUD_FACE; ctx.fillStyle = '#ffe36e'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
    ctx.globalAlpha = goFlash / 40; ctx.strokeText('GO!', cssW / 2, cssH / 2); ctx.fillText('GO!', cssW / 2, cssH / 2); ctx.restore();
  }
  if (cinema.on && cinema.inputs) drawCinemaInputs(); if (net.live && settings.netStats) drawNetNumbers(); refreshTeach();
  ctx.textAlign = 'left';
  msgEl.textContent = net.live && net.word ? net.word : suddenDeathMsgT > 0 ? 'SUDDEN DEATH' : matchState === 'playing' && frame - pauseAsk <= 120 ? 'Pause is off: press again to pause' : '';
}
