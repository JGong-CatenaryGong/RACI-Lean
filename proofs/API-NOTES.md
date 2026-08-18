# mathlib API 校准日志

规则：

- prover 遇到不确定的 lemma 名时**不得猜测**，把问题交给 `api_researcher`。
- 每条校准记录格式：
  `## <日期> — <主题> — <校准人> — <结论>`（附 `#check` 输出、源码位置或链接）。
- `#check` 探针统一放在 `proofs/probes/`，用 `lake env lean proofs/probes/<name>.lean` 运行；
  探针文件可提交（它们也是文档）。
- 校准只针对"名字/签名"层；语句/证明改动由对应 prover 执行并在此留痕。

## 待校准清单（Sprint 0 必查；名字以当前 mathlib 为准，plan.md §10.5）

- [x] `Matrix.IsSymm` — TwoState.h_symm 字段类型（plan §2.2）— 语句编译通过，名字未变
- [x] 矩阵字面量 `!![ ... ]`（`Matrix.of`）语法与下标访问 `M 0 0`（plan §4.4）— 语句编译通过
- [x] `sq_nonneg` / `sq_eq_zero_iff` / `mul_nonneg` / `sub_eq_zero`（plan §4.1）— 见记录 10
- [x] `Real.sqrt_eq_zero_of_nonneg` / `Real.sqrt_sq_eq_abs`（plan §4.2/§4.4）— 见记录 10（前者已改名）
- [x] `LinearMap.rank_range_add_rank_ker` / `LinearMap.rank_eq_of_surjective`（plan §4.3）— 见记录 12（用 finrank 版）
- [x] `finrank ℝ (ℝ × ℝ) = 2` 相关（plan §4.3）— `finrank` 需 `open Module`（本名 `Module.finrank`）
- [x] 正交补维数（plan §4.3）— `ᗮ` = `Submodule.orthogonal`，需 `[InnerProductSpace ℝ E]`（见记录 1）
- [x] `intermediate_value_Icc` / `intermediate_value_uIcc`（plan §5.2）— 见记录 11
- [x] `exp_strictMono`（旧名 `strictMono_exp`）（plan §6.1）— **已漂移**：现名 `Real.exp_strictMono : StrictMono Real.exp`（见记录 8）
- [x] `sq_lt_sq` / `sq_lt_sq₀`（plan §6.2）— `sq_lt_sq : a ^ 2 < b ^ 2 ↔ |a| < |b|` 仍在；`sq_lt_sq₀` 不存在
- [x] `one_div_lt_one_div_of_lt` / `inv_lt_inv_of_lt`（plan §6.4）— 两个都在（签名见记录 8）
- [x] `csInf` 特征引理（plan §7.3）— 见记录 15（用 `le_csInf` + `csInf_le` + `le_antisymm`）
- [x] `sInf (Set ℝ)` 记号与 `(fun θ => |θ|) '' allowed`（plan §7.3）— 语句编译通过

## 校准记录

## 2026-08-19 — Sprint 0 语句校准 — lead — 结论见下

（探针：`proofs/probes/sprint0-calibration.lean`；`lake build` 已全绿）

1. **`finrank` 需 `open Module`**。`finrank` 本名 `Module.finrank`，不在根命名空间；
   `#check Module.finrank` → `(R M) [Semiring R] [AddCommMonoid M] [Module R M] : ℕ`。
   `RACI/Branching.lean` 已加 `open Module`。

2. **正交补记号 `ᗮ` = `Submodule.orthogonal`**，签名
   `{𝕜 E} [RCLike 𝕜] [NormedAddCommGroup E] [InnerProductSpace 𝕜 E] (K : Submodule 𝕜 E) : Submodule 𝕜 E`。
   需要 `[InnerProductSpace ℝ E]`（`InnerProductSpace` 不提供 `NormedAddCommGroup`，需单独给）。

3. **M1.3 实例菱形**：`[NormedSpace ℝ X]` 与 `[InnerProductSpace ℝ X]` 并存会得到两个
   `Module ℝ X` 实例，`LinearMap.ker` 的 `SemilinearMapClass` 合成失败
   （"failed to synthesize SemilinearMapClass"）。解法（已落 Branching.lean）：
   用独立类型变量 `{Y} [NormedAddCommGroup Y] [InnerProductSpace ℝ Y]`，
   范数结构由 `InnerProductSpace.toNormedSpace` 唯一派生。

4. **`LinearMap.ker F`（`F : X →L[ℝ] (ℝ × ℝ)`）隐式强制可用**（结果 `Submodule ℝ X`）；
   但 `F.ker` 字段记法无效（"invalid field notation"）。

5. **Lake 5.0.0 TOML 格式**（`lakefile.toml`）：不再用 `[package]` 段；顶层 `name`/`version`；
   `[[require]]` 用 `scope = "leanprover-community"`（`git = "..."` 已废弃），报错
   "missing required key: name"。见 `lakefile.toml`。

6. **语句骨架缺失 `variable` 声明**：`Accessibility.lean`、`Branching.lean` 原样使用 `X`
   但未声明（`variable {X : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]`），已补齐。

7. **mathlib 缓存**：`lake exe cache get` 从 CDN（`lakecache.blob.core.windows.net/mathlib4` 等）
   下载 6296 个 olean 文件成功；ProofWidgets 云 release 走 GitHub（`releaseRepo`），
   沙箱内需 ghproxy 代理 + 拉取 release tag（`v0.0.52`）方可完成（见 `proofs/scripts/bootstrap-mathlib.py`）。

## 2026-08-19 — M3 证明层 API（Sprint 1 前） — lead — 结论见下

8. **`exp_strictMono` 已漂移**（plan §6.1 名字过时）。mathlib v4.17.0：
   - `#check Real.exp_strictMono` → `Real.exp_strictMono : StrictMono Real.exp` ✓
   - `#check Real.exp_lt_exp` → `Real.exp_lt_exp {x y : ℝ} : Real.exp x < Real.exp y ↔ x < y` ✓
   - `exp_strictMono` / `strictMono_exp` 均不存在。
   M3.1 用 `Real.exp_strictMono`（或 `Real.exp_lt_exp.mpr`）。
9. **M3 其它**：`mul_lt_mul_of_pos_left (bc : b < c) (a0 : 0 < a) : a * b < a * c` ✓；
   `neg_lt_neg : a < b → -b < -a` ✓；
   `sq_lt_sq {α} [LinearOrderedRing α] {a b} : a ^ 2 < b ^ 2 ↔ |a| < |b|` ✓（`sq_lt_sq₀` 不存在）；
   `one_div_lt_one_div_of_lt (ha : 0 < a) (h : a < b) : 1 / b < 1 / a` ✓；
   `inv_lt_inv_of_lt (hb : 0 < b) (h : b < a) : a⁻¹ < b⁻¹` ✓；
   `Real.exp_pos` / `Real.exp_ne_zero` ✓。

## 2026-08-19 — M1.1/M1.2 证明层 API（Sprint 2） — lead — 结论见下

10. **M1.1/M1.2 用到的名字**（mathlib v4.17.0）：
    - `sq_eq_zero_iff : a ^ 2 = 0 ↔ a = 0` ✓（`sq_eq_zero` 不存在）；
    - `sq_nonneg (a : α) : 0 ≤ a ^ 2` ✓；`mul_nonneg` / `add_nonneg` / `sub_eq_zero` ✓；
    - `mul_eq_zero : a * b = 0 ↔ a = 0 ∨ b = 0` ✓；
    - `Real.sqrt_eq_zero_of_nonneg` **不存在**，正确名 `Real.sqrt_eq_zero {x : ℝ} (h : 0 ≤ x) : √x = 0 ↔ x = 0`
      （注意它本身是 iff，且非负性作为显式参数）；
    - "两个非负实数之和为零 ⇒ 各自为零" 无专用引理（`eq_zero_of_nonneg_of_nonneg_of_add_eq_zero` 不存在），
      用 `nlinarith` 完成（`sq_nonneg` + `mul_nonneg` 事实入上下文后，对 `A + B = 0` 推出 `A = 0` / `B = 0`）；
    - `Real.sqrt_sq_eq_abs` 留待 Sprint 5（M1.4）用到时再查。

## 2026-08-19 — M2 证明层 API（Sprint 3） — lead — 结论见下

11. **IVT 与矩阵连续性**（mathlib v4.17.0）：
    - `intermediate_value_uIcc (hf : ContinuousOn f (Set.uIcc a b)) : Set.uIcc (f a) (f b) ⊆ f '' Set.uIcc a b`
      ✓（无端点序前提，`exists_cross_forbidden` 用它；配 `Set.mem_uIcc : a ∈ Set.uIcc b c ↔ b ≤ a ∧ a ≤ c ∨ c ≤ a ∧ a ≤ b`）；
    - `intermediate_value_Icc (hab : a ≤ b) (hf : ContinuousOn f (Set.Icc a b)) : Set.Icc (f a) (f b) ⊆ f '' Set.Icc a b` ✓；
    - `Continuous.continuousOn : Continuous f → ContinuousOn f s` ✓；
    - 矩阵值函数连续性用 `continuous_matrix (h : ∀ i j, Continuous (fun a => f a i j)) : Continuous f` ✓
      （`continuity`/`fun_prop` 对 `!![..]` 字面量会卡在 `Fin.induction.go`，需逐分量；
      四个分量 = `continuous_id` / `continuous_const` / `continuous_const` / `continuous_neg`）；
    - 单点集成员 `Set.mem_singleton_iff : a ∈ {b} ↔ a = b`（`torsionH_conicalSet` 反向用 `simpa using hθ` 处理）；
    - `Matrix.IsSymm A : Prop`（=`Aᵀ = A`），`simp [Matrix.transpose]` 逐分量可证；`!![..]` 字面量分量可被 `simp` 求值。

## 2026-08-19 — M1.3/M1.4 证明层 API（Sprint 5） — lead — 结论见下

12. **M1.3（rank-nullity + 正交补维数）**（mathlib v4.17.0）：
    - `LinearMap.finrank_range_add_finrank_ker (f : V →ₗ[K] V₂) [FiniteDimensional K V] :
      finrank K (range f) + finrank K (ker f) = finrank K V` ✓（rank 版 `LinearMap.rank_range_add_rank_ker` 也在）；
    - `LinearMap.range_eq_top : LinearMap.range f = ⊤ ↔ Function.Surjective f` ✓；
    - `Submodule.finrank_add_finrank_orthogonal (K : Submodule 𝕜 E) [FiniteDimensional 𝕜 E] :
      finrank 𝕜 K + finrank 𝕜 Kᗮ = finrank 𝕜 E` ✓（这正是 plan 要找的正交补维数引理）；
    - `finrank_top (R M) : finrank R (⊤ : Submodule R M) = finrank R M`（根命名空间，需显式给 R M）✓；
    - `Module.finrank_prod : finrank R (M × M') = finrank R M + finrank R M'` ✓、
      `Module.finrank_self (R) : finrank R R = 1` ✓（R 为显式参数；`rw` 一次即替换全部出现）；
    - `Submodule.finrank_top`、`Module.finrank_eq_of_rank_eq` 等名以 #check 为准（前者不存在）。
    - 组合用 `omega`（finrank 是 ℕ，`nlinarith` 亦可）。
13. **M1.4（sqrt/abs）**：`Real.sqrt_mul {x} (hx : 0 ≤ x) (y) : √(x*y) = √x * √y`（y 显式、无需 y 非负前提）、
    `Real.sqrt_sq_eq_abs (x) : √(x^2) = |x|` ✓、`Real.sqrt_sq (h : 0 ≤ x) : √(x^2) = x` ✓、
    `Real.sqrt_pos : 0 < √x ↔ 0 < x` ✓、`abs_mul` / `abs_pos` ✓。
    注意：`ring_nf` 会把 `√` 内部的 `4*t^2*(gv^2+hv^2)` 展开成和式，导致 `sqrt_mul` 的 rw 失配；
    正确做法是把 sqrt 恒等式拆成独立 `have`（在乘积形式下做 rw 链），再 `rw [hdiscr, hsq]` 回代。
14. **M1.3 实例的菱形**：ℝ×ℝ 上 `[NormedSpace]`（Prod 实例）与 `[InnerProductSpace]` 的派生
    `NormedSpace` 不是同一个实例，`(LinearMap.ker Fex)ᗮ` 语句直接 elaboration 失败
    （"failed to synthesize SemilinearMapClass"）。解法：显式实例的定义域改用
    `EuclideanSpace ℝ (Fin 2)`（其范数结构由 `InnerProductSpace` 唯一派生，无竞争实例），
    `Fex v = (2·v 0, v 1)`；`cont` 字段用 `fun_prop`（`continuity` 在此 Pi 型上触发 aesop 重建 bug）。

## 2026-08-19 — M4.3–M4.5 证明层 API（Sprint 6，M1–M4 收官） — lead — 结论见下

15. **sInf 特征引理**（mathlib v4.17.0）：plan §7.3 提到的
    `csInf_eq_of_forall_ge_of_forall_gt_exists` / `sInf_eq_of_forall_ge_of_forall_gt_exists` **均不存在**。
    用双边夹逼代替：
    - `le_csInf (h₁ : s.Nonempty) (h₂ : ∀ b ∈ s, a ≤ b) : a ≤ sInf s` ✓
    - `csInf_le (h₁ : BddBelow s) (h₂ : a ∈ s) : sInf s ≤ a` ✓
    - `le_antisymm (csInf_le hbdd h0in) (le_csInf ⟨0, h0in⟩ hnonneg)` 得 `sInf s = a`。
    `accessGap_univ` 用 `0`（`abs_nonneg`、`⟨0, by simp⟩`），`accessGap_allowed` 用 `δ`
    （`le_abs_self δ` 与 `abs_of_pos hδ`）。
16. **M4.5 主定理**：`positivity` 对 `0 ≤ barrierRate A β _` 不生效（不自动展开用户定义），
    改为 `unfold barrierRate; exact mul_nonneg hA.le (le_of_lt (Real.exp_pos _))`；
    注意 `raci_emission_enhancement` 的前提顺序：第 4 个目标是 `knr_free`（= accessGap Set.univ），
    第 5 个才是 `knr_agg`（= accessGap (Allowed δ)），别写反。

## 2026-08-19 — M1\* / M6（plan §11 预览里程碑） — lead — 结论见下

17. **M1\*（隐函数定理）**（mathlib v4.17.0）：
    - `LocalHomeomorph` 已改名 **`PartialHomeomorph`**（`HasStrictFDerivAt.toPartialHomeomorph`
      `(f) {f' : E ≃L[𝕜] F} {a} [CompleteSpace E] (hf) : PartialHomeomorph E F`）；
    - 隐函数定理成套装置 **`ImplicitFunctionData`**（`Mathlib/Analysis/Calculus/Implicit.lean`）：
      字段 leftFun/leftDeriv/rightFun/rightDeriv/pt/left_has_deriv/right_has_deriv/left_range/
      right_range/isCompl_ker；配套 `toPartialHomeomorph`、`pt_mem_toPartialHomeomorph_source`、
      `toPartialHomeomorph_apply`（rfl）——M1\* 直接用它对 `(degeneracyMap, P)` 做局部 rectification；
    - 满射 CLM 右逆：`ContinuousLinearMap.exists_right_inverse_of_surjective`（需 `[FiniteDimensional 𝕜 F]`）；
    - `Submodule.disjoint_def : Disjoint p p' ↔ ∀ x ∈ p, x ∈ p' → x = 0`；`IsCompl`/`IsCompl.mk`；
      注意 `Codisjoint p q` 的目标是 sup 泛性质 `∀ y, p ≤ y → q ≤ y → ⊤ ≤ y`（不是逐元素）；
    - **`NormedAddCommGroup (Matrix (Fin 2) (Fin 2) ℝ)` 不存在**（矩阵无规范范数实例）——
      因此 `ContDiffAt ℝ 1 M.H x` 无法陈述；M1\* 的 C¹ 前提改为三个独立矩阵元元组
      `ContDiffAt ℝ 1 (fun y => (M.H y 0 0, M.H y 0 1, M.H y 1 1)) x`；
    - `ContDiffAt.hasStrictFDerivAt (hf) (hn : 1 ≤ n)`（n 类型为 `WithTop ℕ∞`）；
    - `HasFDerivAt.unique` 用于 fderiv 唯一性；`ContinuousLinearMap.hasStrictFDerivAt`。
18. **M6（Longuet-Higgins）**：
    - 三角恒等式：`Real.sin_sub`/`Real.cos_sub`/`Real.sin_sq_add_cos_sq`（**是 @[simp]，因此
      `simpa [loopH] using hgap` 直接闭合 `2*|1|*√(cos²+sin²) = 2`**）、`Real.sin_add_pi`/
      `Real.cos_add_pi`、`Real.sqrt_one`、`abs_one`、`neg_sq`；
    - 向量记号：`Fin n → α` 用单括号 `![a, b]`（双括号 `!![]` 是矩阵字面量，用于向量会卡成
      `Matrix.vecHead/vecTail` 元变量）；`Matrix.mulVec` + `Fin.sum_univ_two`（simp）逐行展开；
    - 含 `Real.sin/cos` 或除法的 def 需标 `noncomputable`（IR 检查）。
