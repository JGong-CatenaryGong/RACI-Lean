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

## 9. 锚定模式（anchor mode）设计依据

本 preset 的首轮行为基于社区对 DeepSeek V4 Pro 系统提示词 / 工具目录敏感性的受控实验：

- **首轮工具 schema 决定轨迹**：在 256000 maxTokens（adapter 默认）下，minimal 工具面对
  （persistent bash + str_replace_editor）5/5 锚定 "We need" 型轨迹；全部 standard 系
  （pwsh+read、standard bash+read、含 `glob` 的组合）11/11 落入 "Let me" 型 standard-like
  轨迹。影响来自**模型实际可调用的 schema surface**，不是"看到工具名文本"。
  （[issue #11](https://github.com/xiaobright/dsh-anchored-standard/issues/11)，2026-08-15）
- **完整任务验证**：DSH standard 91/92 → minimal 99/96（工具太少）→ **两阶段
  anchored-standard 98/99**（首轮 minimal 面 + 首个工具调用后恢复全量 25 工具）。
  （[xiaobright/modeltest](https://github.com/xiaobright/modeltest) V4.1b，2026-08-14）
- **决定性实验（动态晋升）**：turn 1 两工具 "We need" → turn 2 全量目录 "Need..." 无
  "Let me"，合法调用完整目录且不回退 → "先用训练对齐的窄工具面选择初始策略，第一次工具
  调用后立即恢复完整能力"。
- **注入敏感**：技能目录注入使锚定复现 0/9 → 剥离后 ~81%；锚定后继续注入指导会伤害 Pro
  （"post-anchor guidance hurts Pro"）。
- **persona**：首轮 persona 是唯一提示段（`complete`）+ 运行时上下文清空；语义改写
  persona 会把轨迹拉向 standard-like。
- **环境边界**：以上为官方端点 + DSH 的实测；`bootstrapMaxTokens` 封顶在部分 profile 包
  上被 `adapterDefaults` 覆盖（issue #11），故本 preset 不设封顶，依赖 minimal schema
  在 256000 下的自身锚定。

raci-proof 的落地方式：

| 机制 | raci-proof 配置 |
|---|---|
| 首轮工具面 | `bash`（persistent PTY）+ `str_replace_editor` + `skill`（Minimal 真实工具对 + 协议技能入口；`glob`/`grep` 按测量边界不进首轮，`edit`/`write` 锚定安全但由 str_replace_editor 覆盖） |
| 首轮注入 | 剥离 `agent-instructions` 与 `skill-catalog`（仅 bootstrap 阶段） |
| persona | `complete: true` + `includeRuntimeContext: false`，任务匹配锚定文本（lead / 角色工人双段） |
| 提升信号 | 首个 durable `tool/call` 或 `assistant/message`（`promoteOn: either`；session 事件持久化，刷新/恢复保持） |
| 提升后 | **全量目录立即回归**（与 anchored-standard 的 resident-set 变体不同：证明系统 lead 需要 6 个角色工具 + subagent/workflow/web/goal 立即可用；锚定在提升后保持） |
| 子代理 | 默认直接提升（首轮即全量目录），角色工人（prover/verifier/api）工具不受限 |
| 压缩后 | epoch 感知回退到 bootstrap 对 + 核心工作集（read/write/edit/glob/grep/todo/ask/skill），直到新提升信号 |
| 指令文件 | 不注入 AGENTS.md 全文；提升后一次性注入"文件存在，读它们"提示（instruction-hint.mjs） |

验证方法（社区口径）：导出会话 JSONL，检查 `request/header` 事件——首请求只含
`bash/str_replace_editor/skill`，之后请求含全量目录。

参考文献：

- [xiaobright/modeltest](https://github.com/xiaobright/modeltest) — V4.1b 评测、消融实验文档
  （`docs/v4.1/DEEPSEEK_V4_TRIGGER_MECHANISM_EXPERIMENTS_20260814.md`）
- [xiaobright/dsh-anchored-standard](https://github.com/xiaobright/dsh-anchored-standard) — 两阶段 preset 原始实现与 README
- [Jungod1121/dsh-anchored-standard](https://github.com/Jungod1121/dsh-anchored-standard) — 本地实验 fork（resident-set / compaction 扩展）
- [issue #11：maxTokens 被 adapterDefaults 覆盖；256000 下工具 schema 是决定变量](https://github.com/xiaobright/dsh-anchored-standard/issues/11)
