#!/usr/bin/env bash
# The push gate (docs/working-agreement.md section 7, owner 2026-12-04):
# nothing reaches main without today's review record, a reviewer PASS and a
# full e2e run with 0 failed.
set -u
day=$(date -u +%F)
rec="docs/reviews/$day.md"
fail() { echo "PUSH GATE: $1" >&2; echo "See docs/working-agreement.md section 5 and 7." >&2; exit 2; }
[ -f "$rec" ] || fail "no review record $rec (write it after the reviewer PASS and the full e2e run)."
grep -qiE 'reviewer[^\n]*:[^\n]*PASS' "$rec" || fail "$rec has no 'Reviewer ...: PASS' line."
grep -qiE 'e2e[^\n]*:[^\n]*[0-9]+ passed' "$rec" || fail "$rec has no 'e2e: N passed' summary line."
grep -qiE 'e2e[^\n]*:[^\n]*[1-9][0-9]* failed' "$rec" && fail "$rec shows failed e2e tests."
echo "PUSH GATE: ok ($rec)"
