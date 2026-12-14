# Filtered Survivors + Concrete Specs

**Stick-Figure Melee Platform Fighter**  
User critique of Waves 1–3 applied. Inflated-Coherence jargon reskins cut or merged. Remaining mechanics evaluated for competitive feel, 2px stick readability, and rollback determinism.

## Top 5 Build-Ready Mechanics

### 1. Dead-Reckoning Ghost Limbs (Wave 1)
**Best technical architecture idea.**

**Core Loop**  
On client, when remote input lag produces joint positional error > tension bound (e.g. 8–12 px), do not instantly pop the visual IK. Over the next 3–5 frames run a damped proximal-to-distal whip: proximal joint freezes/corrects first, distal catches up with exponential damping. Authoritative hitboxes and physics remain the rolled-back deterministic state; only the rendered pose is corrected.

**Why Stick Figures**  
The correction is sequential line-segment angle changes. Thin lines make the follow-through look organic rather than a glitch. No mesh blending required.

**Technical / Netcode**  
Zero extra authoritative state. Visual-only client correction. Cap to one active correction per limb to avoid stacked flailing. Edge case: if a new hit confirms while correction is running, snap remaining distance and start fresh.

### 2. Anisotropic Limb-Pose Shield (Wave 3)
**Best defensive mechanic.**

**Core Loop**  
Shield is not a uniform bubble. Effective KB multiplier and hitstop depend on the angle between the incoming attack vector and the braced limb’s long axis (computed from 2–3 key IK joints).  
- Aligned (braced vertical vs horizontal attack): KB ×0.65, +2 hitstop.  
- Perpendicular: KB ×1.25, posture break (extra tumble frames).  
Fully readable from the 2px silhouette.

**Why Stick Figures**  
Limb pose is the entire visual. Strong vs weak angle is immediately obvious without extra UI.

**Technical / Netcode**  
No extra state. Pure function of current pose + hit vector. Deterministic. Applied before other KB modifiers.

### 3. Whip-Chain IK Knockback Transfer (Wave 1)
**Best hit-feel / juice mechanic.**

**Core Loop**  
On hit confirm, during hitstop, drive the struck limb through a fixed 4-step proximal-to-distal sequence:  
- Frame 0: proximal hard-stop  
- Frame 1: mid-joint hard-stop  
- Frame 2: distal whip  
- Frame 3: sample tip velocity (scaled by current radius of gyration) and add as one-frame impulse to the already-scaled KB vector.  
Micro-skill: distal tip hit (last 20% of limb) multiplies the added impulse ×1.15; torso/CoM adds nothing.

**Why Stick Figures**  
Sequential stops are the entire visible animation. Extended tip hits produce visibly higher launch.

**Technical / Netcode**  
No extra persistent state. Pure function of hit joint, remaining hitstop, and current IK pose. Deterministic.  
**Coupling**: Must run *after* Anisotropic Shield scaling so the tip bonus is applied to the already-modified vector.

### 4. Bang-Bang Recovery Impulse (Wave 3)
**Best aerial recovery mechanic.**

**Core Loop**  
While tumbling (KB > threshold and airborne), the player has exactly one single-bit opportunity: a full-left or full-right snap inside a short window. On input, limbs violently snap into a tucked or extended aerodynamic line and a fixed-magnitude lateral impulse is applied. Opportunity is consumed until grounded or new tumble.

**Why Stick Figures**  
The violent limb snap is both telegraph and feedback. Highly readable.

**Technical / Netcode**  
1 bit flag (`impulseUsed`) in player snapshot. Deterministic. Analog inputs below deadzone are ignored.

### 5. Dynamical Decoupling Tech (Wave 3)
**Best skill-expression mechanic.**

**Core Loop**  
During hitstop or early tumble, rapid alternating left/right or up/down micro-inputs (direction changes within short windows) bleed residual angular velocity. Each successful alternation reduces spin and produces tight visual limb twitches. Successful sequences improve tech window or landing posture.

**Why Stick Figures**  
Twitches are pure high-frequency line motion. Stabilization is visible.

**Technical / Netcode**  
Minimal state (alternation counter + last direction, or just use existing input buffer). Deterministic. Single-direction holds do nothing.

## Merged / Selected Mechanics

### Aerodynamic Tucking (merged from Vortex Shedding + VIV Lock-In)
While airborne, if limbs are tucked (span below threshold), reduce lateral flutter amplitude and increase fall speed. If extended, allow more drift but more flutter. Pure function of current IK span. No extra state. Replaces both original ideas with a single readable system.

### Standing-Wave Ledge Hang (selected from CPG / Standing-Wave / Disclination cluster)
While hanging, free limbs are driven by a simple standing wave. Inputs modulate wavelength or phase. Pressing at peak vs node selects fast get-up vs heavy option. The wave *is* the pose. Compact state (phase + wavelength). Deterministic and highly readable on thin lines.

## Coupling Order (Critical)
1. Anisotropic Shield scaling of base KB and hitstop  
2. Whip-Chain tip-velocity impulse added to the already-scaled vector  
3. Normal DI / other modifiers  
4. Aerodynamic Tucking / Bang-Bang / Dynamical Decoupling on tumble  
5. Visual-only corrections (Ghost Limbs) never touch authoritative state

All remaining mechanics stay inside fixed-timestep deterministic simulation, keep compact rollback state, and maximize leverage of the 2px stick silhouette for both gameplay information and juice.

---
*Filtered and specified 2026-12-14 after user critique of Waves 1–3.*
