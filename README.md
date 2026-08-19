# RACI-Lean

Machine-checked formalization of the restricted-access-to-conical-intersection
(RACI) mechanism of aggregation-induced emission (AIE), built in Lean 4 with
mathlib.

The current development includes:

- two-state conical-intersection algebra and branching-space codimension;
- local codimension-two structure of the CI seam (implicit function theorem);
- path obstruction for torsionally restricted geometries;
- monotonicity of Landau–Zener and barrier-type nonradiative rates;
- the exact a priori AIE competition criterion;
- the Longuet–Higgins sign change (geometric phase) on a canonical loop.

## Requirements

- Lean 4 toolchain pinned in `lean-toolchain`;
- Lake (ships with the Lean toolchain);
- mathlib cache: `lake exe cache get`.

## Build

```bash
lake build
```

## Proof hygiene

```bash
# build everything + scan for sorry/custom axioms (non-fatal by default)
./proofs/scripts/check.sh

# strict: any sorry or custom axiom fails the check
./proofs/scripts/check.sh --strict

# print axioms used by a theorem
./proofs/scripts/axioms.sh RACI.Main torsion_raci_emission_enhancement
```

Allowed axioms are the standard Lean/mathlib infrastructure:
`propext`, `Classical.choice`, `Quot.sound`.
No `sorryAx` and no custom `axiom` may appear in a final theorem.

## Layout

```text
RACI/
  TwoState.lean           CI discriminant and eigenvalue algebra
  Branching.lean          branching space, codimension, linear splitting
  Seam.lean               local codimension-two seam
  Accessibility.lean      admissible paths and blocked paths
  Torsion.lean            torsional obstruction theorem
  Rates/Barrier.lean      barrier-rate monotonicity
  Rates/LandauZener.lean  Landau–Zener and Lorentzian monotonicity
  Jablonski.lean          quantum yield monotonicity (equal-kr case)
  JablonskiRatios.lean    competition ratio and a priori AIE criterion
  Main.lean               RACI template and torsion instance
  GeometricPhase.lean     Longuet–Higgins sign change
```

## Documentation

Each module begins with a docstring summarizing its content and the
corresponding part of `plan.md`. Theorem statements are written to be
read directly in source; every theorem can be inspected interactively with
the Lean 4 VS Code extension.

## License

Apache-2.0, see `LICENSE`.
