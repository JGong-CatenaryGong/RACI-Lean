#!/usr/bin/env bash
# RACI proof-system verification helper (plan.md §10).
#
# Usage:
#   proofs/scripts/check.sh                     # lake build 整个项目 + sorry/axiom 扫描（不失败）
#   proofs/scripts/check.sh RACI.Main           # 只构建指定模块
#   proofs/scripts/check.sh --strict RACI.Main  # 交付前：任何 sorry / 自定义 axiom 命中即失败
#
# Exit code 0 = 通过；1 = 构建失败或（--strict 下）扫描命中。
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 2

STRICT=0
TARGETS=()
for arg in "$@"; do
  case "$arg" in
    --strict) STRICT=1 ;;
    *) TARGETS+=("$arg") ;;
  esac
done

echo "==> lake build ${TARGETS[*]:-all}"
BUILD_OK=0
if [ ${#TARGETS[@]} -eq 0 ]; then
  lake build || BUILD_OK=1
else
  for t in "${TARGETS[@]}"; do
    lake build "$t" || BUILD_OK=1
  done
fi

echo "==> sorry / axiom scan (RACI/**/*.lean)"
# 只匹配声明形式的 axiom（行首），sorry 任意位置（含注释，verifier 人工复核命中）。
HITS="$(grep -rn --include='*.lean' -E 'sorry|^[[:space:]]*axiom([[:space:]]|$)' RACI/ 2>/dev/null || true)"
if [ -n "$HITS" ]; then
  echo "$HITS"
  echo "!! found sorry/axiom occurrences (${STRICT} => fail on hits)"
  if [ "$STRICT" = 1 ]; then
    echo "==> verdict: FAIL (strict)"
    exit 1
  fi
else
  echo "clean"
fi

echo "==> summary"
if [ "$BUILD_OK" = 0 ]; then
  echo "build: OK"
  [ "$STRICT" = 1 ] && echo "verdict: PASS"
  exit 0
else
  echo "build: FAILED"
  exit 1
fi
