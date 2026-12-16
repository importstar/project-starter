#!/usr/bin/env bash
# ตรวจโครงสร้างของ intent/ ตำแหน่งของไฟล์แผน และคำถามค้างใน intent/spec (AGENTS.md หมวด 5)
# อ่านจาก Git index จึงใช้ได้ทั้งใน pre-commit (lefthook) และ CI
set -euo pipefail

fail=0
err() { echo "::error::$1"; fail=1; }
err_file() { echo "::error file=$1::$2"; fail=1; }

files=$(git ls-files)
dirs=$(printf '%s\n' "$files" | awk -F/ '$1 == "intent" && NF > 2 { print $2 }' | sort -u)

for d in $dirs; do
  [ "$d" = "_template" ] && continue
  if [[ ! "$d" =~ ^[0-9]{3,}-[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
    err "intent/$d ต้องตั้งชื่อเป็น <NNN>-<slug> (เลข 3 หลัก) เช่น 012-split-payment"
  fi
  if ! printf '%s\n' "$files" | grep -qx "intent/$d/intent.md"; then
    err "intent/$d ไม่มี intent.md"
  fi
done

dupes=$(printf '%s\n' $dirs | grep -E '^[0-9]+-' | cut -d- -f1 | sort | uniq -d || true)
for n in $dupes; do
  err "เลข intent $n ถูกใช้มากกว่า 1 โฟลเดอร์ เลข intent ห้ามใช้ซ้ำ"
done

# ไฟล์แผนอยู่ได้ที่ intent/<NNN>-<slug>/plans/<เลข issue>-<slug>.md เท่านั้น
# ใน intent/ ตรวจทุกไฟล์ใต้ plans/ ส่วนที่อื่นตรวจเฉพาะ plan.md และ plans/*.md
# ยกเว้น plans/ ใน apps/ เพราะอาจเป็นชื่อ Module ของระบบ เช่นหน้าแพ็กเกจราคา
while IFS= read -r f; do
  case "$f" in
    intent/_template/*) continue ;;
    intent/*/plans/*)
      if [[ ! "$f" =~ ^intent/[^/]+/plans/[0-9]+-[a-z0-9]+(-[a-z0-9]+)*\.md$ ]]; then
        err_file "$f" "ไฟล์แผนต้องอยู่ที่ intent/<NNN>-<slug>/plans/<เลข issue>-<slug>.md เช่น plans/42-split-endpoint.md"
      fi ;;
    plan.md | */plan.md) err_file "$f" "ไฟล์แผนต้องอยู่ที่ intent/<NNN>-<slug>/plans/<เลข issue>-<slug>.md เท่านั้น (AGENTS.md หมวด 5.4)" ;;
    apps/*) ;;
    plans/*.md | */plans/*.md) err_file "$f" "ไฟล์แผนต้องอยู่ที่ intent/<NNN>-<slug>/plans/<เลข issue>-<slug>.md เท่านั้น (AGENTS.md หมวด 5.4)" ;;
  esac
done <<< "$files"

# intent และ spec ต้องไม่มีคำถามค้าง
artifacts=$(printf '%s\n' "$files" | grep -E '^intent/[^/]+/(intent|spec)\.md$' | grep -v '^intent/_template/' || true)
for f in $artifacts; do
  if git show ":$f" | grep -q 'TBD'; then
    err_file "$f" "ยังมีคำว่า TBD ให้ตัดสินแล้วบันทึกในหัวข้อ Decisions หรือย้ายไป Out of scope (AGENTS.md หมวด 5.1)"
  fi
done

exit $fail
