# RACI 多 Agent 合作证明系统（ChemLean × DSH）

> 面向人的运行手册。agent 侧的完整协议在 DSH 预设 `raci-proof` 自带的
> **`raci-proof-system`** skill 里（`~/.dsh/.agent-presets/raci-proof/skills/`），
> 两者保持一致；本文侧重"怎么用"。

## 1. 这是什么

一次 DSH 会话 = **一个 lead（主持人）** + 一组**角色工人子代理**，共同完成 plan.md 的
M1–M4 证明。系统以 DSH agent preset `raci-proof` 形式交付（从 `standard` 复制而来），
不改 host 组合、不改任何注册表：角色区分靠 `dsh-tool-subagent` 的 config 级
`persona`（子代理的 `deployment:persona` 提示段）与 `toolFilter`（verifier 只读）。

## 2. 快速开始

```bash
# 0) 一次性：Lean 工具链（Sprint 0）
curl https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh -sSf | sh
cd /home/jgong/study/proj/ChemLean
lake exe cache get          # 拉 mathlib 预编译缓存（数 GB，一次即可）

# 1) 打开 DSH Web (http://127.0.0.1:3080)，新建会话
#    选择 preset: RACI Proof System，工作区: /home/jgong/study/proj/ChemLean
# 2) 对 lead 说："启动 RACI 证明系统，从 Sprint 0 开始"
```

Lead 会：加载 `raci-proof-system` skill → 读取 `proofs/TASKS.md` → 按 plan.md §9 的
sprint 顺序派发任务 → 每个任务完成后让 `verifier` 验收 → 更新任务板。

## 3. 角色表

| 角色 | 工具（lead 侧） | 职责 | 独占文件 |
|---|---|---|---|
| **lead**（会话本体） | 全部工具 + 编排 | 拆解任务、派发、验收、更新任务板、提交 | — |
| **prover_m1** | `prover_m1` | M1 代数内核：CI 判别式、分支空间、线性劈裂 | `RACI/TwoState.lean`、`RACI/Branching.lean` |
| **prover_m2** | `prover_m2` | M2 几何阻断：IVT 穿越、torsion 阻断、显式 Hamiltonian | `RACI/Accessibility.lean`、`RACI/Torsion.lean` |
| **prover_m3** | `prover_m3` | M3 速率单调性：LZ / 势垒 / 洛伦兹 | `RACI/Rates/LandauZener.lean`、`RACI/Rates/Barrier.lean` |
| **prover_m4** | `prover_m4` | M4 组合：量子产率代数、accessGap、主定理与实例 | `RACI/Jablonski.lean`、`RACI/Main.lean` |
| **api_researcher** | `api_researcher` | mathlib API 校准（`#check` 探针、Loogle、源码检索） | `proofs/API-NOTES.md`、`proofs/probes/` |
| **verifier** | `verifier` | 只读验收：构建、sorry/axiom 扫描、`#print axioms`、验收清单 | —（不写文件） |

所有子代理都从 `spawn` 提供者派生、加入同一 standing mount（继承本 preset 的全部工具），
角色行为由 persona 段决定；`send_message` 可让 lead 继续给某个工人追加任务。

## 4. 核心协议（摘要；完整版见 skill）

1. **语句先行**：任何证明工作之前，语句必须已编译。新语句先派 `api_researcher` 校准。
2. **一个任务 = 一个 lemma**：派发 prompt 必须自包含（子代理看不到本会话上下文）：
   文件路径、精确语句、plan.md 章节、验收标准、属主。
3. **所有权独占**：见上表。严禁两个工人并发写同一文件（M1.3/M1.4 与主链解耦可并行）。
4. **验收门**：prover 报告后，`verifier` 跑 `check.sh --strict` + `axioms.sh` +
   TASKS.md 验收清单；PASS 才由 lead 在任务板打勾。
5. **Sprint 顺序**（plan.md §9）：M3 → M1.1/M1.2 → M2 → M4.1/M4.2 →
   （M1.3/M1.4 并行）→ M4.3–M4.5。只在依赖图内并行。
6. **卫生**（plan.md §10）：显式前提；每 lemma 一提交（`feat(RACI/Mx): ...`）；
   交付前 `#print axioms`；API 名不猜，交给 api_researcher。

## 5. 文件布局

```text
ChemLean/
  plan.md                    # 证明计划（语句、证明草图、验收标准）
  AGENTS.md                  # 工作区指令（注入所有 agent）
  PROOFSYSTEM.md             # 本文档
  proofs/
    TASKS.md                 # 任务板（状态唯一真源）
    API-NOTES.md             # mathlib 校准日志
    scripts/check.sh         # 构建 + sorry/axiom 扫描
    scripts/axioms.sh        # #print axioms 审查
    workflows/milestone-fanout.js   # workflow 扇出模板
    probes/                  # api_researcher 的 #check 探针
  RACI/
    lakefile.toml  lean-toolchain  .gitignore
    TwoState.lean            # M1 代数内核（含语句骨架）
    Branching.lean           # M1 分支空间 / 线性劈裂
    Accessibility.lean       # M2 AdmissiblePath / BlockedBelow
    Torsion.lean             # M2 torsion 模型与阻断定理
    Rates/LandauZener.lean   # M3 LZ 概率单调性
    Rates/Barrier.lean       # M3 势垒速率单调性
    Jablonski.lean           # M4 量子产率代数
    Main.lean                # M4 主定理 + torsion-gap 实例
```

## 6. 验证命令

```bash
lake build                         # 全量构建
lake build RACI.Main               # 单模块
proofs/scripts/check.sh            # 构建 + 报告 sorry/axiom 命中（不失败）
proofs/scripts/check.sh --strict RACI.Main   # 交付前：任何 sorry/axiom 即失败
proofs/scripts/axioms.sh RACI.Main torsion_raci_emission_enhancement
```

## 7. 故障处理

| 症状 | 处理 |
|---|---|
| 骨架语句不编译（API 漂移） | 派 `api_researcher`；校准后更新 `RACI/*.lean` 语句与 API-NOTES.md |
| 某 lemma 反复证不出 | 换 `ralph`（fresh-agent 迭代）或让另一 prover 复核草图 |
| 两个任务需要同一文件 | 违反所有权表；串行化或拆任务 |
| mathlib 升级导致构建失败 | lead 更新 `lean-toolchain` + `lakefile.toml` rev，重跑 `lake update` |
| verifier 与 prover 结论冲突 | verifier 证据优先（它只读、无修改动机）；冲突记入任务板备注 |

## 8. 完成标准

M1–M4 验收清单见 plan.md §4.5 / §5.5 / §6.5 / §7.7 与 `proofs/TASKS.md`：
所有条目 `[x]`、`#print axioms` 干净、`check.sh --strict` 通过。
