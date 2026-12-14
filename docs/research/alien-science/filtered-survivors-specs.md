# Alien Science — Filtered Survivors + Concrete Specs

**Stick-Figure Melee Platform Fighter**  
User critique applied. Inflated-coherence items removed. Focus on competitive game feel, 2px stick readability, and rollback determinism.

## Top 5 Build-Ready Mechanics

### 1. Dead-Reckoning Ghost Limbs (Wave 1)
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
Prediction is client-side visual. Authoritative state is still the deterministic snapshot. Tension bound keeps corrections rare and bounded. One extra visual phase per limb (not in rollback state).

### 2. Anisotropic Limb-Pose Shield (Wave 3)
**Best defensive mechanic.**  
Shield knockback resistance and hitstop scale with the geometric angle between the defender’s current limb pose (braced axis) and the incoming attack vector. A braced vertical stance tanks a horizontal kick; a perpendicular clip breaks posture harder.

**Frame-by-frame**  
- On shield hit, compute angle between attack vector and defender’s primary braced limb axis (from IK).  
- Resistance = base × cos(θ) (or similar clamped function).  
- Hitstop scales inversely.  
- Pose is evaluated at the frame of impact.

**Stick-specific**  
Every player reads strong vs weak angle directly from the 2px silhouette. No extra UI required.

**Netcode / Determinism**  
Pure function of current pose (already in state) and attack vector. No extra persistent state. Fully deterministic.

### 3. Whip-Chain IK Knockback Transfer (Wave 1)
**Best hit-feel / juice.**  
During hitstop, drive the struck limb through a 4-frame proximal-to-distal joint snap (shoulder → elbow → wrist). Distal tip velocity is added to the launch vector. Hitting an extended tip yields slightly higher launch than hitting the torso.

**Frame-by-frame**  
- Hit confirm → hitstop begins.  
- Frames 1–4 of hitstop: sequential joint stop and whip.  
- Final tip velocity scaled by radius of gyration and added as one-frame impulse before normal KB vector.  
- Pose visible throughout hitstop.

**Stick-specific**  
Sequential snap is the entire animation. 3D meshes would hide it; stick figures make it the juice.

**Netcode / Determinism**  
Pure function of hitstop remaining and struck joint. No extra state. Deterministic. Degenerates cleanly if limb already fully extended.

### 4. Bang-Bang Recovery Impulse (Wave 3)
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

### 5. Dynamical Decoupling Tech (Wave 3)
**Best skill-expression.**  
Instead of a single shield press window, rapid alternating micro-inputs during hitstop/tumble bleed off rotational spin. Visually shown as rapid, tight limb twitches that stabilize landing posture.

**Frame-by-frame**  
- While in hitstop or tumble, each alternating input (left-right or up-down within a short window) reduces angular velocity by a fixed amount.  
- Visual: small, high-frequency limb twitches.  
- Successful decoupling improves tech success rate or reduces landing lag.  
- No alternating input → normal tumble.

**Stick-specific**  
Tight twitches are readable on 2px lines. Skill is visible as the figure “settling” faster.

**Netcode / Determinism**  
Input sequence is already in the rollback buffer. Effect is a pure function of recent inputs. No extra state beyond existing angular velocity. Deterministic.

## Merges and Cuts

**Merge → Aerodynamic Tucking**  
Vortex Shedding + VIV Lock-In combined. Curling limbs tight stops lateral flutter and accelerates fall; extending limbs catches air for drift. Readable pose change. Replaces both original ideas.

**Pick One → Standing-Wave Ledge Hang**  
CPG Ledge, Standing-Wave, and Disclination Ledge reduced to Standing-Wave only. Free legs oscillate like a jump rope. Input at peak/node selects fast vs heavy ledge options. The wave is the pose.

**Cut (false coherence / unreadable)**  
- Speckle Micro-DI  
- Strange Attractor Recovery  
- STIRAP Transfer  
- Flux-Balance Staling  

**Defer**  
PLL Rhythm Lock + Doppler Attack Timing — potential character gimmick, not universal system (variable hitstop risks muscle memory).

## Coupled Complexity Note
Whip-Chain IK adds a velocity impulse during hitstop. Anisotropic Shield scales hitstop and resistance based on pose. These can interact: a Whip-Chain tip hit against an anisotropic weak axis produces both higher launch and longer hitstop. Specs above keep each pure (pose evaluated at impact; impulse added after resistance calculation). Further tuning required if both are active.

---
*Filtered from Waves 1–3 per user critique. Ready for implementation prioritization.*
