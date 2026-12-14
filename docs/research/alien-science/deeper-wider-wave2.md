# Alien Science Protocol — Deeper & Wider Wave 2

**Stick-Figure Melee Platform Fighter**

Expansion of the original sampling protocol. New atoms from materials science, optics, chaos theory, evolutionary systems, and acoustics. Scored on Coherence C (≥8) and Cognitive Availability A (≤3).

## Additional Alien Atoms

### Materials Science
13. **Hysteresis in shape-memory alloys** — Path-dependent deformation; material returns along a different curve than the loading path.
14. **Viscoelastic creep and relaxation** — Time-dependent strain under constant stress.
15. **Fracture mechanics (K_I)** — Stress intensity factor; crack propagates once threshold exceeded.

### Optics
16. **Speckle pattern interference** — Coherent illumination of rough surface produces high-frequency intensity fluctuations encoding micro-position.
17. **Thin-film interference / photonic bandgaps** — Wavelength-selective reflection; certain frequencies forbidden.
18. **Diffraction-limited resolution** — Feature size limited by wavelength.

### Chaos / Nonlinear Dynamics
19. **Strange attractors** — Deterministic non-repeating bounded trajectories.
20. **Sensitive dependence on initial conditions** — Positive Lyapunov exponent; nearby trajectories diverge exponentially.

### Evolutionary / Biological Systems
21. **Fitness landscape and local optima** — Gradient ascent can trap in suboptimal peaks.
22. **Red Queen dynamics** — Continuous co-evolution; fixed strategies eventually lose.

### Acoustics
23. **Standing waves and nodes** — Fixed zero-amplitude points on vibrating medium.
24. **Doppler shift** — Frequency change proportional to radial velocity.

## New Recombinations

### A. Speckle Micro-DI
Domain: Knockback Vector Scaling + Silhouette Readability
Aliens: Speckle interference + radius of gyration
During hitstop, treat limbs as rough surface under virtual coherent light. Speckle intensity gradient modulates DI, granting sub-pixel adjustments when limb is fully extended.
**C=9 A=1 Pass**

### B. Tempo Bandgap Shield
Domain: Hitstop + Collision Priority
Aliens: Photonic bandgap + PLL
Shield reflects attacks whose wind-up tempo falls inside a forbidden band defined by defender internal phase. Band edges visible as color pulse on limbs.
**C=8 A=2 Pass**

### C. Hysteretic Limb Memory
Domain: IK Limb Articulation + Edge Collision
Aliens: Shape-memory hysteresis + tendon elasticity
Limb stores last three IK target histories. On recovery, prefers reverse-path return (hysteresis loop) over shortest geometric path. Visible memory poses.
**C=9 A=2 Pass**

### D. Attractor Recovery
Domain: Knockback Vector Scaling + Rollback Snapshotting
Aliens: Strange attractors + sensitive dependence
While tumbling, velocity gently pulled toward low-dimensional attractor parameterized by percent. DI inputs select basins. Deterministic; visual flailing is attractor projection.
**C=8 A=1 Pass**

### E. Standing-Wave Ledge Hang
Domain: Edge Collision + Silhouette
Aliens: Standing waves + CPG
Free limbs form standing wave with nodes at hands. Input modulates wavelength; specific windows unlock faster options. Pose is the wave.
**C=9 A=2 Pass**

### F. Doppler Attack Timing
Domain: Hitstop + Knockback Vector Scaling
Aliens: Doppler shift + rhythmic entrainment
Relative velocity Doppler-shifts perceived wind-up frequency. Match to defender phase grants +1 active frame or reduced endlag. Color shift on attacking limb.
**C=8 A=3 Pass**

## Top Survivors (C - A)
1. Speckle Micro-DI (8)
2. Attractor Recovery (7)
3. Hysteretic Limb Memory (7)
4. Standing-Wave Ledge Hang (7)
5. Tempo Bandgap Shield (6)

## Deep-Dive Notes

**Speckle Micro-DI**: Sample 3 points on longest limb during hitstop. I = cos(k · x). DI scaled by gradient. One fixed-point per limb. Fully deterministic.

**Hysteretic Limb Memory**: Ring buffer of 3 IK targets. Bias toward time-reversed buffer on recovery, decay over 8 frames. Tiny state.

**Standing-Wave Ledge Hang**: y = A sin(2πx/λ + φ). Inputs change λ/φ. Two floats. Deterministic.

Wave 2 complete. Further sampling available.
