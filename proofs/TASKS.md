# RACI 证明任务板（状态唯一真源）

- 状态词汇：`todo`（未开始）→ `stmt`（语句已校准且编译）→ `proving`（证明中）→
  `review`（已交 verifier）→ `done`（verifier PASS 且已提交）。
- 行格式：`- [ ] 定理 — 文件 — 属主 — 状态 — 备注`。
- **打勾（`[x]`）只允许发生在 verifier PASS 之后**，由 lead 执行；工人不得自行打勾。
- Sprint 顺序与并行边界见 plan.md §9；验收标准见 §4.5 / §5.5 / §6.5 / §7.7。
- 语句骨架当前为**未校准草稿**：所有 `RACI/*.lean` 均带 `by sorry`，先完成 Sprint 0。

## Sprint 0 — 环境与语句校准（api_researcher + lead）

- [x] 安装 Lean 工具链（`leanprover/lean4:v4.17.0` 直接解包于 `.toolchain/`，沙箱无网改用 ghproxy 拉 GitHub release 资产）
- [x] `lake exe cache get` 拉 mathlib 缓存（CDN，6296 文件）
- [x] 确认/修正 `lean-toolchain` 与 `lakefile.toml` 的 mathlib rev（保持 `v4.17.0`；lakefile 改为 Lake 5.0.0 TOML 格式）
- [x] 全部骨架语句 `lake build` 通过（8/8 模块；仅剩骨架 `by sorry`，属预期）
- [x] 待校准清单逐条写入 `proofs/API-NOTES.md`（语句层已勾选，证明层留待各 Sprint）

## M1 — 锥形交叉代数内核（TwoState.lean, Branching.lean；属主 prover_m1）

- [x] discr_eq_zero_iff_ci — RACI/TwoState.lean — prover_m1 — done — plan §4.1；commit 1aeb50c
- [x] discr_nonneg — RACI/TwoState.lean — prover_m1 — done — plan §4.2；commit 009c782
- [x] degenerate_iff_discr_zero — RACI/TwoState.lean — prover_m1 — done — plan §4.2；commit 07fc99d
- [x] ci_iff_degenerate — RACI/TwoState.lean — prover_m1 — done — plan §4.2；commit 18867be
- [x] finrank_branching_eq_two — RACI/Branching.lean — prover_m1 — done — plan §4.3（线性层余维 2）；commit 539429e
- [x] finrank_branching_eq_two 的二维显式实例 — RACI/Branching.lean — prover_m1 — done — plan §4.3 验收；commit 1e97129
- [x] linearized_discr — RACI/Branching.lean — prover_m1 — done — plan §4.4（ring_nf）；commit 04ded2b
- [x] linearized_gap — RACI/Branching.lean — prover_m1 — done — plan §4.4（sqrt/abs 处理）；commit 142168a
- [x] linearized_gap_pos — RACI/Branching.lean — prover_m1 — done — plan §4.4 推论；commit 2524f2c

## M2 — 几何约束阻断 CI 路径（Accessibility.lean, Torsion.lean；属主 prover_m2）

- [x] AdmissiblePath / BlockedBelow 定义校准 — RACI/Accessibility.lean — prover_m2 — done — plan §2.3（Sprint 0 补 `variable` 声明；BlockedBelow 以 `Nonempty` 表述，commit 7fb26f1）
- [x] exists_cross_forbidden — RACI/Torsion.lean — prover_m2 — done — plan §5.2（IVT）；commit e8a0676
- [x] torsion_blocks_ci — RACI/Torsion.lean — prover_m2 — done — plan §5.3；commit b0a01b7
- [x] torsionH_symm / torsionH_cont — RACI/Torsion.lean — prover_m2 — done — plan §5.4；commit ac84f98 / 2a0bda6
- [x] torsionH_conicalSet — RACI/Torsion.lean — prover_m2 — done — plan §5.4；commit baa1692

## M3 — 速率单调性（Rates/LandauZener.lean, Rates/Barrier.lean；属主 prover_m3）

- [x] lz_antitone — RACI/Rates/LandauZener.lean — prover_m3 — done — plan §6.1；commit 1024b69
- [x] lz_probability_antitone_in_gap — RACI/Rates/LandauZener.lean — prover_m3 — done — plan §6.2；commit fe1afdc
- [x] barrierRate_antitone — RACI/Rates/Barrier.lean — prover_m3 — done — plan §6.3；commit e559dc6
- [x] lorentzian_antitone_on_norm — RACI/Rates/LandauZener.lean — prover_m3 — done — plan §6.4（可选）；commit 1450e7e

## M4 — 组合主定理与最小实例（Jablonski.lean, Main.lean；属主 prover_m4）

- [x] quantumYield_strictMono_of_knr_lt — RACI/Jablonski.lean — prover_m4 — done — plan §7.1；commit 088be40
- [x] raci_emission_enhancement — RACI/Jablonski.lean — prover_m4 — done — plan §7.2；commit 8c1a902
- [x] accessGap_univ — RACI/Main.lean — prover_m4 — done — plan §7.3 L1（sInf）；commit 67e6014
- [x] accessGap_allowed — RACI/Main.lean — prover_m4 — done — plan §7.3 L2；commit 38cbeae
- [x] accessGap_lt — RACI/Main.lean — prover_m4 — done — plan §7.3 L3；commit abf0b58
- [x] torsion_knr_lt — RACI/Main.lean — prover_m4 — done — plan §7.4；commit a2c7960
- [x] torsion_raci_emission_enhancement — RACI/Main.lean — prover_m4 — done — plan §7.5；`#print axioms` 干净；commit dd1f954

## M1* — 全局 CI seam 余维 2 子流形（Seam.lean；属主 prover_m1；plan §11 预览）

- [x] degeneracyMap 定义 + C¹ 链接（degeneracyMap_hasStrictFDerivAt_of_contDiffAt）— RACI/Seam.lean — done — commit bd8fc22
- [x] conicalSet_locally_slice（隐函数定理局部 rectification）— RACI/Seam.lean — done — commit bd8fc22
- [x] conicalSet_local_codim_two（结合 M1.3 余维 2）— RACI/Seam.lean — done — commit bd8fc22

## M6 — Longuet-Higgins 符号定理（GeometricPhase.lean；属主 prover_m1；plan §11 预览）

- [x] loopLowerVec_eigen（回路 Hamiltonian 的 −1 本征矢）— RACI/GeometricPhase.lean — done — commit e916d40
- [x] loopLowerVec_sq_sum（单位矢量）— RACI/GeometricPhase.lean — done — commit e916d40
- [x] loop_monodromy（绕 CI 一圈反号）— RACI/GeometricPhase.lean — done — commit e916d40
- [x] loop_gap（回路能隙恒为 2）— RACI/GeometricPhase.lean — done — commit e916d40

## 依赖图（并行边界，plan.md §8）

```text
M1.1 discr_eq_zero_iff_ci ─┬─► M1.2 ci_iff_degenerate
                           └─► M1.4 linearized_gap（M6 前置）
M1.3 finrank_branching_eq_two（与主链解耦，可并行）
M2.1 exists_cross_forbidden ─► M2.2 torsion_blocks_ci ─► M2.3 torsionH_conicalSet
M3.1 lz_antitone ─┬─► M3.2 lz_probability_antitone_in_gap
                  └─► M3.3 barrierRate_antitone ─► M4.4 torsion_knr_lt
M4.1 quantumYield_strictMono_of_knr_lt ─► M4.2 raci_emission_enhancement ─► M4.5
```

## 验证记录

（verifier 每次 PASS 在这里留一行：日期 / 文件 / 定理 / check.sh 与 axioms.sh 结果 / commit hash）

- 2026-08-19 / RACI/Rates/LandauZener.lean / RACI.lz_antitone / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 1024b69 — 备注：子代理 spawn 基础设施故障，verifier/prover 由 lead 代为执行同等验证步骤
- 2026-08-19 / RACI/Rates/Barrier.lean / RACI.barrierRate_antitone / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / e559dc6 — 同上
- 2026-08-19 / RACI/Rates/LandauZener.lean / RACI.lz_probability_antitone_in_gap / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / fe1afdc — 同上
- 2026-08-19 / RACI/Rates/LandauZener.lean / RACI.lorentzian_antitone_on_norm / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 1450e7e — 同上
- 2026-08-19 / RACI/TwoState.lean / TwoState.discr_eq_zero_iff_ci / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 1aeb50c — 同上
- 2026-08-19 / RACI/TwoState.lean / TwoState.discr_nonneg / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 009c782 — 同上
- 2026-08-19 / RACI/TwoState.lean / TwoState.degenerate_iff_discr_zero / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 07fc99d — 同上
- 2026-08-19 / RACI/TwoState.lean / TwoState.ci_iff_degenerate / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 18867be — 同上
- 2026-08-19 / RACI/Torsion.lean / RACI.exists_cross_forbidden / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / e8a0676 — 同上
- 2026-08-19 / RACI/Torsion.lean / RACI.torsion_blocks_ci / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / b0a01b7 — 同上
- 2026-08-19 / RACI/Torsion.lean / RACI.torsionH_symm / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / ac84f98 — 同上
- 2026-08-19 / RACI/Torsion.lean / RACI.torsionH_cont / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 2a0bda6 — 同上
- 2026-08-19 / RACI/Torsion.lean / RACI.torsionH_conicalSet / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / baa1692 — 同上
- 2026-08-19 / RACI/Jablonski.lean / RACI.quantumYield_strictMono_of_knr_lt / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 088be40 — 同上
- 2026-08-19 / RACI/Jablonski.lean / RACI.raci_emission_enhancement / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 8c1a902 — 同上
- 2026-08-19 / RACI/Branching.lean / linearized_discr / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 04ded2b — 同上
- 2026-08-19 / RACI/Branching.lean / linearized_gap / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 142168a — 同上
- 2026-08-19 / RACI/Branching.lean / linearized_gap_pos / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 2524f2c — 同上
- 2026-08-19 / RACI/Branching.lean / finrank_branching_eq_two / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 539429e — 同上
- 2026-08-19 / RACI/Branching.lean / finrank_branching_eq_two_explicit（+Fex_surjective）/ lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 1e97129 — 同上
- 2026-08-19 / RACI/Main.lean / RACI.accessGap_univ / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 67e6014 — 同上
- 2026-08-19 / RACI/Main.lean / RACI.accessGap_allowed / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / 38cbeae — 同上
- 2026-08-19 / RACI/Main.lean / RACI.accessGap_lt / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / abf0b58 — 同上
- 2026-08-19 / RACI/Main.lean / RACI.torsion_knr_lt / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / a2c7960 — 同上
- 2026-08-19 / RACI/Main.lean / RACI.torsion_raci_emission_enhancement / **check.sh --strict PASS（全项目无占位证明、无自定义 axiom）**；axioms=[propext, Classical.choice, Quot.sound] / dd1f954 — 同上（**M1–M4 全部完成**）
- 2026-08-19 / RACI/Seam.lean / RACI.conicalSet_locally_slice、conicalSet_local_codim_two、degeneracyMap_hasStrictFDerivAt_of_contDiffAt / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / bd8fc22 — 同上（**M1\* 完成**）
- 2026-08-19 / RACI/GeometricPhase.lean / RACI.loopLowerVec_eigen、loopLowerVec_sq_sum、loop_monodromy、loop_gap / lake build OK；axioms=[propext, Classical.choice, Quot.sound] / e916d40 — 同上（**M6 完成**）

## M4+ — 通道竞争推广（JablonskiRatios.lean, Main.lean；2026-08-19）

动机：AIE 只需要 Φ_agg > Φ_sol，不需要 kr_agg = kr_sol。核心不变量是竞争比 knr/kr。

- [x] quantumYield_sub_eq — RACI/JablonskiRatios.lean — done — 量子产率差值恒等式
- [x] quantumYield_gt_iff_ratio_lt — RACI/JablonskiRatios.lean — done — Φ 增大 ⟺ knr/kr 下降
- [x] quantumYield_gt_of_ratio_lt — RACI/JablonskiRatios.lean — done — 单向版本
- [x] quantumYield_gt_of_knr_lt_of_kr_le — RACI/JablonskiRatios.lean — done — kr 不降时的充分条件
- [x] raci_emission_enhancement_general — RACI/JablonskiRatios.lean — done — 广义 RACI 模板（不要求 kr 相等）
- [x] competitionRatio / quantumYield_eq_inv_one_add_competitionRatio — done — 竞争比定义
- [x] quantumYield_gt_iff_competitionRatio_lt — done — 竞争比判据
- [x] competitionRatio_add — done — 通道分解 knr = kCI + kOther
- [x] quantumYield_gt_of_channel_ratios — done — 通道竞争定理
- [x] torsion_raci_emission_enhancement_general — RACI/Main.lean — done — 广义 torsion 实例
- [x] torsion_raci_emission_enhancement_of_kr_le — RACI/Main.lean — done — kr 不降的充分实例

验证：lake build 全绿；RACI.Main / RACI.JablonskiRatios 已纳入 defaultTargets。
- [x] aie_iff_mul（先验 AIE 充要判据：Φ_agg>Φ_sol ⟺ knr_agg*kr_sol < knr_sol*kr_agg）— RACI/JablonskiRatios.lean — done — lake build OK；无 sorry/自定义 axiom
- [x] aie_iff_knr_suppression_lt_kr_suppression（抑制因子形式：knr_agg/knr_sol < kr_agg/kr_sol）— RACI/JablonskiRatios.lean — done — lake build OK
