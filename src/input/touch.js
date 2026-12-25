// The stick, the buttons and the swipe zone on a touch screen.
import { Math } from '../sim/exact.js';
import { TOUCH_BUFFER } from '../data/input.js';
import { matchState, settings, touch } from '../sim/world.js';
import { MUSIC, SFX } from '../audio/sound.js';
import { joyActiveTo, joyDxTo, joyDyTo, joyId, joyIdTo, joyOrigin, joyOriginTo } from './hands.js';
import { moment } from './moments.js';
import { $, canvas } from '../ui/page.js';
import { entrance } from '../ui/now.js';
import { skipEntrance } from '../ui/flow.js';

// Mobile controls
const stick = document.getElementById('stick');
const joy = document.getElementById('joystick');
function endJoy(e) {
  if (joyId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) {
    if (e.changedTouches[i].identifier === joyId) {
      joyIdTo(null); joyFar = 0; moment(e, 'joy', false, () => { joyActiveTo(false); joyDxTo(0); joyDyTo(0); });
      stick.style.left = '36px'; stick.style.top = '36px'; if (joy.style.setProperty) joy.style.setProperty('--k', 0);
    }
  }
}
// C-stick zone
const czone = document.getElementById('czone');
let czId = null, czOrigin = null, czFired = false, joyFar = 0;   // joyFar = how far the stick was pushed at last, 0 to 1
function endCz(e) {
  e.preventDefault();
  if (czId === null) return;
  for (let i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === czId) {
    czId = null; czOrigin = null; czFired = false; moment(e, 'cz', false, () => { touch.cstickHold = null; }); czone.classList.remove('on');
  }
}
// Buttons only record state; update() samples it once per frame.
function bindButton(id, onDown, onUp) {
  const el = document.getElementById(id);
  el.addEventListener('touchstart', e => { e.preventDefault(); moment(e, id, true, onDown); }, { passive: false });
  if (onUp) {
    el.addEventListener('touchend', e => { e.preventDefault(); moment(e, id, false, onUp); }, { passive: false });
    el.addEventListener('touchcancel', e => moment(e, id, false, onUp));
  }
}
export function wireTouch() {   // once, when the page is there: its buttons and listeners
  joy.addEventListener('touchstart', e => {
    e.preventDefault();
    if (joyId !== null) return;
    const t = e.changedTouches[0];
    joyIdTo(t.identifier); moment(e, 'joy', null, () => { joyActiveTo(true); });
    if (settings.touchStick === 'fixed') {
      const r = joy.getBoundingClientRect();
      joyOriginTo({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    } else {
      joyOriginTo({ x: t.clientX, y: t.clientY });
    }
  }, { passive: false });
  joy.addEventListener('touchmove', e => {
    e.preventDefault();
    if (joyId === null) return;
    let t = null;
    for (let i = 0; i < e.touches.length; i++) if (e.touches[i].identifier === joyId) t = e.touches[i];
    if (!t) return;
    const dx = t.clientX - joyOrigin.x;
    const dy = t.clientY - joyOrigin.y;
    const R = settings.touchRadius || 48;
    const dist = Math.min(R, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx);
    const knob = dist * 48 / R;
    stick.style.left = (36 + Math.cos(ang) * knob) + 'px';
    stick.style.top = (36 + Math.sin(ang) * knob) + 'px'; if (joy.style.setProperty) { joy.style.setProperty('--a', ang + 'rad'); joy.style.setProperty('--k', dist / R > 0.35 ? dist / R : 0); }
    const far = dist / R, x = far * Math.cos(ang), y = far * Math.sin(ang); moment(e, 'joy', far > 0.6 && joyFar <= 0.6 ? true : null, () => { joyDxTo(x); joyDyTo(y); }); joyFar = far;   // a flick is a press
  }, { passive: false });
  joy.addEventListener('touchend', endJoy, { passive: false });
  joy.addEventListener('touchcancel', endJoy, { passive: false });
  for (const id of ['attack', 'special', 'shield', 'zbtn', 'jbtn']) { const e = $(id); e.addEventListener('touchstart', () => e.classList.add('on'), { passive: true }); for (const k of ['touchend', 'touchcancel']) e.addEventListener(k, () => e.classList.remove('on'), { passive: true }); }   // the pressed look
  czone.addEventListener('touchstart', e => {
    e.preventDefault();
    if (czId !== null) return;
    const t = e.changedTouches[0];
    czId = t.identifier;
    czOrigin = { x: t.clientX, y: t.clientY };
    czFired = false; czone.classList.add('on');
  }, { passive: false });
  czone.addEventListener('touchmove', e => {
    e.preventDefault();
    if (czId === null) return;
    let t = null;
    for (let i = 0; i < e.touches.length; i++) if (e.touches[i].identifier === czId) t = e.touches[i];
    if (!t) return;
    const dx = t.clientX - czOrigin.x, dy = t.clientY - czOrigin.y;
    const d = Math.hypot(dx, dy);
    if (d >= 24) {
      const x = dx / d, y = dy / d, first = !czFired; czFired = true; moment(e, 'cz', first ? true : null, () => { touch.cstickHold = { x, y }; if (first) touch.cstickQ = { x, y }; });
    } else moment(e, 'cz', null, () => { touch.cstickHold = null; });
  }, { passive: false });
  czone.addEventListener('touchend', endCz, { passive: false });
  czone.addEventListener('touchcancel', endCz, { passive: false });
  bindButton('attack', () => { touch.attackQueued = TOUCH_BUFFER + 1; touch.attack = true; }, () => { touch.attack = false; });
  bindButton('special', () => { touch.specialQueued = TOUCH_BUFFER + 1; touch.special = true; }, () => { touch.special = false; });
  bindButton('shield', () => { touch.shield = true; }, () => { touch.shield = false; });
  bindButton('zbtn', () => { touch.grab = true; }, () => { touch.grab = false; });
  bindButton('jbtn', () => { touch.jump = true; }, () => { touch.jump = false; });
  canvas.addEventListener('touchstart', () => { SFX.unlock(); MUSIC.unlock(); }, { passive: true });
  canvas.addEventListener('pointerdown', () => { if (entrance && matchState === 'playing') skipEntrance(); });   // M3-BOSS-02
}
