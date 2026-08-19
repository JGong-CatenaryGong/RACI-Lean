# ChemLean — RACI 多 Agent 合作证明项目

这是 RACI（Restricted Access to Conical Intersection）机制的形式化项目：用 Lean 4 + mathlib
把"锥形交叉被几何约束阻断 ⇒ 无辐射速率下降 ⇒ 量子产率上升"做成机器可检查的定理。
完整证明计划见 `plan.md`（里程碑 M1–M4）。

在任何 agent（会话本体或子代理）开始工作前，请阅读：

- `PROOFSYSTEM.md` — 多 agent 证明系统的运行手册（角色、协议、生命周期）。
- `proofs/TASKS.md` — 任务板，**状态唯一真源**；动手前先认领任务。
- `proofs/API-NOTES.md` — mathlib API 校准日志；不确定的 lemma 名先查这里。
- `RACI/` — Lean 工程。M1–M4、M1*、M6 已证明；M4+ 竞争比推广位于 `RACI/JablonskiRatios.lean`。

铁律（plan.md §10）：

1. 最终交付的定理**不得**含 `sorry` / 自定义 `axiom`；`#print axioms <定理>` 只能出现
   mathlib 基础设施公理（`propext`、`Classical.choice`、`Quot.sound` 等）。
2. 所有物理近似（正性、连续性、`δ > 0`、`kr > 0` 等）必须作为显式前提，不得藏在定义里。
3. 每个 lemma 一个 commit，消息形如 `feat(RACI/M1): prove discr_eq_zero_iff_ci`。
4. 不确定的 mathlib API 名**不许猜**——交给 `api_researcher` 校准，结果记入 API-NOTES.md。
5. 文件所有权是独占的（见 PROOFSYSTEM.md 所有权表），禁止两个 agent 并发写同一文件。

常用命令（项目根目录）：

```bash
lake build                      # 编译全部
lake build RACI.Main            # 编译指定模块
proofs/scripts/check.sh [--strict] [模块...]   # sorry/axiom 扫描 + 构建
proofs/scripts/axioms.sh <模块> <定理>          # #print axioms 审查
```
