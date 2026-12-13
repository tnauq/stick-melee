PROPOSAL: M1-CPU-08c
Lane: Benjamin | After: none
Why: In cpuThink, the shield branch (after shieldStun) only does wavedash out of shield (M.wdo) for level >=8; no punishment of the attacker's remaining frames with OoS grab/jump/aerial/up-B. A blocked unsafe move (attacker recovery left > OoS startup) is not punished.
Change: In the shieldStun exit branch of cpuThink, if level >=8 and view.attackFrame > 0, compute attacker's remaining frames (atkData(view).startup + active + recovery - view.attackFrame). If remaining > grab startup (7) or jump + nair (short hop + 3), set M.oosPunish = 'grab' or 'nair'; on next actionable update after shield ends, press grab or jump+attack. Use delayed view.
Data: Grab startup 7 (existing ACTIONS.grab), nair startup 3 (attacks.nair). estimate for unsafe window: recovery frames left > 10 (Melee common OoS punish window).
Pitfall: Do not override existing wavedash dice; only punish when not already doing wdo. Keep human OoS unchanged.
Done when: Level 8+ CPU grabs or nairs after blocking a fair (22 lag) on FD, within 8 updates of shield end, >60% of trials; lower levels do not. Fuzz section 242 still holds.
Edit sites: cpuThink shield branch in view/index-09.txt (after the wdArm line). No overlap with open items 41/42.
<<<<<<< ANCHOR view/index-09.txt
if (c.shieldStun > 0 && c.onGround && c.shielding) M.wdArm = true; else if (M.wdArm && c.shieldStun === 0) { M.wdArm = false; if (!dummy && cpuEnabled && c.onGround && cpuLevelNum() >= 8 && Math.random() < CPU_WDOOS[cpuLevelNum() - 1]) { M.wdo = Math.sign(t.x - c.x) || -c.facing; M.wdJ = false; M.wdT = 0; } }   // M1-CPU-04c: one dice per blocked hit, on the first update after the shieldstun
>>>>>>> ANCHOR

# CI CHECK 2026-12-13T02:19:26-06:00 OK (1 anchors unique, M1-CPU-08c is TODO)
# REVIEWED 2026-12-13T08:55-06:00 -> item 46 (rewritten: grab only from live frame data of the blocked move or landing lag, CPU_OOS from level 5 not 8, no jump-OoS nair (pushback leaves 53-95 units after most blocked moves), stand-in test ftilt with recovery 30, section 253)
