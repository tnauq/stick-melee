// Stick Melee pure module entry point (browser)
// Boots a playable game using the extracted sim modules.
import * as sim from './sim/index.js';
import { FIGHTERS } from './data/fighters.js';
import { attacks } from './data/attacks.js';
import { STAGES } from './data/stages.js';

console.log('Stick Melee pure modules loaded');

function bootPure() {
  const canvas = document.getElementById('c');
  if (!canvas) {
    console.error('Canvas not found');
    return;
  }
  const ctx = canvas.getContext('2d');

  // Minimal state
  const players = [
    { id: 0, x: 400, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: 1, onGround: true, jumps: 2, s: FIGHTERS.stick, attackFrame: 0, attackType: null, kbVx: 0, kbVy: 0 },
    { id: 1, x: 880, y: 400, vx: 0, vy: 0, hp: 0, stocks: 4, facing: -1, onGround: true, jumps: 2, s: FIGHTERS.stick, attackFrame: 0, attackType: null, kbVx: 0, kbVy: 0 }
  ];

  const keys = {};
  let frame = 0;

  function loop() {
    // Simple update using pure sim
    if (sim.simStep) {
      sim.simStep(players, [{}, {}], {}, frame);
    }
    // Minimal render (stick figures)
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#33ccff';
    ctx.fillRect(players[0].x, players[0].y - 40, 20, 40);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillRect(players[1].x, players[1].y - 40, 20, 40);
    frame++;
    requestAnimationFrame(loop);
  }

  // Start match if available
  if (sim.startMatch) {
    sim.startMatch({ countdown: 0, settings: { p1: 'stick', p2: 'stick' } });
  }

  loop();
  console.log('Pure browser boot complete');
}

document.addEventListener('DOMContentLoaded', bootPure);
