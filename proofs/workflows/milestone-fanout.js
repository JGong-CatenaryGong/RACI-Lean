// RACI milestone fan-out workflow template（供 lead 使用）
//
// 用法：
//   1. 把本文件内容粘贴进 `workflow` 工具，meta 填
//      { name: 'raci-milestone-fanout', description: '...',
//        phases: [{ title: 'fanout' }, { title: 'summary' }] }
//   2. 可选：在 args 里传 { tasks: [...] } 覆盖内置任务列表
//      （每个任务: { id, lemma, file, module, statement, planSection, role, acceptance }）。
//   3. 本模板默认跑 M3（四个独立 lemma，无文件冲突），lead 可改为任意 milestone；
//      注意所有权表：同一文件的 lemma 不要并发（M3 的四个都在两个 Rates 文件里，
//      同一文件内串行，或按文件分两批）。
//
// 关键点：agent() 的 prompt 必须完全自包含 —— worker 是 fresh agent，
// 看不到 lead 的会话上下文。role 是 preset 里注册的角色名（prover_m1..m4,
// api_researcher, verifier），用于 prompt 措辞；workflow worker 走 spawn 提供者。

const TASKS = [
  {
    id: 'M3.1',
    lemma: 'lz_antitone',
    file: 'RACI/Rates/LandauZener.lean',
    module: 'RACI.Rates.LandauZener',
    role: 'prover_m3',
    planSection: 'plan.md §6.1',
    statement: 'theorem lz_antitone (hc : 0 < c) {a b : ℝ} (hab : a < b) : lzProbability c b < lzProbability c a',
    acceptance: '无 sorry / 无自定义 axiom；lake build RACI.Rates.LandauZener 通过；check.sh 无命中',
  },
  {
    id: 'M3.2',
    lemma: 'lz_probability_antitone_in_gap',
    file: 'RACI/Rates/LandauZener.lean',
    module: 'RACI.Rates.LandauZener',
    role: 'prover_m3',
    planSection: 'plan.md §6.2',
    statement: 'theorem lz_probability_antitone_in_gap {Δ1 Δ2 v F c0 : ℝ} (hv : 0 < v) (hF : 0 < F) (hc0 : 0 < c0) (hΔ0 : 0 ≤ Δ1) (hΔ : Δ1 < Δ2) : lzProbability (c0 / (v * F)) (Δ2 ^ 2) < lzProbability (c0 / (v * F)) (Δ1 ^ 2)',
    acceptance: '无 sorry / 无自定义 axiom；0 < c0 为显式前提；lake build 通过',
  },
  {
    id: 'M3.3',
    lemma: 'barrierRate_antitone',
    file: 'RACI/Rates/Barrier.lean',
    module: 'RACI.Rates.Barrier',
    role: 'prover_m3',
    planSection: 'plan.md §6.3',
    statement: 'theorem barrierRate_antitone (hA : 0 < A) (hβ : 0 < β) {B1 B2 : ℝ} (hB : B1 < B2) : barrierRate A β B2 < barrierRate A β B1',
    acceptance: '无 sorry / 无自定义 axiom；lake build RACI.Rates.Barrier 通过',
  },
  {
    id: 'M3.4',
    lemma: 'lorentzian_antitone_on_norm',
    file: 'RACI/Rates/LandauZener.lean',
    module: 'RACI.Rates.LandauZener',
    role: 'prover_m3',
    planSection: 'plan.md §6.4（可选）',
    statement: 'theorem lorentzian_antitone_on_norm (hσ : 0 < σ) {x y : ℝ} (hx : 0 ≤ x) (hxy : x < y) : lorentzian σ y < lorentzian σ x',
    acceptance: '可选条目；无 sorry；无自定义 axiom',
  },
]

function buildPrompt(t) {
  return [
    `You are ${t.role}, a proof engineer in the RACI multi-agent proof system (Lean 4 + mathlib, ChemLean project root).`,
    `Task ${t.id}: prove \`${t.lemma}\` in ${t.file}.`,
    `Statement: ${t.statement}.`,
    `Plan reference: ${t.planSection} (proof sketch, tactic hints, fallbacks).`,
    `Acceptance: ${t.acceptance}.`,
    'Protocol:',
    '- Statement-first: if the statement does NOT compile, do not guess API names — record the exact error, mark BLOCKED(api-drift), and stop.',
    '- No custom `axiom`; no `sorry` left in the delivered theorem; every physics assumption explicit in premises.',
    '- Build with `lake build` from the project root (mathlib may be cached; a cold build can take a long time — prefer targeted module builds).',
    '- Run `proofs/scripts/check.sh --strict <module>` before reporting.',
    '- Commit one lemma per commit: `git commit -am "feat(RACI/M3): <lemma>"` after the build passes.',
    '- Report status DONE/BLOCKED with evidence (build output, check.sh summary, commit hash).',
  ].join('\n')
}

const tasks = args && Array.isArray(args.tasks) && args.tasks.length > 0 ? args.tasks : TASKS

phase('fanout')
log(`dispatching ${tasks.length} lemma tasks`)

const results = await parallel(tasks.map((t) => () => agent(buildPrompt(t), {
  label: `${t.id} ${t.lemma}`,
  schema: {
    type: 'object',
    properties: {
      taskId: { type: 'string' },
      status: { enum: ['DONE', 'BLOCKED'] },
      lemma: { type: 'string' },
      changedFiles: { type: 'array', items: { type: 'string' } },
      checkSummary: { type: 'string' },
      blockers: { type: 'array', items: { type: 'string' } },
      commit: { type: 'string' },
    },
    required: ['taskId', 'status', 'lemma', 'changedFiles', 'blockers'],
    additionalProperties: false,
  },
})))

phase('summary')
const done = results.filter((r) => r && r.status === 'DONE')
const blocked = results.filter((r) => r && r.status === 'BLOCKED')
const failed = results.filter((r) => r === null)
log(`${done.length} DONE, ${blocked.length} BLOCKED, ${failed.length} failed of ${tasks.length}`)

return {
  milestone: 'M3 (template)',
  total: tasks.length,
  done: done.map((r) => r.lemma),
  blocked: blocked.map((r) => ({ lemma: r.lemma, blockers: r.blockers })),
  failed: failed.length,
}
