# Alien Science — Filtered Survivors + Concrete Specs

**Stick-Figure Melee Platform Fighter**  
User critique applied. Implementation traps fixed. Phased order added. Focus on competitive game feel, 2px stick readability, and rollback determinism.

## Top 5 Build-Ready Mechanics

### 1. Dead-Reckoning Ghost Limbs (Wave 1) — Phase 3
**Best technical architecture.**  
In rollback, a 3–5 frame correction normally pops a fast limb. Instead, when positional error on a joint exceeds a tension bound, run a short (2–3 frame) damped IK whip correction on the visual rig only. Hitboxes remain the authoritative rolled-back state.

**Frame-by-frame**  
- On snapshot arrival, compute per-joint error.  
- If error < bound: simple lerp.  
- If error ≥ bound: drive IK target through a short proximal-to-distal whip over 2–3 frames, then settle.  
- Visual only; simulation state is untouched.

**Stick-specific**  
The whip is a visible line snap. Players read lag as organic follow-through rather than a teleport.

**Netcode / Determinism**  
Prediction is client-side visual. Authoritative state is still the deterministic snapshot. Tension bound keeps corrections rare and bounded. One extra visual phase per limb (not in rollback state). Add only after rollback loop is stable under simulated 80–120 ms / 4-frame jitter.

### 2. Anisotropic Limb-Pose Shield (Wave 3) — Phase 1
**Best defensive mechanic.**  
Shield knockback resistance and hitstop scale with the geometric angle between the defender’s braced limb axis and the incoming attack vector. A braced vertical stance tanks a horizontal kick; a perpendicular clip breaks posture harder.

**Frame-by-frame (trap fixed)**  
- On frame 1 of shield startup, snap the braced axis vector immediately from the stick input direction held at shield activation.  
- This locks visual stance and anisotropic resistance together even if limbs are still transitioning from a prior pose.  
- On shield hit, compute angle between attack vector and the already-snapped braced axis.  
- Resistance = base × cos(θ) (clamped). Hitstop scales inversely.

**Stick-specific**  
Every player reads strong vs weak angle directly from the 2px silhouette. No extra UI required.

**Netcode / Determinism**  
Pure function of snapped axis (set on shield start) and attack vector. No extra persistent state beyond existing pose. Fully deterministic.

### 3. Whip-Chain IK Knockback Transfer (Wave 1) — Phase 1
**Best hit-feel / juice.**  
During hitstop, drive the struck limb through a 4-frame proximal-to-distal joint snap (visual only). Distal tip contribution is a precomputed deterministic multiplier.

**Frame-by-frame (trap fixed)**  
- Precompute a deterministic lookup table of scalar tip-velocity multipliers keyed by (attack_id, struck_joint_index).  
- On hit confirm, apply the table multiplier to the launch vector (after Anisotropic Shield scaling).  
- Run the 4-frame IK whip purely as a visual animation curve during hitstop.  
- No IK solver is ever called inside the physics/rollback path.

**Stick-specific**  
Sequential snap is the entire visible animation. Tip hits still launch slightly harder via the table. 3D meshes would hide it; stick figures make it the juice.

**Netcode / Determinism**  
Table is pure data. No floating-point trig or iterative constraints in the sim. Zero IK-to-physics coupling. Fully deterministic across platforms.

### 4. Bang-Bang Recovery Impulse (Wave 3) — Phase 2
**Best aerial recovery.**  
While tumbling, the player gets one single-bit, time-optimal directional snap (full-left or full-right impulse) per tumble state. Visually telegraphed by the stick figure violently snapping limbs into a tucked or extended aerodynamic line.

**Frame-by-frame**  
- Enter tumble → impulse available (1 bit).  
- On directional input: apply full impulse in that direction, set bit to used, drive limbs to extreme pose for 4–6 frames.  
- Impulse is time-optimal (minimizes time-to-neutral given current velocity).  
- Bit resets on landing or new tumble.

**Stick-specific**  
The snap is a sharp, readable line change. Mind-games for edgeguarding are visible.

**Netcode / Determinism**  
Exactly 1 bit of extra state per player. Impulse is a pure function of velocity + input. Fully deterministic.

### 5. Dynamical Decoupling Tech (Wave 3) — Phase 2
**Best skill-expression.**  
Rapid alternating micro-inputs during hitstop/tumble bleed off rotational spin. Visually shown as rapid, tight limb twitches that stabilize landing posture.

**Frame-by-frame (trap fixed)**  
- Beneficial alternation frequency capped at 8–10 Hz (one alternating input every 6–7 frames at 60 FPS).  
- While in hitstop or tumble, each valid alternating input (left-right or up-down) reduces angular velocity by a fixed amount.  
- Visual: small, high-frequency limb twitches (still readable).  
- Successful decoupling improves tech success rate or reduces landing lag.  
- Faster mashing beyond the cap yields no additional benefit (avoids controller wear, snapback, and fatigue).

**Stick-specific**  
Tight twitches are readable on 2px lines. Skill is visible as the figure “settling” faster without destructive thrashing.

**Netcode / Determinism**  
Input sequence is already in the rollback buffer. Effect is a pure function of recent inputs (with the frequency cap). No extra state beyond existing angular velocity. Deterministic.

## Merges and Cuts

**Merge → Aerodynamic Tucking (Phase 2)**  
Vortex Shedding + VIV Lock-In combined. Curling limbs tight stops lateral flutter and accelerates fall; extending limbs catches air for drift. Readable pose change. Replaces both original ideas.

**Pick One → Standing-Wave Ledge Hang**  
CPG Ledge, Standing-Wave, and Disclination Ledge reduced to Standing-Wave only. Free legs oscillate like a jump rope. Input at peak/node selects fast vs heavy ledge options. The wave is the pose.

**Cut (false coherence / unreadable)**  
- Speckle Micro-DI  
- Strange Attractor Recovery  
- STIRAP Transfer  
- Flux-Balance Staling  

**Defer**  
PLL Rhythm Lock + Doppler Attack Timing — potential character gimmick, not universal system.

## Implementation Order (Lowest Risk → Highest Feel)

**Phase 1 — Core Hit & Defense Loop**  
Anisotropic Limb-Pose Shield (snapped on shield start) + Whip-Chain IK Knockback Transfer (precomputed tip multiplier LUT, visual whip only).  
Verify 2px limb angles read clearly at full match speed.

**Phase 2 — Disadvantage & Recovery Loop**  
Bang-Bang Recovery Impulse + Aerodynamic Tucking + Dynamical Decoupling Tech (capped at 8–10 Hz).  
Test edgeguarding readability with two stick rigs over a simple stage.

**Phase 3 — Netcode Polish**  
Dead-Reckoning Ghost Limbs. Add only after the rollback loop is running under simulated 80–120 ms ping / 4-frame jitter. Tune tension bound so fast jabs do not over-whip.

## Coupled Complexity Note
Order is fixed: Anisotropic Shield scales base KB and hitstop first (using the snapped braced axis), then the precomputed Whip-Chain tip multiplier is applied to the already-scaled vector. Visual corrections (Ghost Limbs) never touch simulation state. The frequency cap on Dynamical Decoupling prevents input thrashing from interacting unpredictably with other systems.

---
*Filtered from Waves 1–3. Implementation traps fixed. Phased order added. Ready for engine implementation.*
