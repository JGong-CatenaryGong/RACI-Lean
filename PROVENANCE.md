# Provenance and limitations

> **This file was added on 2026-09-20.** Earlier states of this repository did not
> document how the formalization was produced. The omission was an oversight on our
> part and is corrected here. Nothing in this file is retroactive: it describes the
> process as it was actually run, and the repository history is left intact so that
> the process can be audited independently.

## 1. Summary

The RACI-Lean formalization was produced with **substantial assistance from a
multi-agent LLM workflow**. Lean code, theorem statements and proofs were written
predominantly by LLM agents operating under a scripted protocol; a human author
designed the proof plan, specified the statements, and operated the workflow.

Machine checking is real and is the load-bearing part of the result: every theorem
in this repository is verified by the Lean 4 kernel, the development contains no
`sorry` placeholders and no custom axioms, and this is re-checked in continuous
integration. **What the kernel does not, and cannot, check is whether the formal
objects correspond to the chemistry.** That gap is described in §4 and §5 and is
the reason this file exists.

## 2. How this formalization was produced

### 2.1 The multi-agent proof system

The development was carried out through a multi-agent harness (internal project
name *ChemLean × DSH*, delivered as the agent preset `raci-proof`). A lead session
decomposed the proof plan (`plan.md`, milestones M1–M4, later M1\*, M6 and M4+) and
dispatched tasks to specialized worker agents.

| Role | Responsibility | Exclusive files |
|---|---|---|
| `lead` | decomposition, dispatch, acceptance, task board, commits | — |
| `prover_m1` | M1 algebraic kernel: CI discriminant, branching space, linear splitting | `RACI/TwoState.lean`, `RACI/Branching.lean` |
| `prover_m2` | M2 geometric obstruction: IVT crossing, torsional blocking | `RACI/Accessibility.lean`, `RACI/Torsion.lean` |
| `prover_m3` | M3 rate monotonicity: Landau–Zener, barrier, Lorentzian | `RACI/Rates/LandauZener.lean`, `RACI/Rates/Barrier.lean` |
| `prover_m4` | M4 composition: quantum-yield algebra, main theorems | `RACI/Jablonski.lean`, `RACI/Main.lean` |
| `api_researcher` | mathlib API calibration (`#check` probes, Loogle, source search) | `proofs/API-NOTES.md`, `proofs/probes/` |
| `verifier` | read-only acceptance: build, `sorry`/axiom scan, `#print axioms` | — (writes nothing) |

The protocol is documented in `AGENTS.md` and `PROOFSYSTEM.md` (both currently in
Chinese; English versions in preparation), and the per-lemma record — owner,
status, verification output and commit hash — is in `proofs/TASKS.md`.

### 2.2 Model

**TODO(author): confirm before publishing.** The underlying model used by the agent
harness was DeepSeek V4 Pro, per `PROOFSYSTEM.md` §9. Please confirm the exact
model and version(s) used, and whether more than one model was involved at any
stage. Do not publish this file with the placeholder in place.

### 2.3 Hygiene rules enforced during development

Taken from the project's own rules (`plan.md` §10, restated in `AGENTS.md`):

1. No `sorry` and no custom `axiom` in delivered theorems; `#print axioms` must
   report only standard mathlib infrastructure (`propext`, `Classical.choice`,
   `Quot.sound`).
2. Every physical assumption — positivity, continuity, `δ > 0`, `kr > 0` — must
   appear as an explicit premise of the theorem, never hidden inside a definition.
3. One commit per lemma, with a conventional message.
4. mathlib API names are never guessed; they are calibrated by `api_researcher`
   and logged in `proofs/API-NOTES.md`.
5. File ownership is exclusive; no two agents may write the same file.

Rule 1 and rule 2 are machine-checkable and are checked in CI (§6). Rules 3–5 are
process discipline and are evidenced by the commit history rather than enforced by
a tool.

### 2.4 What the human author did

**TODO(author): complete before publishing.** State concretely, and do not
overstate:

- which parts you specified by hand (the proof plan, the milestone structure, the
  statements, the modelling choices);
- which theorems, if any, you independently re-derived or re-read line by line
  rather than accepting from the harness;
- how many agent iterations were required, and what failed along the way;
- to what extent the manuscript text (as opposed to the Lean code) was LLM-assisted.

This section is the one reviewers will read first. An honest, specific account is
worth far more than a defensive one, and an invented one is worse than none.

## 3. What is machine-checked

| Claim | Status |
|---|---|
| Every theorem and lemma type-checks under Lean 4 | verified by kernel, re-run in CI |
| No `sorry` / `sorryAx` anywhere in `RACI/` | verified by `proofs/scripts/check.sh --strict` |
| No custom `axiom`; dependencies only `propext`, `Classical.choice`, `Quot.sound` | verified by `proofs/scripts/axioms.sh` |
| Toolchain pinned (`lean-toolchain`: `leanprover/lean4:v4.17.0`, mathlib `v4.17.0`) | reproducible |

Milestones M1–M4, M1\*, M6 and the M4+ channel-competition extension are marked
complete in `proofs/TASKS.md`, each with a commit hash and an axiom-audit record.

## 4. What is NOT machine-checked

These are the assumptions and external inputs on which any application of the
formalization depends. **None of them is certified by the Lean kernel.**

1. **The configuration space is one-dimensional.** The whole development is
   instantiated over `TwoState ℝ`: the nuclear configuration space is a single real
   coordinate, and the torsional coordinate is typed as `ℝ`, not as an angle. See
   §5.1.
2. **The conical-intersection set is assumed to lie at a single point** of that
   coordinate (`conicalSet M ⊆ {θ | θ = 0}` in `torsion_blocks_ci`).
3. **The aggregate-allowed set is assumed, not derived.** `Allowed δ = {θ | δ ≤ |θ|}`
   is a hypothesis supplied to the theorem.
4. **Empirical and computational inputs are external.** For any molecular instance,
   the crossing geometry, the exclusion radius `δ`, and the rate constants
   `k_CI,sol`, `k_CI,agg`, `kr,sol`, `kr,agg` are supplied by the user. The kernel
   verifies only the implication from those inputs to the conclusion.
5. **The kinetic theorems are conditional.** They prove statements of the form
   "if these rates and this geometry, then this yield ordering". They prove nothing
   about any actual molecule.

## 5. Known limitations

### 5.1 The obstruction theorem is one-dimensional

`torsion_blocks_ci` (`RACI/Torsion.lean`) quantifies over continuous paths
`γ : ℝ → ℝ` in a **single** torsional coordinate. The configuration space of a
molecule such as tetraphenylethylene is 3N−6 dimensional, and reaching the
S1/S0 crossing in general requires displacement along the branching space, not
torsion alone.

Restriction to one coordinate *can* obstruct a multidimensional path, so the two
descriptions are not necessarily inconsistent — but establishing that requires
showing that every relevant CI geometry lies inside the excluded torsional region,
and that the aggregate-allowed configuration space is contained in `|q| ≥ δ`.
**Neither is formalized here.** The one-dimensional result should therefore be read
as a statement about a one-dimensional model of the molecule, not as a theorem
about the molecule.

Relatedly, `δ`-insensitivity is established only *within* the one-dimensional model
and does not bear on the multidimensional lifting question.

### 5.2 Torsion is modelled as a real number, not an angle

The torsional coordinate carries type `ℝ`; periodicity, branch cuts and the
identification `θ ≡ θ + 2π` are not represented. This is a simplification, not an
oversight in the proofs: the proofs are valid about the objects as declared. It does
mean the objects are coarser than the chemistry they are intended to model.

### 5.3 The proofs are deliberately elementary

Most proofs are short and combine standard inequalities, continuity facts and
`linarith`/`ring_nf`. The value of the development lies in the **statements** being
precise and the assumptions being explicit, not in proof-theoretic depth. The
formalization does not yet cover:

- multidimensional configuration spaces and a lifting theorem (§5.1);
- open-system or non-Markovian kinetics;
- more than two electronic states (intersystem crossing, triplets);
- explicit nuclear dynamics;
- population-level kinetics with detection limits and finite time resolution.

### 5.4 No computational-chemistry data in this repository

At the time of writing this repository contains **only** the Lean development and
its build and audit scripts. The quantum-chemical inputs and outputs, optimized
geometries, scan trajectories and crystallographic files that any molecular
instance depends on are **not** included here. Until they are deposited, no
molecular claim resting on this repository can be independently checked.

**TODO(author):** deposit the computational data (ORCA inputs/outputs, geometries,
scan trajectories, CIF files, analysis scripts), attach a persistent identifier
(Zenodo DOI), and link it from this file.

### 5.5 Documentation is incomplete and partly in Chinese

`AGENTS.md`, `PROOFSYSTEM.md`, `plan.md`, `proofs/TASKS.md` and the Lean module
comments are written in Chinese. There is no document explaining **why** the types,
structures and theorem statements were chosen in the way they were. Both are being
addressed; until they are, the design rationale is only recoverable from the commit
history.

## 6. How to audit this repository

```bash
lake exe cache get
lake build                            # must succeed
./proofs/scripts/check.sh --strict    # no sorry, no custom axiom
./proofs/scripts/axioms.sh RACI.Main torsion_raci_emission_enhancement
#   expected: [propext, Classical.choice, Quot.sound]
```

The same three checks run on every push and pull request via
`.github/workflows/build.yml`.

## 7. Changelog

- **2026-09-20** — Added this file. Made the role of the agent workflow explicit;
  documented the one-dimensional scope of the obstruction theorem (§5.1), the
  real-valued torsional coordinate (§5.2), the elementary character of the proofs
  (§5.3), the absence of computational data (§5.4) and the state of the
  documentation (§5.5). No Lean source file was modified; the mathematical content
  of the repository is unchanged by this addition.

## 8. Related artefacts

**TODO(author):** record here, once decided, the status and location of any
preprint or manuscript associated with this repository, and the disclosure made in
each.
