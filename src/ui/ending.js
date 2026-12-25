// The end of a match: results, the winners, what has been won, what is counted.
import { Math } from '../sim/exact.js';
import { FIGHTERS } from '../data/fighters.js';
import { HUD_FACE } from '../data/hud.js';
import { UNLOCKS } from '../data/unlocks.js';
import { TEAMS } from '../sim/lineup.js';
import { cpuLv, cpuSlot, currentStage, emit, gameMode, isCpu, isTwoP, lineup, mains, matchFrames, PLAYER_INIT, players, rules, setFighter, settings, solo } from '../sim/world.js';
import { updateArms, updateLegs } from '../sim/body.js';
import { soloApi } from '../sim/match.js';
import { seriesWon } from '../modes/series.js';
import { betterScore } from '../modes/solo.js';
import { MUSIC, say } from '../audio/sound.js';
import { drawStick, pictureTo, silhouetteTo, stepFlair } from '../render/figure.js';
import { snapped } from '../render/effects.js';
import { scenery } from '../render/view.js';
import { drawGiftBack, drawGiftBurst, drawGiftCard, GIFT_AT, giftOf, giftWords } from './gift.js';
import { PLACE, placings, resultRows } from './results.js';
import { $, canvas, ctx, show, tellReader } from './page.js';
import { cinema, cupNow, dare, net, PRESENT, series } from './now.js';
import { challenger, flashMode, openNews, profiles, saveData, saveSettings, storageFull, tagNumbers, tagsOn, writeProfiles, writeSave } from './saves.js';
import { farAway, hasWon, overText, sideColor, slotName } from './flow.js';
import { netButtons } from './lounge.js';
import { tellCup } from './cups.js';
import { seriesEnd } from './sets.js';
import { goStar, showStar } from './allstar.js';
import { showAdv, showTour } from './journeys.js';
import { stagePic } from './pictures.js';

function showSnap() { const e = $('o-snap'), g = e && e.getContext ? e.getContext('2d') : null; show('o-snap', !!snapped); if (g && snapped) g.drawImage(snapped, 0, 0, e.width, e.height); }   // (exact name)
export let winners = [], overT = 0, gift = null;   // the figures of the results screen; updates since the match ended; the fighter or the stage this match has opened (a row of UNLOCKS): the picture shows that
export function winnersTo(v) { return (winners = v); }
export function overTTo(v) { return (overT = v); }
function showGift(u) {   // (exact name) u = what has just been won, or null: the headline, and whoever joins takes the winner's place in the picture
  gift = u; if (!u) return; $('over-title').textContent = giftWords(u).toUpperCase(); winners = u.kind === 'fighter' ? [Object.assign(JSON.parse(PLAYER_INIT[0]), { fighter: u.id })].map(poser) : [];
}
function showResults() {   // M3-UI-05 (exact name): the table (players in the order of their place) and the winners' pose: the button held at the end picks it (nothing, A, B)
  showSnap();
  const P = placings(mains, hasWon, rules), L = mains.slice().sort((a, b) => P.get(a.id) - P.get(b.id) || a.id - b.id), esc = t => String(t).replace(/[&<>]/g, ''), T = $('o-table'); overT = 0;
  if (T && T.style) { T.style.gridTemplateColumns = 'auto ' + 'minmax(0, 1fr) '.repeat(L.length); T.innerHTML = '<span></span>' + L.map(p => `<span class="p" style="--c:${sideColor(p)}"><b>${PLACE[P.get(p.id)]}</b>${esc(p.s.name)}<i>${esc(slotName(p))}</i></span>`).join('') + resultRows(L, rules).map(([l, ...v]) => `<span class="l">${l}</span>` + v.map(x => `<span>${esc(x)}</span>`).join('')).join(''); }
  winners = L.filter(hasWon).slice(0, 2).map(poser);
}
export function poser(p, i, W) { const n = isCpu(p) ? matchFrames % 3 : p.input && p.input.attackHeld ? 1 : p.input && p.input.specialHeld ? 2 : 0, d = Object.assign(JSON.parse(PLAYER_INIT[p.id]), { x: (i - (W.length - 1) / 2) * 84, y: 0, facing: 1, onGround: true, wasGround: true, trail: [], alt: p.alt || 0, hat: p.hat }); setFighter(d, p.fighter); const V = d.s.victory[n]; d.action = { type: 'taunt', t: 0, dur: V.dur, poses: V.poses }; d.pick = n; return d; }   // (exact name) a copy of p in the victory pose its held button picks
export function openOver() { show('over', true); show('pausebtn', false); show('ui', false); tellReader($('over-title').textContent + '. ' + $('over-sub').textContent); }   // (exact name)
export function overButtons() { gift = null; if (net.me >= 0) { netButtons(); return; } $('o-chars').textContent = 'Characters'; $('o-rematch').classList.remove('mute'); const b = $('o-rematch'); if (b) b.textContent = cupNow ? (cupNow.done ? 'To the bracket' : 'Next game') : solo ? 'Retry' : 'Rematch'; { const k = $('o-save'); if (k) k.textContent = 'Save replay'; } show('o-chars', !solo && !cupNow); show('o-stage', !solo && !cupNow && !dare); $('o-modes').textContent = 'Modes'; show('o-modes', !!solo);
  const N = cupNow ? [] : openNews(); showGift(giftOf(N)); show('o-dare', !dare && !cupNow && !!challenger()); const e = $('o-news'); if (e) e.textContent = N.length ? 'New: ' + N.slice(0, 3).map(u => u.name).join(', ') + (N.length > 3 ? ` and ${N.length - 3} more` : '') + ' (More > Records > Unlocks)' : ''; }
export function showSolo() {   // (exact name) the end of a solo match: the score, the record it may have set, and the way back
  if (cinema.on) return;   // a replay counts for nothing
  if (solo.tour) { showTour(); return; } if (solo.adv) { showAdv(); return; } if (solo.star) { showStar(); return; } const M = solo.M, D = solo.S.done, all = saveData.solo, old = (all[solo.key] || {})[solo.f], T = $('o-table'), failed = D.score === null; overT = 0;
  solo.best = !failed && (D.score > 0 || M.more === 'low') && betterScore(M, D.score, old); if (solo.best) { (all[solo.key] || (all[solo.key] = {}))[solo.f] = D.score; writeSave(); emit('sfx', 'twinkle'); }
  $('over-title').textContent = failed ? 'Not this time' : solo.best ? 'New record: ' + M.show(D.score) : M.show(D.score); $('over-sub').textContent = M.name + ', ' + players[0].s.name;
  const now = (all[solo.key] || {})[solo.f], rows = [...M.rows(solo.S, soloApi), ['Record', now === undefined ? '-' : M.show(now)], ...(solo.best && old !== undefined ? [['Before', M.show(old)]] : [])];
  if (T && T.style) { T.style.gridTemplateColumns = 'auto minmax(0, 1fr)'; T.innerHTML = rows.map(([l, v]) => `<span class="l">${l}</span><span>${v}</span>`).join(''); }
  winners = failed || D.lost ? [] : [players[0]].map(poser); { const e = $('o-pic'), c = e && e.getContext && !winners.length ? e.getContext('2d') : null; if (c && c.clearRect) c.clearRect(0, 0, e.width, e.height); }
  overButtons(); openOver();
}
export function drawWinners() {   // the winners' figures on the results screen, drawn on the game's canvas and copied, like the pictures of the versus screens
  const cv = $('o-pic'), c = cv && cv.getContext ? cv.getContext('2d') : null; if (!c || !c.clearRect || !(winners.length || gift)) return; const W = Math.min(cv.width, canvas.width, canvas.height), H = W, k = H / (winners.length > 1 ? 210 : 172), calm = flashMode() !== 'normal', hid = gift && overT < GIFT_AT; if (gift && gift.kind === 'stage' && stagePic('g-i-', [gift.id])) scenery.busy = 2;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.translate(W / 2, H * 0.9 - 40 * k); ctx.scale(k, k); pictureTo(true); silhouetteTo(hid ? '#0b0e22' : null); winners.forEach(drawStick); pictureTo(false); silhouetteTo(null); ctx.restore(); c.clearRect(0, 0, cv.width, cv.height); if (gift) drawGiftBack(c, cv.width, cv.height, overT, calm); if (gift && gift.kind === 'stage') drawGiftCard(c, cv.width, cv.height, overT, $('g-i-' + gift.id), HUD_FACE); else c.drawImage(canvas, 0, 0, W, H, 0, 0, cv.width, cv.height); if (gift) drawGiftBurst(c, cv.width, cv.height, overT, calm);
}
function verdict() {   // M3-AUD-03 (exact name): what the announcer says when the results come up
  if (solo && solo.tour) return solo.S.done.lost ? 'Continue?' : solo.tour.over === 'won' ? 'Congratulations!' : 'Complete!'; if (solo && solo.star) return solo.star.over === 'won' ? 'Congratulations!' : solo.best ? 'New record!' : 'Game over'; if (solo) return solo.S.done.score === null ? 'Failed' : solo.best ? 'New record!' : 'Complete!'; const W = mains.filter(hasWon); if (!W.length) return ''; return lineup && lineup.teams ? TEAMS[lineup.slots[W[0].id].team].name + ' team wins!' : W[0].s.name + ' wins!';
}
export function stepWinners() { overT++; if (solo && solo.star && !solo.star.over && !cinema.on) { if (overT === 1 && !solo.M.camp) say('Finish!'); emit('age'); if (overT >= (solo.M.camp ? 1 : 100)) goStar(); return; } if (overT === 1) say(solo ? 'Finish!' : 'Game!'); if (overT === 75 && !gift) say(verdict()); if (gift && overT === GIFT_AT) { emit('sfx', 'star'); say(giftWords(gift)); } if (overT === 110) MUSIC.start('results'); if (overT > 110) emit('music', 'tick'); if (overT < 110) emit('age'); winners.forEach(d => { if (overT > (gift ? GIFT_AT : 50) && d.action.t < d.action.dur) d.action.t++; updateArms(d); updateLegs(d); }); if (PRESENT.on) stepFlair(winners); }   // the last KO goes on glowing while the results come up
export function showOver() {
  if (cinema.on || net.live || (cupNow && cupNow.sim)) return;   // a replay counts for nothing; an online match is over when both sides know it (netOver); a match nobody watched is told in the bracket
  if (cupNow) tellCup();
  if (rules.handicap === 'auto' && rules.hc && gameMode === 'versus') { const N = [1, 2, 3, 4].filter(n => settings['p' + n]); if (N.length === mains.length) mains.forEach((p, i) => { settings['hc' + N[i]] = Math.max(1, Math.min(9, rules.hc[i] + (hasWon(p) ? -1 : 1))); }); saveSettings(); }   // M3-RULE-07: the next match is a little closer
  const two = isTwoP();
  const humanP = players[1 - cpuSlot]; const win = two ? slotName(players[hasWon(players[0]) ? 0 : 1]) + ' WINS!' : (hasWon(humanP) ? 'YOU WIN!' : 'CPU WINS');
  $('over-title').textContent = lineup ? overText()[0] : win;
  showResults();
  $('over-sub').textContent = lineup ? overText()[1] : `${players[0].s.name} vs ${players[1].s.name} (${two ? '2 players' : cpuLv().name})`;
  if (gameMode !== 'training') {   // M3-STAT-01c M3-STAT-01d M3-STAT-01e M3-STAT-03a
    const D = [saveData], w = mains.filter(hasWon), l = mains.find(q => !hasWon(q)); mains.forEach(q => { if (isCpu(q) || farAway(q) || !(q.fighter in saveData.played)) return; const P = profiles.find(t => t.name === (net.me >= 0 ? settings.tag1 : tagsOn[q.id])); if (P) { P.save = P.save || tagNumbers(null); P.fighter = q.fighter; if (q.alt) P.alt = q.alt; else delete P.alt; D.push(P.save); } for (const S of P ? [saveData, P.save] : [saveData]) countMatch(S, q); });
    if (mains.some(q => !isCpu(q))) for (const S of D) { if (mains.length === 2 && w.length === 1 && l && S.vs[w[0].fighter] && l.fighter in S.vs[w[0].fighter]) S.vs[w[0].fighter][l.fighter]++; if (currentStage in S.stages) S.stages[currentStage]++; }
    writeSave(); if (D.length > 1) writeProfiles(); if (storageFull) $('over-sub').textContent += ' (storage full: not saved)';
  }
  let joined = null;   // whoever waited and has been beaten
  if (dare) { const D = FIGHTERS[dare].name, won = hasWon(players[0]); if (won && !saveData.open[dare]) { saveData.open[dare] = 1; writeSave(); joined = UNLOCKS.find(u => u.id === dare) || null; } $('over-title').textContent = won ? D.toUpperCase() + ' JOINS YOU!' : D.toUpperCase() + ' WALKS AWAY'; $('over-sub').textContent = won ? 'On the character screen from now on' : 'Once more? Or later: More > Records > Unlocks'; }   // M3-UNL-01
  if (series) seriesWon(series.S, hasWon(players[0]) ? 0 : 1); overButtons(); if (joined) showGift(joined); if (series) seriesEnd(); if (dare && !hasWon(players[0])) $('o-rematch').textContent = 'Try again'; openOver();
}
function countMatch(S, q) {   // (exact name) what q did in this match, into the numbers S (everybody's, or those of his name tag)
  S.played[q.fighter]++; if (hasWon(q)) S.wins[q.fighter]++; if (!q.stats) return; for (const k of ['kos', 'falls', 'sds', 'dealt', 'taken', 'lcTry', 'lcOk', 'techTry', 'techOk']) S[k][q.fighter] += Math.round(q.stats[k]); for (const k in q.stats.moves || {}) S.moves[q.fighter][k] = (S.moves[q.fighter][k] || 0) + q.stats.moves[k]; S.secs[q.fighter] += Math.round(matchFrames / 60);
}
