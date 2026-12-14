# Alien Science Protocol: Stick-Figure Melee Platform Fighter

Research output from the Alien Science / Alien Sampling protocol for generating high-coherence, low-cognitive-availability design and technical architecture directions for a competitive 2D/2.5D stick-figure melee platform-fighter.

Generated 2026-12-14.

## STEP 1: Domain Atoms

Foundational mechanical, physical, or networking primitives:

1. **Procedural Inverse-Kinematics Limb Articulation** — Real-time two-bone (or multi-joint) IK for arms/legs driven by target positions. Every joint is visible, so pose is the entire character.
2. **Discrete Hitstop / Freeze-Frame Accumulation** — Per-hit freeze (e.g. `floor(dmg/3)+3` frames) that pauses simulation clocks while buffering input. Weight without continuous slow-mo.
3. **Rollback Netcode State Snapshotting** — Deterministic fixed-timestep sim with compact player-state vectors (pos, vel, facing, action frame, active hitboxes, percent, stocks) that can be snapshotted and resimulated.
4. **Knockback Vector Scaling with Percent** — KB magnitude = base × (percent + scale) × weight × growth, then angle-split into vx/vy, DI modifies trajectory ≤18°. Core of low-TTK.
5. **Minimalist Silhouette Readability Constraints** — All gameplay state must be readable from 1–2 px lines + circle head. Pose exaggeration and color flashes are the only feedback channels.
6. **Edge-Case Collision Priority Stack** — Ordered resolution of platforms, ledges, blast zones, grabs, and multi-hitboxes inside a single fixed timestep so overlapping stick limbs stay deterministic.

## STEP 2: Alien Atoms

Granular mechanisms, algorithms, or physical principles from unrelated disciplines:

### Physics / Biomechanics / Martial Arts
1. Proximal-to-distal kinetic chain whip-cracking (sequential joint stop reduces distal moment of inertia → high tip speed).
2. Center-of-mass vs center-of-pressure separation (inverted-pendulum balance).
3. Radius of gyration / principal moments of inertia scaling per limb segment.
4. Tendon elasticity energy storage/release (series elastic elements).

### Industrial Control / Robotics / Distributed Systems
5. Impedance control / variable admittance with energy tanks for passivity (port-Hamiltonian).
6. Phase-locked loops (PLL) for frequency/phase synchronization.
7. Predictive dead-reckoning with higher-order or neuro-reckoning (extrapolate, update only on threshold).
8. Slime-mold (Physarum) dynamics for network pruning / multi-commodity flow.

### Non-Fighting Games / Biological Systems
9. Rhythmic entrainment / neuronal phase-locking.
10. Vortex shedding / Kármán street (periodic force, Strouhal number).
11. Cellular collective pulsing / synchronization in migrating sheets.
12. Central pattern generators (CPG) with sensory feedback modulation.

## STEP 3: Forced Recombination & Dual-Axis Scoring

Candidates scored on **Coherence C** (deterministic, fun, readable at 60+ FPS, technically feasible in a rollback loop; must ≥8) and **Cognitive Availability A** (how likely a standard designer/LLM would invent this; must ≤3). Failures discarded.

1. **Whip-Chain IK Knockback Transfer**  
   Domain: IK Limb Articulation + Knockback Vector Scaling  
   Aliens: Kinetic chain whip-cracking + radius of gyration  
   On hit, the struck limb’s IK target is driven through a proximal-to-distal “whip” sequence whose tip velocity is scaled by the victim’s current radius-of-gyration. The resulting tip speed is added as a small extra velocity impulse before the normal KB vector is applied.  
   C=9 (pure kinematic, fixed-step, deterministic) · A=2 (no existing fighter does sequential joint-stop IK on the victim). **Pass**

2. **Impedance Shield**  
   Domain: Hitstop + Collision Priority  
   Aliens: Impedance control + energy tanks  
   Shield is not a binary bubble but a variable-admittance controller. Incoming KB is filtered through an impedance law whose stiffness is set by how long the player has been holding shield. Energy tank prevents infinite power.  
   C=8 · A=4 (too close to “shield health”). **Fail A**

3. **PLL Rhythm Lock**  
   Domain: Hitstop + Silhouette Readability  
   Aliens: Phase-locked loops + rhythmic entrainment  
   A hidden internal phase advances every frame. Successful hits or perfect timed inputs pull the phase toward a target. When phase error is near zero the stick figure’s idle bob and attack wind-up become phase-locked, producing a visible “flow” glow and slight hitstop reduction.  
   C=8 · A=3 (borderline; rhythm systems exist but not as PLL on stick pose). **Pass**

4. **Vortex Shedding Recovery**  
   Domain: Knockback Vector Scaling + Edge Collision  
   Aliens: Vortex shedding (Kármán street) + CoM/CoP separation  
   While airborne and tumbling, the stick figure sheds periodic lateral impulses at a Strouhal frequency determined by its current linear speed and limb span. The player can time inputs to reinforce or cancel the next vortex.  
   C=9 · A=1 (almost nobody thinks of bluff-body fluid dynamics for recovery). **Pass**

5. **Tendon-Elastic Jump Cancel**  
   Domain: IK Articulation + Hitstop  
   Aliens: Tendon elasticity + CPG  
   Holding jump charges a virtual series-elastic element. Release fires the stored energy as a short-hop or full-hop depending on charge time, with the leg IK overshooting then settling. Hitstop can stretch the elastic.  
   C=8 · A=5 (too close to charge jumps / short-hop). **Fail A**

6. **Dead-Reckoning Ghost Limbs**  
   Domain: Rollback Snapshotting + IK Articulation  
   Aliens: Predictive dead-reckoning + kinetic chain  
   During rollback the local client continues simulating a high-order prediction of the opponent’s limb targets. When the real state arrives, only the error beyond a tension bound is corrected; the limbs “whip” into the correct pose instead of popping.  
   C=9 · A=2 (rollback + IK prediction is rare). **Pass**

7. **Slime-Mold Grab Graph**  
   Domain: Collision Priority + Knockback  
   Aliens: Physarum network pruning  
   On successful grab the two stick figures form a temporary conductivity graph. Struggle inputs increase or decrease edge conductivity; the graph prunes until one node’s total flux exceeds a threshold and the throw vector is released along the remaining path.  
   C=7 (state size and determinism worry) · A=1. **Fail C**

8. **CPG Ledge Options**  
   Domain: Edge Collision + Silhouette  
   Aliens: Central pattern generators + phase-locking  
   While hanging, a small CPG runs. Stick or button inputs modulate its phase; different phase windows select get-up, roll, attack, or jump. The visible stick pose is the CPG’s output.  
   C=8 · A=3. **Pass**

**Survivors (C≥8, A≤3):**  
1. Whip-Chain IK Knockback Transfer (C9 A2)  
3. PLL Rhythm Lock (C8 A3)  
4. Vortex Shedding Recovery (C9 A1)  
6. Dead-Reckoning Ghost Limbs (C9 A2)  
8. CPG Ledge Options (C8 A3)

Highest C−A: Vortex Shedding (8), Whip-Chain (7), Dead-Reckoning (7), then PLL/CPG (5).

## STEP 4: Deep-Dive Architectural Specs (Top 4)

### 1. Vortex Shedding Recovery
**Core Loop**  
While airborne and in tumble (KB > threshold), every frame compute Strouhal frequency \( f = St \times |v| / D \) where \( D \) is current limb span (from IK). At each half-period inject a small lateral impulse perpendicular to velocity. Player can hold a direction to bias the next shed (reinforce or cancel). The impulse is applied before normal DI.

**Why Stick Figures**  
Limb span is literally the distance between the two end-points of the IK chain. No volume mesh is required; the visual “width” of the flailing stick is the bluff body. The periodic lateral twitch is immediately readable as a thin line oscillating.

**Technical / Netcode**  
State added: `vortexPhase` (16-bit fixed-point), `lastShedFrame`. Deterministic if both clients use the same fixed-point math. Edge case: when speed drops below a floor the shedding stops cleanly so no residual oscillation remains after landing. Rollback cost is two extra floats per player.

### 2. Whip-Chain IK Knockback Transfer
**Core Loop**  
On hit confirm, freeze the victim for hitstop frames. During those frames drive the struck limb’s IK target through a 4-step proximal-to-distal sequence (shoulder stop → elbow stop → wrist whip). Tip velocity at the final frame is scaled by the limb’s current radius of gyration and added as a one-frame velocity impulse before the normal KB vector is applied. The pose is visible during hitstop.

**Why Stick Figures**  
Every joint is a drawn line. The sequential stop is literally visible as the limb “snapping” outward. A 3D character with skinned mesh would hide the intermediate stops; a stick figure makes them the entire animation.

**Technical / Netcode**  
No extra persistent state. The sequence is a pure function of hitstop remaining and the hit joint. Deterministic. Failure mode: if the limb is already at full extension the whip degenerates to a simple pop—acceptable and readable.

### 3. Dead-Reckoning Ghost Limbs
**Core Loop**  
On remote input lag, the local client continues advancing the opponent’s IK targets with a second-order predictor (position + velocity + estimated acceleration from last known inputs). When the real snapshot arrives, compute the positional error of each joint. If error < tension bound, lerp; if error > bound, run a short kinetic-chain whip correction over 2–3 frames so the limbs visibly snap into place instead of popping.

**Why Stick Figures**  
The correction is a visible line whip. Players can see the “ghost” prediction and the snap, giving clear feedback about lag without a full character mesh.

**Technical / Netcode**  
Prediction runs only on the client; the authoritative state is still the rolled-back snapshot. Tension bound keeps corrections small so rollback divergence stays bounded. Edge case: rapid direction changes can cause a visible whip even when the prediction was close—tune the bound so it only triggers on true discrepancies.

### 4. PLL Rhythm Lock
**Core Loop**  
Each player has an internal phase `φ` (0–1). Successful hits, perfect timed attacks, and clean techs apply a phase-detector error that pulls `φ` toward a shared or personal target. When |error| < threshold the stick’s idle bob amplitude and attack wind-up speed are modulated by the locked phase, and hitstop is reduced by 1–2 frames. A faint color pulse on the head indicates lock.

**Why Stick Figures**  
The only animation channels are the lines themselves. Phase-locking the bob and wind-up is immediately visible as the figure “breathing” in time. No facial animation or particle system is required.

**Technical / Netcode**  
`φ` is a single fixed-point value per player, included in the rollback snapshot. Deterministic. Failure mode: if both players lock to different rhythms the visual can feel desynchronized—acceptable because it is cosmetic and does not affect hitboxes.

These four directions stay inside the constraints of a deterministic rollback stick-figure fighter while remaining outside the usual design vocabulary.
