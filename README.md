# RACI-Lean

Machine-checked formalization of the restricted-access-to-conical-intersection
(RACI) mechanism of aggregation-induced emission (AIE), built in Lean 4 with
mathlib.

> **Provenance.** This formalization was produced with substantial assistance from
> a multi-agent LLM workflow: Lean code, statements and proofs were written
> predominantly by LLM agents under a scripted protocol, with the proof plan,
> statements and workflow designed by a human author. Read
> [`PROVENANCE.md`](PROVENANCE.md) before using or citing this repository — it
> documents how the development was produced, what the Lean kernel actually
> certifies, and what it does not.

> **Status.** Research code, under active development. The formalization is
> complete and machine-checked for milestones M1–M4, M1\*, M6 and the M4+
> channel-competition extension. Its scope is narrower than the chemistry it
> is intended to model; see [Limitations](#limitations).

## What is formalized

- two-state conical-intersection algebra and branching-space codimension;
- local codimension-two structure of the CI seam (implicit function theorem);
- path obstruction for torsionally restricted geometries;
- monotonicity of Landau–Zener and barrier-type nonradiative rates;
- the exact a priori AIE competition criterion;
- the Longuet–Higgins sign change (geometric phase) on a canonical loop.

## Requirements

- Lean 4 toolchain pinned in `lean-toolchain` (`leanprover/lean4:v4.17.0`);
- Lake (ships with the Lean toolchain);
- mathlib `v4.17.0`: `lake exe cache get`.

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

# print the axioms a given theorem depends on
./proofs/scripts/axioms.sh RACI.Main torsion_raci_emission_enhancement
```

Allowed axioms are the standard Lean/mathlib infrastructure:
`propext`, `Classical.choice`, `Quot.sound`.
No `sorryAx` and no custom `axiom` may appear in a final theorem.

These checks run on every push and pull request (`.github/workflows/build.yml`).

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

proofs/
  TASKS.md                task board: owner, status, audit output, commit per lemma
  API-NOTES.md            mathlib API calibration log
  scripts/                build + sorry/axiom scan, #print axioms audit
```

The per-lemma record in `proofs/TASKS.md` is the authoritative status source and
carries the commit hash and axiom-audit output for each result.

## Limitations

Summarized from [`PROVENANCE.md`](PROVENANCE.md) §5; read that file in full before
applying any theorem to a molecule.

1. **The obstruction theorem is one-dimensional.** `torsion_blocks_ci` quantifies
   over paths in a single torsional coordinate. Molecular configuration spaces are
   3N−6 dimensional and crossing access generally requires branching-space
   displacement. The lifting conditions that would connect the two are **not**
   formalized and are currently modelling assumptions.
2. **Torsion is typed as `ℝ`, not as an angle.** Periodicity and the identification
   `θ ≡ θ + 2π` are not represented.
3. **The proofs are deliberately elementary.** The contribution is precise
   statements and explicit assumptions, not proof-theoretic depth.
4. **All empirical and computational inputs are external.** Crossing geometry,
   exclusion radius `δ`, and every rate constant are supplied by the user; the
   kernel certifies only the implication from inputs to conclusion.
5. **No computational-chemistry data is included in this repository.** Molecular
   claims cannot be independently checked from this repository alone.

## Documentation

Each module begins with a docstring summarizing its content and the corresponding
part of `plan.md`. Theorem statements are written to be read directly in source;
every theorem can be inspected interactively with the Lean 4 VS Code extension.

`AGENTS.md`, `PROOFSYSTEM.md`, `plan.md`, `proofs/TASKS.md` and the module comments
are currently written in Chinese. English versions and a document explaining the
design choices behind the types and statements are in preparation.

## License

Apache-2.0, see `LICENSE`.
