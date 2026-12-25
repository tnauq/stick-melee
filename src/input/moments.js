// Every press keeps its time (ROADMAP M5-ENG-01). A page that has stood still for a moment (the browser was tidying up, a heavy picture was being drawn) plays the updates it has missed one right after the other. Each of them gets what was held at its own
// moment and not what is held by now: nothing comes too early, and a tap that began and ended in between is still a tap. Nothing comes later than it did without this: the last update of a picture always gets all there is.
const waiting = [];   // [when (ms, the clock of the events and of the pictures), which button, true = pressed, false = let go, null = neither, what to do]
export function moment(e, id, down, act) { const t = e ? e.timeStamp : 0; if (t > 0) waiting.push([t, id, down, act]); else act(); }   // (exact name) somebody has done something; without a time (the tests) it counts at once
export function momentsTo(t) {   // (exact name) before an update: everything up to t. Whoever has pressed and let go in between holds for this one update
  const fresh = new Set(); while (waiting.length && waiting[0][0] <= t) { const [, id, down, act] = waiting[0]; if (down === false && fresh.has(id)) return; waiting.shift(); act(); if (down) fresh.add(id); }
}
export function momentsOver() { while (waiting.length) waiting.shift()[3](); }   // (exact name) the page has lost the keyboard: whatever is still on its way counts now, before everything is let go
