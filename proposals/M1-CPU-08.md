PROPOSAL: M1-CPU-08
Lane: Lucas | After: none
Why: In cpuThink the shield branch only holds shield or randomly rolls/spotdodges; after shieldStun ends there is no punish with the fastest OoS option (grab/jump/roll) that beats the attacker's remaining frames. cpuLv().shield is used only for shield probability.
Change: In the main else if (cpuEnabled && !c.ledge ...) branch of cpuThink, after the shield decision, if c.shieldStun === 0 && M.prevShield && cpuLevelNum() >= 5 && view && view.attackFrame > 0, choose the fastest OoS (grab if ad < 40, else jump or roll) if it beats the remaining frames of the attacker's move (use atkData remaining). Add CPU_LEVELS field oosPunish: true for levels >=5.
Data: estimate; Melee CPUs at high level punish OoS with grab or up-smash when frames allow (SmashWiki CPU behavior).
Pitfall: Do not punish while still in shieldStun; use delayed view only for reaction.
Done when: At level 5+ after a shield stun from a jab, CPU grabs or jumps out within 3 frames if frames remain; lower levels do not.
Edit sites: cpuThink in view/index-09.txt, CPU_LEVELS10 in view/index-08.txt.
<<<<<<< ANCHOR view/index-09.txt
    // Use delayed view for reactive shield (M1-CPU-02)
    const threat = view && (view.attackFrame > 0 || (view.attackType && (view.attackType.includes('smash') || view.attackType.includes('special')))) && Math.abs(view.x - c.x) < 155;
    if ((ad < 110 || threat) && Math.random() < 0.018 * cpuLv().shield * 1.03 && !c.action && c.onGround && c.attackFrame === 0) M.shield = true; // M1-CPU-02 shield *1.03
>>>>>>> ANCHOR
<<<<<<< ANCHOR view/index-08.txt
  CPU_LEVELS10.push({
    name, aggro: lerp(aLo.aggro, aHi.aggro), tech: lerp(aLo.tech, aHi.tech),
>>>>>>> ANCHOR

# CI CHECK 2026-12-11T18:18:54-06:00 OK (2 anchors unique, M1-CPU-08 is TODO; whitespace of 1 anchor(s) corrected to index.html)
