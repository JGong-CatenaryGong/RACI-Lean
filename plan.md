# RACI-Lean 证明计划（M1–M4）

> 项目：把 “Restricted Access to Conical Intersection（RACI）⇒ 聚集诱导发射增强” 变成一个机器可检查的定理。
> 阶段范围：M1–M4（基础设施 + 第一个最小非平凡实例）。
> 目标系统：Lean 4 + mathlib + PhysLib（先落在 PhysLibAlpha）。
> 状态：证明计划，尚未实现。
> 更新时间：2026-08。

---

## 1. 总体目标与边界

### 1.1 项目总目标

在一个明确的非绝热模型类中，形式化并证明：

> 若自由相（溶液）存在一条能量上可到达 S1/S0 锥形交叉（CI）的路径，而受限相（聚集态）的几何约束切断了这条路径，且辐射速率近似不变，则 CI 介导的无辐射速率下降，量子产率上升。

这就是形式化版本的 RACI 机制（文献依据见第 12 节）。

### 1.2 M1–M4 的交付物

| 里程碑 | 内容 | 交付物 |
|---|---|---|
| M1 | 2×2 实对称 Hamiltonian 的 CI 代数 | `TwoState.lean`、`Branching.lean` |
| M2 | 几何约束阻断 CI 路径 | `Accessibility.lean`、`Torsion.lean` |
| M3 | 无辐射速率的单调性引理 | `Rates/LandauZener.lean`、`Rates/Barrier.lean` |
| M4 | 主定理组合 + 第一个最小实例 | `Jablonski.lean`、`Main.lean` |

### 1.3 明确不做（M1–M4 内）

- 不引入任何 ab initio / 电子结构数值（那是 M5）。
- 不证明全局 CI seam 是余维 2 的光滑子流形（那是 M1*，需要反函数定理）。
- 不引入隧穿、波包动力学、表面跳跃算法（那是 M6+）。
- 不允许 `axiom` / `sorry` 出现在最终定理的依赖中。

---

## 2. 形式化系统设计

### 2.1 不造新内核，在 Lean 中做嵌入理论

本项目定义的是 **PhysLib 里的一个垂直理论**，不是独立语言。Lean 负责语法、类型检查、证明检查；mathlib 提供分析、线性代数、拓扑；PhysLib 提供物理对象的组织方式与社区审查流程。

### 2.2 全局基础定义

```lean
import Mathlib

variable {X : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]

/-- 两态绝热 Hamiltonian（核构型空间 X 上的 2×2 实对称矩阵族） -/
structure TwoState (X : Type*) where
  H : X → Matrix (Fin 2) (Fin 2) ℝ
  h_symm : ∀ x, Matrix.IsSymm (H x)
  h_cont : Continuous H

namespace TwoState

/-- 矩阵元记号：a = H00, b = H01, d = H11 -/
def a (M : TwoState X) (x : X) : ℝ := M.H x 0 0
def b (M : TwoState X) (x : X) : ℝ := M.H x 0 1
def d (M : TwoState X) (x : X) : ℝ := M.H x 1 1

/-- 简并判别式：(a-d)^2 + 4 b^2 -/
def discr (M : TwoState X) (x : X) : ℝ :=
  (a M x - d M x) ^ 2 + 4 * (b M x) ^ 2

/-- 锥形交叉集合（2×2 实对称矩阵的两个等价简并条件） -/
def conicalSet (M : TwoState X) : Set X :=
  {x | a M x = d M x ∧ b M x = 0}

def conicalSet' (M : TwoState X) : Set X :=
  {x | discr M x = 0}

/-- 2×2 实对称矩阵的两个本征值（判别式形式） -/
noncomputable def eigenRoots (M : TwoState X) (x : X) : ℝ × ℝ :=
  (((a M x + d M x) + Real.sqrt (discr M x)) / 2,
   ((a M x + d M x) - Real.sqrt (discr M x)) / 2)

end TwoState
```

说明：M1 阶段**不使用** `Matrix.eigenvalues`，手写 `Fin 2` 坐标可以避免矩阵本征值的 API 摩擦。`eigenRoots` 对本里程碑是足够严格的定义（两个根由判别式显式给出）。

### 2.3 路径与速率基础定义（M2–M4 使用）

```lean
namespace RACI

/-- 从 Franck-Condon 区域到 CI 的可容许连续路径 -/
structure AdmissiblePath {X : Type*} [NormedAddCommGroup X] [NormedSpace ℝ X]
    (M : TwoState X) (allowed : Set X) (ε : ℝ) where
  path : ℝ → X
  cont : Continuous path
  starts_fc : path 0 ∈ FC            -- 需要在使用处给出 FC 的具体定义
  ends_ci : path 1 ∈ TwoState.conicalSet M
  stays_allowed : ∀ t, path t ∈ allowed
  below_energy : ∀ t, M.H (path t) 0 0 ≤ ε

/-- 在能量 ε 以下不存在可容许 CI 通道 -/
def BlockedBelow (M : TwoState X) (allowed : Set X) (ε : ℝ) : Prop :=
  ¬ ∃ A : AdmissiblePath M allowed ε, True

/-- 量子产率 -/
noncomputable def quantumYield (kr knr : ℝ) : ℝ :=
  kr / (kr + knr)

/-- 势垒型无辐射速率：k_nr = A exp(-β B) -/
noncomputable def barrierRate (A β B : ℝ) : ℝ :=
  A * Real.exp (-(β * B))

end RACI
```

### 2.4 证明纪律

- 每个文件的定理在实现前先写 statement，再用 `#check` 校准 mathlib API。
- 每个 milestone 结束后运行 `#print axioms <theorem>`。
- 允许出现的公理只限于 mathlib 常规基础设施（`propext`、`Classical.choice`、`Quot.sound` 等）；**禁止自定义 `axiom`**。
- 所有物理近似必须作为显式假设出现在定理前提中，不得隐藏在定义里。

---

## 3. 文件布局与依赖

```text
ChemLean/
  plan.md
  RACI/
    TwoState.lean          -- M1：TwoState、conicalSet、discr、eigenRoots
    Branching.lean         -- M1：branching space、余维 2、线性劈裂
    Accessibility.lean     -- M2：AdmissiblePath、BlockedBelow
    Torsion.lean           -- M2：torsion 实例与路径阻断定理
    Rates/
      LandauZener.lean     -- M3：LZ 概率单调性
      Barrier.lean         -- M3：势垒型速率单调性
    Jablonski.lean         -- M4：量子产率代数
    Main.lean              -- M4：RACI 模板定理 + torsion-gap 实例
```

依赖图：

```text
TwoState.lean ──► Branching.lean
Accessibility.lean ──► Torsion.lean
Rates/Barrier.lean
Jablonski.lean + Torsion.lean + Rates/Barrier.lean ──► Main.lean
```

---

## 4. M1：锥形交叉的代数内核

**目标**：把 “两态实对称 Hamiltonian 的简并” 变成可操作的代数对象，并证明分支空间的一阶性质。

**预计工作量**：2–4 周。

### 4.1 M1.1：判别式零 ⇔ CI 条件

**定理语句（草稿）**

```lean
theorem discr_eq_zero_iff_ci (M : TwoState X) (x : X) :
    discr M x = 0 ↔ a M x = d M x ∧ b M x = 0 := by
  sorry -- 计划见下，实现时删除
```

**证明步骤**

1. 展开 `discr`：
   `(a - d)^2 + 4 * b^2 = 0`。
2. 非负性：
   - `(a - d)^2 ≥ 0`：`sq_nonneg`。
   - `4 * b^2 ≥ 0`：`sq_nonneg` 与 `mul_nonneg`。
3. 两个非负实数之和为零，则各自为零：
   - `eq_zero_of_nonneg_of_nonneg_of_add_eq_zero`（如当前 mathlib 无此名，用 `le_antisymm` + `nlinarith` 封装）。
   - 对 `(a-d)^2 = 0` 用 `sq_eq_zero_iff` 得 `a - d = 0`。
   - 对 `b^2 = 0` 用 `sq_eq_zero_iff` 得 `b = 0`。
4. 反向：`a = d`、`b = 0` 直接代入，`ring` 或 `norm_num`。
5. 用 `constructor` / `Iff.intro` 组装双向。

**可能用到的 mathlib 事实**

- `sq_nonneg`
- `sq_eq_zero_iff`
- `mul_nonneg`
- `sub_eq_zero`
- `ring_nf`、`nlinarith`

**验收**

```lean
#check discr_eq_zero_iff_ci
#print axioms discr_eq_zero_iff_ci  -- 无自定义 axiom
```

### 4.2 M1.2：本征值简并 ⇔ 判别式为零 ⇔ CI

**定理语句**

```lean
theorem degenerate_iff_discr_zero (M : TwoState X) (x : X) :
    (eigenRoots M x).1 = (eigenRoots M x).2 ↔ discr M x = 0 := by
  sorry

theorem ci_iff_degenerate (M : TwoState X) (x : X) :
    x ∈ conicalSet M ↔ (eigenRoots M x).1 = (eigenRoots M x).2 := by
  sorry
```

**证明步骤**

1. 展开 `eigenRoots`。两分量相等当且仅当
   `+ sqrt (discr) = - sqrt (discr)`，即 `sqrt (discr M x) = 0`。
2. `sqrt` 为零：
   - `Real.sqrt_eq_zero_of_nonneg`（注意前提 `0 ≤ discr`，由 M1.1 证明中的平方和非负性提供，或单独引理 `discr_nonneg`）。
3. 将 `discr = 0` 与 M1.1 的 `a=d ∧ b=0` 连接，得到 `ci_iff_degenerate`。

**新增引理**

```lean
theorem discr_nonneg (M : TwoState X) (x : X) : 0 ≤ discr M x := by
  -- sq_nonneg + mul_nonneg + add_nonneg
```

### 4.3 M1.3：branching space 的余维（线性层）

**定义**

```lean
/-- 简并条件映射 F(x) = (a(x) - d(x), b(x)) -/
noncomputable def F (M : TwoState X) (x : X) : X →L[ℝ] (ℝ × ℝ) :=
  fderiv ℝ (fun y => (a M y - d M y, b M y)) x
```

**定理语句**

```lean
theorem finrank_branching_eq_two
    (M : TwoState X) [FiniteDimensional ℝ X]
    (x : X) (hreg : Function.Surjective (F M x)) :
    finrank ℝ (LinearMap.ker (F M x))ᗮ = 2 := by
  sorry
```

这里 `(ker F)ᗮ` 是 branching space 的线性版本：与简并条件正交补的方向，即一阶劈裂简并的方向。

**证明步骤**

1. 有限维 rank-nullity：
   `LinearMap.rank_range_add_rank_ker (F M x)`。
   该定理位于 `Mathlib/LinearAlgebra/Dimension/RankNullity.lean`。
2. 由 `hreg` 得
   `LinearMap.rank_eq_of_surjective (F M x)`，
   因此 `rank (range F) = rank (ℝ × ℝ)`。
3. 证明 `finrank ℝ (ℝ × ℝ) = 2`：
   `finrank_prod` + `finrank_self`（或直接 `finrank_prod_self`，以当前 mathlib 为准）。
4. 把 rank 等式转化为 finrank 等式：
   如果 mathlib 已提供 `finrank_range_add_finrank_ker`，直接用；
   否则由 `LinearMap.rank_range_add_rank_ker` 加 `finrank_eq_of_rank_eq` 封装一层。
5. 正交补的维数：
   `finrank_add_finrank_orthogonal` 或
   `Submodule.finrank_add_finrank_orthogonal`（名字需 `#check`），
   得 `finrank (ker)ᗮ = finrank X - finrank ker`。
6. `nlinarith` 收尾得到 `finrank (ker)ᗮ = 2`。

**注**：这是**线性层**的余维 2。全局 “CI seam 是余维 2 子流形” 需要反函数定理，不在 M1 范围。

**验收**

- 定理编译、无 `sorry`。
- 在二维空间 `X = ℝ × ℝ` 上实例化一个显式线性 Hamiltonian，证明 `hreg`，并把 `finrank_branching_eq_two` 应用成功。

### 4.4 M1.4：线性化模型沿 branching 方向的能级劈裂

**定义与定理**

```lean
/-- 线性化两态矩阵：g 方向对角差，h 方向耦合 -/
def linearized (gv hv t : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![t * gv, t * hv; t * hv, -(t * gv)]

theorem linearized_discr (gv hv t : ℝ) :
    (linearized gv hv t 0 0 - linearized gv hv t 1 1) ^ 2
      + 4 * (linearized gv hv t 0 1) ^ 2
      = 4 * t ^ 2 * (gv ^ 2 + hv ^ 2) := by
  -- ring_nf
  sorry

theorem linearized_gap (gv hv t : ℝ) :
    let e := eigenRoots (linearized gv hv t)
    e.1 - e.2 = 2 * |t| * Real.sqrt (gv ^ 2 + hv ^ 2) := by
  sorry
```

**证明步骤**

1. `linearized_discr` 是纯多项式恒等式：`ring_nf`。
2. 展开 `eigenRoots`，本征值差为 `sqrt (discr)`。
3. 代换 `linearized_discr`，用 `Real.sqrt_mul_self` / `Real.sqrt_sq` 处理 `sqrt (4*t^2*(...))`。
4. 注意 `sqrt (t^2) = |t|`，用 `Real.sqrt_sq_eq_abs`。
5. `ring_nf` 处理因子 2。

**推论（用于后续几何相位，M6 的前置）**

```lean
theorem linearized_gap_pos (gv hv t : ℝ) (ht : t ≠ 0) (hgh : gv ^ 2 + hv ^ 2 ≠ 0) :
    0 < 2 * |t| * Real.sqrt (gv ^ 2 + hv ^ 2) := by
  positivity
```

### 4.5 M1 风险与回退

| 风险 | 回退方案 |
|---|---|
| `Matrix.eigenvalues` API 复杂 | M1 完全不用它，手写 `Fin 2` 坐标 |
| `fderiv` 引入的连续性/可微性前提 | M1.3 先把 `F` 作为任意连续线性映射陈述并证明；再单独用一个 lemma 把显式模型上的 `F = fderiv ...` 证掉 |
| 正交补维数引理名字变化 | 用 `#check` 搜 `finrank` + `orthogonal`；必要时把 M1.3 拆成 rank 层与 finrank 层 |
| 全局子流形版本太难 | 明确降级为 M1*，M1 只交付线性层 |

**M1 完成定义**

- [ ] `discr_eq_zero_iff_ci` 无 sorry
- [ ] `ci_iff_degenerate` 无 sorry
- [ ] `finrank_branching_eq_two` 无 sorry，并有二维显式实例
- [ ] `linearized_gap` 无 sorry

---

## 5. M2：几何约束阻断 CI 路径（torsion 模型）

**目标**：证明 “聚集态允许构型与 CI 被禁阻区隔开 ⇒ 不存在从 FC 到 CI 的可容许连续路径”。

**预计工作量**：1–2 周。

### 5.1 可容许路径与阻断

定义见 2.3：`AdmissiblePath`、`BlockedBelow`。

**torsion 模型设定**

```lean
-- X = ℝ，扭转角坐标 θ
-- FC：Frank-Condon 区域，例如 FC := {θ | θ0 ≤ θ}（θ0 > δ）
-- 允许构型：Allowed δ := {θ | δ ≤ |θ|}
-- CI 位于 θ = 0
def Allowed (δ : ℝ) : Set ℝ := {θ | δ ≤ |θ|}
```

### 5.2 M2.1：IVT 穿越引理

**定理语句**

```lean
theorem exists_cross_forbidden
    {δ θ0 : ℝ} (hδ : 0 < δ) (hθ : δ < θ0)
    {γ : ℝ → ℝ} (hγ : Continuous γ)
    (h0 : θ0 ≤ γ 0) (h1 : γ 1 = 0) :
    ∃ t : ℝ, |γ t| < δ := by
  sorry
```

**证明步骤**

1. 取目标值 `c := δ / 2`。
   - `0 < c`：`half_pos` 或 `div_pos hδ zero_lt_two`。
   - `c < δ`：`linarith`。
2. 端点序：
   - `c ≤ γ 0`：由 `h0 : θ0 ≤ γ 0` 与 `c < δ < θ0` 传递。
   - `γ 1 < c`：`h1 : γ 1 = 0` 与 `0 < c`。
3. 连续性转化：`hγ.continuousOn`（在 `Icc 0 1` 上）。
4. 使用 `intermediate_value_Icc`：
   `∃ t ∈ Icc 0 1, γ t = c`。
   注意该定理要求端点比较与 `ContinuousOn`；必要时先 `norm_num` 证明 `(0:ℝ) ≤ 1`。
5. 对得到的 `t`：
   `|γ t| = |c| = c`（`abs_of_pos`），再 `c < δ` 得 `|γ t| < δ`。

**若 `Icc 0 1` 端点顺序麻烦，改用 `intermediate_value_uIcc`**，再消去 `uIcc`。

### 5.3 M2.2：torsion 约束阻断所有 FC→CI 路径

**定理语句**

```lean
theorem torsion_blocks_ci
    {M : TwoState ℝ} {δ θ0 : ℝ}
    (hδ : 0 < δ) (hθ : δ < θ0)
    (hFC : FC ⊆ {θ | θ0 ≤ θ})
    (hCI : TwoState.conicalSet M ⊆ {θ | θ = 0}) :
    ∀ ε, BlockedBelow M (Allowed δ) ε := by
  sorry
```

**证明步骤**

1. 反证：取 `ε` 与 `A : AdmissiblePath M (Allowed δ) ε`。
2. 路径起点：
   - `A.starts_fc : A.path 0 ∈ FC`。
   - `hFC` 给出 `θ0 ≤ A.path 0`。
3. 路径终点：
   - `A.ends_ci : A.path 1 ∈ conicalSet M`。
   - `hCI` 给出 `A.path 1 = 0`。
4. 由 M2.1（取 `γ := A.path`）得 `∃ t, |A.path t| < δ`。
5. `A.stays_allowed t` 给出 `A.path t ∈ Allowed δ`，即 `δ ≤ |A.path t|`。
6. `linarith` 矛盾。

**注**：M2.2 的结论对所有 `ε` 成立，因为矛盾不依赖 `below_energy` 字段。若 `AdmissiblePath` 暂时不带能量字段，则把 `BlockedBelow` 定义为 `¬ ∃ path`，同样成立。

### 5.4 M2.3：显式 Hamiltonian 实例

```lean
/-- 对角 torsion Hamiltonian：H(θ) = diag(θ, -θ)，CI 在 θ=0，能隙 2|θ| -/
def torsionH (θ : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  !![θ, 0; 0, -θ]

theorem torsionH_conicalSet : TwoState.conicalSet ⟨torsionH, ?_, ?_⟩ = {0} := by
  sorry
```

其中 `?_` 分别是 `torsionH` 的对称性与连续性证明：
- 对称性：逐分量 `decide` / `ext i j; fin_cases i <;> fin_cases j <;> norm_num`。
- 连续性：分量是恒等函数与负恒等函数，`continuity` 可自动完成。

**证明 `torsionH_conicalSet` 的步骤**

1. 展开 `conicalSet`：
   `x ∈ conicalSet ↔ θ = -θ ∧ 0 = 0`。
2. 由 `θ = -θ` 得 `2*θ = 0`，故 `θ = 0`（`linarith`）。
3. 反向显然。

### 5.5 M2 验收

- [ ] `exists_cross_forbidden` 无 sorry
- [ ] `torsion_blocks_ci` 无 sorry
- [ ] `torsionH_conicalSet` 无 sorry
- [ ] 定理依赖中无自定义 axiom

### 5.6 M2 风险与回退

| 风险 | 回退方案 |
|---|---|
| `intermediate_value_Icc` 需要额外排序假设 | 用 `intermediate_value_uIcc`；或者先证明 `ContinuousOn γ (Set.Icc 0 1)` 并显式传 `(show (0:ℝ) ≤ 1 by norm_num)` |
| `abs` 展开时 `δ/2` 的符号处理 | 先证 `0 < δ/2`，再 `abs_of_pos` |
| `AdmissiblePath` 字段过多导致反证繁琐 | 第一版 M2 只用 `path/cont/starts/ends/stays_allowed` 五字段；能量字段在 M4 需要时再加 |

---

## 6. M3：速率单调性引理

**目标**：证明无辐射速率关于 “可达性参数” 严格单调。M3 的结果在 M4 中把几何阻断转化为 `k_nr` 的序关系。

**预计工作量**：1–2 周。

### 6.1 M3.1：抽象指数函数反单调

**定理语句**

```lean
noncomputable def lzProbability (c a : ℝ) : ℝ :=
  Real.exp (-(c * a))

theorem lz_antitone (hc : 0 < c) {a b : ℝ} (hab : a < b) :
    lzProbability c b < lzProbability c a := by
  sorry
```

**证明步骤**

1. `c * a < c * b`：`mul_lt_mul_of_pos_left hab hc`。
2. `-(c * b) < -(c * a)`：`neg_lt_neg`。
3. `Real.exp` 严格单调：mathlib 提供 `exp_strictMono : StrictMono Real.exp`。
   使用 `exp_strictMono <上一步>` 得到指数不等式。
4. `rfl` 展开 `lzProbability`。

**注意**：`Real.exp` 在 mathlib 中的严格单调性名字为 `exp_strictMono`（已在 `Mathlib/Analysis/SpecialFunctions/Exp.lean` 中出现）；实现时 `#check exp_strictMono` 确认。

### 6.2 M3.2：LZ 概率关于能隙平方反单调

**定理语句**

```lean
theorem lz_probability_antitone_in_gap
    {Δ1 Δ2 v F c0 : ℝ}
    (hv : 0 < v) (hF : 0 < F) (hΔ0 : 0 ≤ Δ1) (hΔ : Δ1 < Δ2) :
    lzProbability (c0 / (v * F)) (Δ2 ^ 2) <
      lzProbability (c0 / (v * F)) (Δ1 ^ 2) := by
  sorry
```

**证明步骤**

1. `Δ1 ^ 2 < Δ2 ^ 2`：
   - 对非负且递增的平方函数，用 `sq_lt_sq`（或 `sq_lt_sq₀`，以 `#check` 为准），前提 `0 ≤ Δ1` 与 `Δ1 < Δ2`。
2. 系数为正：
   - `0 < v * F`：`mul_pos hv hF`。
   - 若 `c0 > 0`，则 `0 < c0 / (v*F)`：`div_pos hc0 ...`。
   - **把 `0 < c0` 写成显式假设**，不要展开物理常数。
3. 调用 M3.1。

**语义注**：LZ 概率
`P = exp(-2π Δ² / (ℏ v |ΔF|))`。
在 M3.2 中所有常数被吸收进 `c0`，因此这里证明的是“结构单调性”，不是数值。

### 6.3 M3.3：势垒型无辐射速率反单调

**定理语句**

```lean
noncomputable def barrierRate (A β B : ℝ) : ℝ :=
  A * Real.exp (-(β * B))

theorem barrierRate_antitone
    (hA : 0 < A) (hβ : 0 < β) {B1 B2 : ℝ}
    (hB : B1 < B2) :
    barrierRate A β B2 < barrierRate A β B1 := by
  sorry
```

**证明步骤**

1. 用 M3.1 的指数步骤（把 `c := β`、`a := B1`、`b := B2`）得
   `exp (-(β * B2)) < exp (-(β * B1))`。
2. 两侧乘以正数 `A`：`mul_lt_mul_of_pos_left <指数不等式> hA`。
3. 展开 `barrierRate` 收尾。

### 6.4 M3.4（可选）：FGR 洛伦兹线型关于能隙的反单调

```lean
noncomputable def lorentzian (σ x : ℝ) : ℝ :=
  1 / (1 + (x / σ) ^ 2)

theorem lorentzian_antitone_on_norm
    (hσ : 0 < σ) {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) :
    lorentzian σ y < lorentzian σ x := by
  sorry
```

**证明步骤**

1. `x / σ < y / σ`：`div_lt_div_of_pos_right hxy hσ`。
2. 平方保序（非负端）：`sq_lt_sq`。
3. `1 + (y/σ)^2 > 1 + (x/σ)^2 > 0`。
4. 倒数反向：`one_div_lt_one_div_of_lt` 或 `inv_lt_inv_of_lt`（`#check` 确认）。

### 6.5 M3 验收

- [ ] `lz_antitone` 无 sorry
- [ ] `lz_probability_antitone_in_gap` 无 sorry
- [ ] `barrierRate_antitone` 无 sorry
- [ ] `lorentzian_antitone_on_norm`（可选）无 sorry

### 6.6 M3 风险与回退

| 风险 | 回退方案 |
|---|---|
| `exp_strictMono` 的调用形式变化 | `#check exp_strictMono` 后按其显式参数写；也可用 `strictMono_exp` 等旧名搜索 |
| 平方单调性引理名变化 | 用 `nlinarith` 直接证 `x² < y²`：由 `0 ≤ x`、`x < y` 得 `(y - x) * (y + x) > 0` |
| 正性假设被 `positivity` 卡住 | 把 `0 < A`、`0 < β` 等全部显式写进定理前提，避免 tactic 猜测 |

---

## 7. M4：组合主定理与最小 RACI 实例

**目标**：把 M2（几何阻断）与 M3（速率单调）组合起来，证明 RACI 的发射增强结论，并给出第一个可完整机器检查的实例。

**预计工作量**：2–4 周。

### 7.1 M4.1：量子产率关于 k_nr 严格反单调

**定理语句**

```lean
theorem quantumYield_strictMono_of_knr_lt
    {kr1 kr2 knr1 knr2 : ℝ}
    (hkr_pos : 0 < kr1)
    (hknr1 : 0 ≤ knr1) (hknr2 : 0 ≤ knr2)
    (hkr_eq : kr2 = kr1)
    (hknr : knr2 < knr1) :
    quantumYield kr2 knr2 > quantumYield kr1 knr1 := by
  sorry
```

**证明步骤**

1. 分母正性：
   - `0 < kr1 + knr1`：`add_pos_of_pos_of_nonneg hkr_pos hknr1`。
   - 同理对 `kr2 + knr2`（先用 `hkr_eq` 与 `hknr2`）。
2. 用 `field_simp [quantumYield, hkr_eq]` 把目标变成分式比较。
3. 计算差：
   ```
   qy2 - qy1
   = kr1 * (knr1 - knr2) / ((kr1 + knr2) * (kr1 + knr1))
   ```
   用 `field_simp` + `ring_nf` 证明该恒等式。
4. 分子为正：
   - `knr1 - knr2 > 0`：`sub_pos.mpr hknr`。
   - `kr1 * (knr1 - knr2) > 0`：`mul_pos hkr_pos ...`。
5. 分母为正：两项分母均正，乘积为正。
6. 正/正 > 0，`linarith` 完成。

### 7.2 M4.2：RACI 模板定理

```lean
theorem raci_emission_enhancement
    {kr_free kr_agg knr_free knr_agg : ℝ}
    (hkr : kr_agg = kr_free)
    (hknr : knr_agg < knr_free)
    (hkr_pos : 0 < kr_free)
    (hknr_free : 0 ≤ knr_free) (hknr_agg : 0 ≤ knr_agg) :
    quantumYield kr_agg knr_agg > quantumYield kr_free knr_free := by
  simpa [hkr] using
    quantumYield_strictMono_of_knr_lt hkr_pos hknr_free hknr_agg hkr hknr
```

**关键纪律**：`hknr` 是模板定理的**显式前提**，不是公理。它必须在具体模型（M4.4）中由 M2 的路径阻断和 M3 的速率单调性**推导出来**。

### 7.3 M4.3：torsion–gap 模型的几何引理

**模型**：`X = ℝ`，`torsionH θ = diag(θ, -θ)`。

```lean
/-- 可达性参数：所有允许构型上的最小能隙 -/
noncomputable def accessGap (allowed : Set ℝ) : ℝ :=
  2 * sInf (|·| '' allowed)
```

**引理与证明计划**

```lean
-- L1：自由相允许 θ=0，最小能隙为 0
theorem accessGap_univ : accessGap Set.univ = 0 := by
  sorry

-- L2：聚集相只允许 |θ| ≥ δ，最小能隙为 2δ
theorem accessGap_allowed (hδ : 0 < δ) : accessGap (Allowed δ) = 2 * δ := by
  sorry

-- L3：几何约束使可达性参数变大
theorem accessGap_lt (hδ : 0 < δ) :
    accessGap Set.univ < accessGap (Allowed δ) := by
  sorry
```

**L1 证明计划**

1. `(0 : ℝ) ∈ |·| '' Set.univ`：取原像 `0`，`|0| = 0`。
2. 所有元素非负：`∀ y ∈ |·| '' univ, 0 ≤ y`（绝对值非负）。
3. 由 “集合非空、有下界 0、且 0 在集合中” 得 `sInf = 0`。
   用 `csInf_eq_of_forall_ge_of_forall_gt_exists` 或 `sInf_eq_of_forall_ge_of_forall_gt_exists`（以 `#check` 为准）。
4. 乘 2 后仍为 0。

**L2 证明计划**

1. `∀ y ∈ |·| '' Allowed δ, δ ≤ y`：由 `Allowed` 定义。
2. `δ ∈ |·| '' Allowed δ`：取原像 `θ = δ`（`|δ| = δ`，因 `0 < δ`）。
3. 同样用 `csInf` 特征引理得 `sInf = δ`。
4. `accessGap = 2 * δ`。

**L3 证明计划**

- `linarith [accessGap_univ, accessGap_allowed hδ, hδ]`。

### 7.4 M4.4：把几何阻断接到速率单调性

```lean
theorem torsion_knr_lt
    {A β δ : ℝ} (hA : 0 < A) (hβ : 0 < β) (hδ : 0 < δ) :
    barrierRate A β (accessGap (Allowed δ)) <
      barrierRate A β (accessGap Set.univ) := by
  exact barrierRate_antitone hA hβ (accessGap_lt hδ)
```

### 7.5 M4.5：第一个完整 RACI 实例定理

```lean
theorem torsion_raci_emission_enhancement
    {A β δ kr : ℝ}
    (hA : 0 < A) (hβ : 0 < β) (hδ : 0 < δ)
    (hkr_pos : 0 < kr) :
    quantumYield kr (barrierRate A β (accessGap (Allowed δ))) >
      quantumYield kr (barrierRate A β (accessGap Set.univ)) := by
  apply raci_emission_enhancement
  · rfl          -- kr 不变
  · exact torsion_knr_lt hA hβ hδ
  · exact hkr_pos
  · positivity   -- knr_free ≥ 0
  · positivity   -- knr_agg ≥ 0
```

**验收**

```lean
#print axioms torsion_raci_emission_enhancement
```

要求：不出现自定义 `axiom`；`torsion_raci_emission_enhancement` 的依赖链为
`torsionH` 定义 → `accessGap` 引理 → `barrierRate_antitone` → `quantumYield_strictMono_of_knr_lt`。

### 7.6 M4.6（可选扩展）：用 sInf 定义一般 barrier

```lean
def AccessEnergies (M : TwoState X) (allowed : Set X) : Set ℝ :=
  {e | ∃ A : AdmissiblePath M allowed e, True}

noncomputable def barrier (M : TwoState X) (allowed : Set X) : WithTop ℝ :=
  -- 把 sInf 提升到 WithTop，处理“无路径”的情况
  sorry
```

**计划**（M4 第二版，非首版必需）：

1. 证明 `AccessEnergies` 是上闭集合：`e ∈ S → e < e' → e' ∈ S`。
2. 自由相可达：`ε ∈ AccessEnergies sol` ⇒ `barrier sol ≤ ε`。
3. 受限相阻断：`ε ∉ AccessEnergies agg` ⇒ 对某个 `δ > 0`，`ε + δ ≤ barrier agg`。
4. 用 `csSup`/`csInf` 的 mathlib 引理（`csInf_le`、`le_csInf`）组装
   `barrier sol < barrier agg`。
5. 用 M3.3 得 `k_nr agg < k_nr sol`。

**推迟理由**：`sInf ∅` 与 `WithTop ℝ` 的边界情况会显著增加证明摩擦，首版 M4 先用显式 `accessGap` 完成端到端闭环。

### 7.7 M4 验收

- [ ] `quantumYield_strictMono_of_knr_lt` 无 sorry
- [ ] `raci_emission_enhancement` 无 sorry
- [ ] `accessGap_univ`、`accessGap_allowed`、`accessGap_lt` 无 sorry
- [ ] `torsion_knr_lt` 无 sorry
- [ ] `torsion_raci_emission_enhancement` 无 sorry，且 `#print axioms` 干净

---

## 8. 证明依赖图

```text
M1.1 discr_eq_zero_iff_ci
   │
   ├─► M1.2 ci_iff_degenerate
   │
   └─► M1.4 linearized_gap（M6 几何相位的前置）

M1.3 finrank_branching_eq_two（解释“通道”的几何维度）

M2.1 exists_cross_forbidden
   └─► M2.2 torsion_blocks_ci
          └─► M2.3 torsionH_conicalSet

M3.1 lz_antitone
   ├─► M3.2 lz_probability_antitone_in_gap
   └─► M3.3 barrierRate_antitone
          └─► M4.4 torsion_knr_lt

M4.1 quantumYield_strictMono_of_knr_lt
   └─► M4.2 raci_emission_enhancement
          └─► M4.5 torsion_raci_emission_enhancement
```

---

## 9. 实施顺序与 Sprint 安排

### Sprint 0（半天）：仓库初始化

- 创建 `RACI/` 目录与空文件。
- 配置 Lean 4 + mathlib + PhysLib（或 PhysLibAlpha）依赖。
- 对第 2 节基础定义逐条 `#check`，校准 mathlib API 名。

### Sprint 1（M3，先易后难）

先做 `Rates/Barrier.lean` 与 `Rates/LandauZener.lean`。exp 单调性是所有后续证明的基石，且不依赖化学定义。

### Sprint 2（M1.1 + M1.2）

`TwoState.lean` 中完成判别式等价性与 `ci_iff_degenerate`。

### Sprint 3（M2）

`Accessibility.lean` + `Torsion.lean`。IVT 证明短但 API 细节多，安排完整一周。

### Sprint 4（M4.1 + M4.2）

`Jablonski.lean` 完成量子产率代数与模板定理。

### Sprint 5（M1.3 + M1.4）

`Branching.lean`。这一步与主链解耦，可并行。

### Sprint 6（M4.3–M4.5）

`Main.lean` 完成 `accessGap` 引理、`torsion_knr_lt`、最终实例定理，并做 `#print axioms` 审查。

### 里程碑顺序依赖

```text
Sprint 1 (M3) ──────────────┐
Sprint 2 (M1.1/M1.2) ───────┤
Sprint 3 (M2) ──────────────┼─► Sprint 4 (M4.1/M4.2) ─► Sprint 6 (M4.3-M4.5)
Sprint 5 (M1.3/M1.4, 可并行) ┘
```

---

## 10. 证明卫生与工程规范

1. **定理语句先行**：每个文件先写 `def`/`theorem` 骨架（`sorry` 仅限本地开发分支），再逐条替换证明。
2. **显式假设**：所有物理近似（正性、连续性、对称性、`δ > 0`、`kr > 0`）都出现在定理前提中。
3. **不做数值展开**：M1–M4 不展开 `π`、`ℏ`、eV 等常数，保持 `c0`、`A`、`β` 抽象正数。
4. **tactic 组合**：
   - 代数恒等式：`ring_nf`、`field_simp`、`nlinarith`；
   - 正性：`positivity`；
   - 矩阵分量：`ext i j; fin_cases i <;> fin_cases j <;> norm_num`；
   - 拓扑/连续性：`continuity`、`fun_prop`。
5. **API 漂移**：本计划中 mathlib 引理名（如 `sq_lt_sq`、`intermediate_value_Icc`、`csInf_le`）以当前 mathlib 为准；实现前用 `#check` 或 Loogle 确认。
6. **公理审查**：每完成一个 milestone 运行
   ```lean
   #print axioms <定理名>
   ```
   并将结果记录在文件头注释中。
7. **提交粒度**：每个 lemma 一个 commit；commit message 写成 `feat(RACI/M1): prove discr_eq_zero_iff_ci` 形式。

---

## 11. M1–M4 完成后的下一站（预览）

- **M5**：用 DMTPS 等文献的 PES/MECI 数据实例化 `δ`、`A`、`β`、`kr`，得到带数据证书的 RACI 实例。
- **M1\***：用反函数定理证明非退化 CI 附近 seam 是余维 2 子流形。
- **M6**：Longuet-Higgins 符号定理与几何相位；依赖 M1.4 的线性劈裂。
- **M7**：`RACIBench`——把 M1–M4 的引理与变体整理为 LLM autoformalization 基准。

---

## 12. 关键参考文献

1. Li Q, Blancafort L. *A conical intersection model to explain aggregation induced emission in diphenyl dibenzofulvene.* Chem. Commun. 49: 5966, 2013. DOI: 10.1039/c3cc41730a.
2. Peng X-L, Ruiz-Barragan S, Li Z-S, Li Q-S, Blancafort L. *Restricted access to a conical intersection to explain aggregation induced emission in dimethyl tetraphenylsilole.* J. Mater. Chem. C 4: 2802–2810, 2016. DOI: 10.1039/c5tc03322e.
3. Crespo-Otero R, Blancafort L. *A Global Potential Energy Surface Approach to the Photophysics of AIEgens.* Handbook of Aggregation-Induced Emission, 411–454, 2022. DOI: 10.1002/9781119643098.ch14.
4. Yin P-A, Ou Q, Shuai Z. *Computational Design Strategy for Aggregation-Induced Emission Luminogens: Modulating the S1/S0 Minimum Energy Conical Intersection of Anthracene Derivatives.* J. Chem. Theory Comput. 21: 4992–5002, 2025. DOI: 10.1021/acs.jctc.5c00231.
5. Longuet-Higgins HC. *The intersection of potential energy surfaces in polyatomic molecules.* Proc. R. Soc. Lond. A 344: 147–156, 1975. DOI: 10.1098/rspa.1975.0095.
6. Tooby-Smith J. *A Perspective on Interactive Theorem Provers in Physics.* Advanced Science, 2025. DOI: 10.1002/advs.202517294.
7. Bobbin MP, et al. *Formalizing chemical physics using the Lean theorem prover.* Digital Discovery 3: 264–280, 2024. DOI: 10.1039/D3DD00077J.
8. leanprover-community. *Physlib.* https://github.com/leanprover-community/physlib.
