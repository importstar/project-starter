#!/usr/bin/env bash
# ตรวจการแยก Local / Shared และ Entry file ของแต่ละเครื่องมือ (ดู AGENTS.md หมวด 6 และ 8)
# อ่านจาก Git index จึงใช้ได้ทั้งใน pre-commit (lefthook) และ CI
set -euo pipefail

fail=0

local_only=$(git ls-files | grep -E '^\.local/' | grep -vxF '.local/profile.example.md' || true)
if [ -n "$local_only" ]; then
  while IFS= read -r f; do
    echo "::error file=$f::$f เป็นไฟล์ Local-only ห้าม commit ให้รัน: git rm --cached \"$f\""
  done <<< "$local_only"
  fail=1
fi

dangling=$(git grep -nE '\]\([^)]*\.local/' -- intent docs apps || true)
if [ -n "$dangling" ]; then
  while IFS= read -r hit; do
    echo "::error::${hit%%:*} ลิงก์ไปไฟล์ Local-only ที่คนอื่นไม่มี (${hit})"
  done <<< "$dangling"
  fail=1
fi

for entry in CLAUDE.md GEMINI.md; do
  if [ -e "$entry" ] || [ -L "$entry" ]; then
    if [ "$(readlink "$entry" || true)" != "AGENTS.md" ]; then
      echo "::error file=$entry::$entry ต้องเป็น symlink ไปที่ AGENTS.md (กฎทั้งหมดอยู่ที่ AGENTS.md ที่เดียว)"
      fail=1
    fi
  fi
done

if [ -e .claude/skills ] && [ "$(readlink .claude/skills || true)" != "../.agents/skills" ]; then
  echo "::error::.claude/skills ต้องเป็น symlink ไปที่ ../.agents/skills (Skill อยู่ที่ .agents/skills/ ที่เดียว)"
  fail=1
fi

exit $fail
