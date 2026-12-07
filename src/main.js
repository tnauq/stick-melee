// Stick Melee pure module entry point (browser)
// Minimal playable boot for testing: stick figures, keyboard + touch, menu start, uses extracted sim.
import * as sim from './sim/index.js';
import { FIGHTERS } from './data/fighters.js';
import { attacks } from './data/attacks.js';

console.log('Stick Melee pure modules loaded');

const GROUND_Y = 500;
const STAGE_LEFT = 200;
const STAGE_RIGHT = 1080;

function resizeCanvas(canvas) {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function createPlayer(id, x, facing, fighterKey = 'stick') {
  const f = FIGHTERS[fighterKey] || FIGHTERS.stick;
  return {
    id,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    hp: 0,
    stocks: 4,
    facing,
    onGround: true,
    jumps: f.airJumps + 1,
    s: f,
    fighter: fighterKey,
    attackFrame: 0,
    attackType: null,
    hitThisMove: false,
    hitstop: 0,
    hitstun: 0,
    kbVx: 0,
    kbVy: 0,
    input: {},
    action: null,
    ledge: false
  };
}

function sampleInput() {
  const keys = window._keys || {};
  const joy = window._joy || { x: 0, y: 0 };
  const btns = window._btns || {};

  const move = (keys['KeyA'] || keys['ArrowLeft'] ? -1 : 0) + (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) + joy.x;
  const up = keys['KeyW'] || keys['ArrowUp'] || joy.y < -0.5;
  const down = keys['KeyS'] || keys['ArrowDown'] || joy.y > 0.5;

  return {
    move: Math.max(-1, Math.min(1, move)),
    up,
    down,
    jumpPressed: keys['KeyW'] || keys['ArrowUp'] || btns.jump,
    attackPressed: keys['KeyJ'] || btns.attack,
    specialPressed: keys['KeyK'] || btns.special,
    shieldPressed: keys['KeyL'] || keys['ShiftLeft'] || btns.shield,
    grabPressed: keys['KeyZ'] || btns.grab
  };
}

function drawStick(ctx, p, color) {
  if (!p) return;
  const x = p.x;
  const y = p.y;
  const f = p.facing || 1;
  const headR = p.s?.head || 15;

  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.fillStyle = color;

  // Head
  ctx.beginPath();
  ctx.arc(x, y - 70, headR, 0, Math.PI * 2);
  ctx.fill();

  // Body
  ctx.beginPath();
  ctx.moveTo(x, y - 55);
  ctx.lineTo(x, y - 20);
  ctx.stroke();

  // Arms (simple, swing on attack)
  const armSwing = (p.attackFrame && p.attackFrame < 10) ? Math.sin(p.attackFrame * 0.6) * 40 * f : 0;
  ctx.beginPath();
  ctx.moveTo(x, y - 50);
  ctx.lineTo(x + 25 * f + armSwing, y - 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 50);
  ctx.lineTo(x - 15 * f, y - 25);
  ctx.stroke();

  // Legs
  const legOffset = Math.sin((Date.now() / 120) + p.id) * (Math.abs(p.vx) > 1 ? 15 : 3);
  ctx.beginPath();
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x - 12 * f + legOffset, y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - 20);
  ctx.lineTo(x + 12 * f - legOffset, y);
  ctx.stroke();

  // Percent
  ctx.fillStyle = '#fff';
  ctx.font = '16px monospace';
  ctx.fillText(Math.round(p.hp) + '%', x - 12, y - 90);
}

function populateMenu() {
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set('m-p1', 'Stick');
  set('m-players', '1 vs CPU');
  set('m-p2', 'Stick');
  set('m-lvl', 'Level 5');
  set('m-stage', 'Battlefield');
  set('m-blood', 'Blood: Off');
  set('m-sound', 'Sound: On');
  set('m-music', 'Music: On');
  set('m-pad', 'Pad: Off');
  set('m-p1d', 'Balanced');
  set('m-p2d', 'Balanced');
}

function bootPure() {
  const canvas = document.getElementById('c');
  if (!canvas) {
    console.error('Canvas not found');
    return;
  }
  const ctx = canvas.getContext('2d');
  resizeCanvas(canvas);
  window.addEventListener('resize', () => resizeCanvas(canvas));

  populateMenu();

  // Input state
  window._keys = {};
  window._joy = { x: 0, y: 0 };
  window._btns = {};

  window.addEventListener('keydown', e => { window._keys[e.code] = true; });
  window.addEventListener('keyup', e => { window._keys[e.code] = false; });

  // Touch buttons
  const bindBtn = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    const down = () => { window._btns[key] = true; };
    const up = () => { window._btns[key] = false; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
  };
  bindBtn('attack', 'attack');
  bindBtn('special', 'special');
  bindBtn('shield', 'shield');
  bindBtn('zbtn', 'grab');
  bindBtn('jbtn', 'jump');

  // Simple joystick
  const joy = document.getElementById('joystick');
  const stick = document.getElementById('stick');
  if (joy && stick) {
    let active = false;
    const onMove = e => {
      if (!active) return;
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX || (e.touches && e.touches[0].clientX)) - cx;
      const dy = (e.clientY || (e.touches && e.touches[0].clientY)) - cy;
      const max = 40;
      const dist = Math.min(Math.hypot(dx, dy), max);
      const ang = Math.atan2(dy, dx);
      stick.style.left = (36 + Math.cos(ang) * dist) + 'px';
      stick.style.top = (36 + Math.sin(ang) * dist) + 'px';
      window._joy.x = Math.cos(ang) * (dist / max);
      window._joy.y = Math.sin(ang) * (dist / max);
    };
    joy.addEventListener('pointerdown', e => { active = true; onMove(e); });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', () => {
      active = false;
      stick.style.left = '36px';
      stick.style.top = '36px';
      window._joy = { x: 0, y: 0 };
    });
  }

  // Players
  let players = [
    createPlayer(0, 480, 1, 'stick'),
    createPlayer(1, 800, -1, 'stick')
  ];

  let playing = false;
  let frame = 0;

  // Menu
  const menu = document.getElementById('menu');
  const ui = document.getElementById('ui');
  const startBtn = document.getElementById('m-start');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      playing = true;
      if (menu) menu.classList.add('hidden');
      if (ui) ui.classList.remove('hidden');
      const pauseBtn = document.getElementById('pausebtn');
      if (pauseBtn) pauseBtn.classList.remove('hidden');
      // reset players
      players = [
        createPlayer(0, 480, 1, 'stick'),
        createPlayer(1, 800, -1, 'stick')
      ];
      frame = 0;
    });
  }

  // Simple pause
  const pauseBtn = document.getElementById('pausebtn');
  const pauseOverlay = document.getElementById('pause');
  if (pauseBtn && pauseOverlay) {
    pauseBtn.addEventListener('click', () => {
      playing = false;
      pauseOverlay.classList.remove('hidden');
    });
    const resume = document.getElementById('p-resume');
    if (resume) resume.addEventListener('click', () => {
      playing = true;
      pauseOverlay.classList.add('hidden');
    });
    const toMenu = document.getElementById('p-menu');
    if (toMenu) toMenu.addEventListener('click', () => {
      playing = false;
      pauseOverlay.classList.add('hidden');
      if (menu) menu.classList.remove('hidden');
      if (ui) ui.classList.add('hidden');
      if (pauseBtn) pauseBtn.classList.add('hidden');
    });
  }

  function loop() {
    // Center the view roughly
    const camX = canvas.width / 2 - 640;
    const camY = canvas.height / 2 - 450;

    ctx.save();
    ctx.translate(camX, camY);

    ctx.fillStyle = '#111';
    ctx.fillRect(-camX, -camY, canvas.width, canvas.height);

    // Stage
    ctx.fillStyle = '#333';
    ctx.fillRect(STAGE_LEFT, GROUND_Y, STAGE_RIGHT - STAGE_LEFT, 20);
    ctx.strokeStyle = '#666';
    ctx.strokeRect(STAGE_LEFT, GROUND_Y, STAGE_RIGHT - STAGE_LEFT, 20);

    if (playing) {
      const inputs = [sampleInput(), { move: Math.sin(frame / 40) * 0.6, attackPressed: frame % 90 < 5 }];

      // Always apply basic movement so controls work even if pure sim is incomplete
      players.forEach((p, i) => {
        const inp = inputs[i] || {};
        if (sim.updatePlayer) {
          sim.updatePlayer(p, inp, {});
        } else {
          // Inline fallback
          p.vx = (inp.move || 0) * 6;
          if (inp.jumpPressed && p.onGround) { p.vy = -12; p.onGround = false; }
          p.vy += 0.6;
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > GROUND_Y) { p.y = GROUND_Y; p.vy = 0; p.onGround = true; }
          if (inp.attackPressed && !p.attackFrame) { p.attackFrame = 1; p.attackType = 'jab'; }
          if (p.attackFrame) p.attackFrame++;
          if (p.attackFrame > 12) { p.attackFrame = 0; p.attackType = null; }
        }
      });

      // Still call simStep for hit resolution etc. if available
      if (sim.simStep) {
        // Avoid double-update by letting simStep also call updatePlayer, but our version is now good
        sim.simStep(players, inputs, {}, frame);
      }
    }

    // Draw players
    drawStick(ctx, players[0], '#33ccff');
    drawStick(ctx, players[1], '#ff5a5a');

    // Simple KO check
    players.forEach(p => {
      if (p.y > GROUND_Y + 400 || p.x < STAGE_LEFT - 200 || p.x > STAGE_RIGHT + 200) {
        p.stocks--;
        p.hp = 0;
        p.x = p.id === 0 ? 480 : 800;
        p.y = GROUND_Y;
        p.vx = p.vy = 0;
      }
    });

    ctx.restore();

    frame++;
    requestAnimationFrame(loop);
  }

  loop();
  console.log('Pure browser boot complete (playable)');
}

document.addEventListener('DOMContentLoaded', bootPure);
