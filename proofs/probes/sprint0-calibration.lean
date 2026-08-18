import Mathlib

/-!
# Sprint 0 语句校准探针（mathlib v4.17.0）

记录 `lake build` 通过所需的语句级 API 校准结论。
运行：`lake env lean proofs/probes/sprint0-calibration.lean`

结论摘要（详见 proofs/API-NOTES.md）：
1. `finrank` 需 `open Module`（本名 `Module.finrank`，不在根命名空间）。
2. 正交补记号 `ᗮ` = `Submodule.orthogonal`，需 `[RCLike 𝕜] [NormedAddCommGroup E]
   [InnerProductSpace 𝕜 E]`。
3. `ContinuousLinearMap` 到 `LinearMap` 的隐式强制可用于 `LinearMap.ker F`；
   但 `F.ker` 字段记法无效。
4. M1.3 的 `[NormedSpace ℝ X]` 与 `[InnerProductSpace ℝ X]` 并存会形成 `Module ℝ X`
   实例菱形，导致 `LinearMap.ker` 的 `SemilinearMapClass` 合成失败；解决办法是
   只给 `[NormedAddCommGroup Y] [InnerProductSpace ℝ Y]`（范数结构由 InnerProductSpace 派生）。
-/

open Module

-- 1. finrank 的完整签名
#check Module.finrank
#check (finrank ℝ (ℝ × ℝ) = 2)

-- 2. 正交补记号 ᗮ 的底层函数与所需类型类
#check Submodule.orthogonal

section Inner
variable {X : Type*} [NormedAddCommGroup X] [InnerProductSpace ℝ X]

-- 3. ContinuousLinearMap 的核：隐式强制可用
#check (fun (F : X →L[ℝ] (ℝ × ℝ)) => LinearMap.ker F)
-- 4. 正交补的维数（M1.3 的正确写法）
#check (fun (F : X →L[ℝ] (ℝ × ℝ)) => finrank ℝ (LinearMap.ker F)ᗮ)

end Inner
