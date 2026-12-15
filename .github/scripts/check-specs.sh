#!/usr/bin/env bash
# ตรวจโครงสร้างของ specs/changes/ และห้ามมี plan.md (ดู AGENTS.md หมวด 5.2 และ 5.3)
# อ่านจาก Git index จึงใช้ได้ทั้งใน pre-commit (lefthook) และ CI
set -euo pipefail

fail=0
dirs=$(git ls-files specs/changes | awk -F/ 'NF > 3 { print $3 }' | sort -u)

for d in $dirs; do
  [ "$d" = "_template" ] && continue
  if [[ ! "$d" =~ ^[0-9]+-[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
    echo "::error::specs/changes/$d ต้องตั้งชื่อเป็น <เลข Intent issue>-<slug> เช่น 12-order-history-filter"
    fail=1
  fi
  if ! git ls-files --error-unmatch "specs/changes/$d/spec.md" >/dev/null 2>&1; then
    echo "::error::specs/changes/$d ไม่มี spec.md"
    fail=1
  fi
done

dupes=$(printf '%s\n' $dirs | grep -E '^[0-9]+-' | cut -d- -f1 | sort | uniq -d || true)
for n in $dupes; do
  echo "::error::Intent #$n มีมากกว่า 1 โฟลเดอร์ใน specs/changes/ ให้รวมเป็นโฟลเดอร์เดียว"
  fail=1
done

plans=$(git ls-files | grep -E '(^|/)plan\.md$' || true)
for f in $plans; do
  echo "::error file=$f::ห้าม Commit plan.md ให้ย้ายแผนไปเป็น Plan issue ใน GitHub Project (AGENTS.md หมวด 5.3)"
  fail=1
done

exit $fail
