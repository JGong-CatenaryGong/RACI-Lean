#!/usr/bin/env bash
# Print `#print axioms <theorem>` for a theorem in a module and flag sorryAx.
#
# Usage: proofs/scripts/axioms.sh <Module.Name> <theorem>
#   e.g. proofs/scripts/axioms.sh RACI.Main torsion_raci_emission_enhancement
#
# Allowed output: mathlib infrastructure axioms only
#   (propext, Classical.choice, Quot.sound, ...).
# Forbidden: sorryAx and any custom axiom.
set -uo pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: $0 <Module.Name> <theorem>" >&2
  exit 2
fi
MODULE="$1"
THM="$2"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 2

PROBE=".lake/tmp/AxiomsProbe.lean"
mkdir -p .lake/tmp
{
  echo "import $MODULE"
  echo "#print axioms $THM"
} > "$PROBE"

echo "==> #print axioms $THM (importing $MODULE)"
lake env lean "$PROBE"

echo "----"
echo "NOTE: allowed = mathlib infrastructure (propext, Classical.choice, Quot.sound, ...)."
echo "      forbidden = sorryAx and any custom axiom."
