PROPOSAL: M1-MOV-07b
Lane: Harper | After: none
Why: In controlPlayer (view/index-06.txt), the shield branch does `if (inp.downEdge) { if (p.onSoft) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; } startAction(p, 'spotdodge'); }`. Any downEdge on soft platform drops immediately. ROADMAP M1-MOV-07 requires a shield-drop notch window (angle + speed) and keyboard shield+down.
Change: Replace the downEdge block with a shieldDrop flag: true if (p.onSoft && ((inp.dropFlick && Math.abs(inp.stickX) < 0.4) || (inp.down && Math.abs(inp.stickX) < 0.35 && inp.stickY > 0.65 && !inp.analog))). Then if (shieldDrop) do the drop, else if (inp.downEdge) spotdodge. Add comment estimate.
Data: notch window estimate (stickY > 0.65, |stickX| < 0.35 for non-flick; dropFlick already 0.6875 within 2 frames from sampleP1Input) — derived from GCC "notch" descriptions (straight-down to ~30 deg); no exact Melee numbers found (owner decision 27).
Pitfall: Do not drop on slow held-down crouch (must be edge or within velocity window); keep spotdodge for hard platforms or non-window downs; keyboard down while shielding must drop on soft.
Done when: tests: on soft platform, shield + down key drops through; shield + analog stick in notch (y>0.65, |x|<0.35) drops; slow hold down while shielding crouches/no drop; hard ground down = spotdodge still; platform dropFlick still works.
Edit sites: controlPlayer shield branch (view/index-06.txt). No overlap with open items (none assigned).
<<<<<<< ANCHOR view/index-06.txt
    if (inp.downEdge) {
      // Shield drop: on a soft platform, down out of shield drops through instead of spot dodging.
      if (p.onSoft) { p.shielding = false; p.dropT = 8; p.onGround = false; p.y += 2; p.vy = 1; return; }
      startAction(p, 'spotdodge'); return;
    }
>>>>>>> ANCHOR

# CI CHECK 2026-12-10T19:19:33-06:00 OK (1 anchors unique, M1-MOV-07b is TODO)
# REVIEWED 2026-12-10T20:50:14-06:00 -> item 2 (held-key clause dropped; band SHIELD_DROP_Y [0.65, 0.75) after SmashWiki 'Shield drop', checked after the roll flick; straight flick = spot dodge; section 184)
