# mathlib API 校准日志

规则：

- prover 遇到不确定的 lemma 名时**不得猜测**，把问题交给 `api_researcher`。
- 每条校准记录格式：
  `## <日期> — <主题> — <校准人> — <结论>`（附 `#check` 输出、源码位置或链接）。
- `#check` 探针统一放在 `proofs/probes/`，用 `lake env lean proofs/probes/<name>.lean` 运行；
  探针文件可提交（它们也是文档）。
- 校准只针对"名字/签名"层；语句/证明改动由对应 prover 执行并在此留痕。

## 待校准清单（Sprint 0 必查；名字以当前 mathlib 为准，plan.md §10.5）

- [ ] `Matrix.IsSymm` — TwoState.h_symm 字段类型（plan §2.2）
- [ ] 矩阵字面量 `!![ ... ]`（`Matrix.of`）语法与下标访问 `M 0 0`（plan §4.4）
- [ ] `sq_nonneg` / `sq_eq_zero_iff` / `mul_nonneg` / `sub_eq_zero`（plan §4.1）
- [ ] `Real.sqrt_eq_zero_of_nonneg` / `Real.sqrt_sq_eq_abs`（plan §4.2/§4.4）
- [ ] `LinearMap.rank_range_add_rank_ker` / `LinearMap.rank_eq_of_surjective`（plan §4.3）
- [ ] `finrank ℝ (ℝ × ℝ) = 2` 相关：`finrank_prod` / `finrank_self`（plan §4.3）
- [ ] 正交补维数：`finrank_add_finrank_orthogonal` / `Submodule.finrank_add_finrank_orthogonal`（plan §4.3）
- [ ] `intermediate_value_Icc` / `intermediate_value_uIcc`（plan §5.2）
- [ ] `exp_strictMono`（旧名 `strictMono_exp`）（plan §6.1）
- [ ] `sq_lt_sq` / `sq_lt_sq₀`（plan §6.2）
- [ ] `one_div_lt_one_div_of_lt` / `inv_lt_inv_of_lt`（plan §6.4）
- [ ] `csInf` 特征引理：`csInf_le` / `le_csInf` / `csInf_eq_of_forall_ge_of_forall_gt_exists`（plan §7.3）
- [ ] `sInf (Set ℝ)` 记号与 `(fun θ => |θ|) '' allowed`（plan §7.3）

## 校准记录

（暂无 — Sprint 0 从这里开始；格式见上）
