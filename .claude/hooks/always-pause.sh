#!/usr/bin/env bash
# Always-pause gate ของ Claude Code (AGENTS.md หมวด 5.5)
#
# PreToolUse hook ของ Bash (ตั้งใน .claude/settings.json)
# * Push เข้า main/master: ปฏิเสธเสมอ เพราะเข้า main ต้องผ่าน PR
# * Approve หรือ Merge PR และ Deploy ตาม DEPLOY_PATTERNS: ขึ้นหน้าต่างให้คนยืนยันทุกครั้ง แม้อยู่ในโหมด bypassPermissions
#   (ใน claude -p ที่ไม่มีคนตอบ คำสั่งจะถูกปฏิเสธพร้อมเหตุผล)
# เมื่อถูกปฏิเสธ Agent ต้องถามผู้ใช้พร้อมตัวเลือกว่าจะทำอย่างไรต่อ (AGENTS.md หมวด 5.5)
#
# เป็นตัวเตือนเพิ่มเท่านั้น (AGENTS.md หมวด 8 ข้อ 4) ด่านอื่นคือ lefthook pre-push และ Jenkins (README หมวด 9)
# ไม่ครอบคลุม: เครื่องมืออื่นที่ไม่ใช่ Claude Code, MCP tool และ Session ที่ไม่ได้เปิดที่ root ของ Repo

# คำสั่ง Deploy ขึ้น Production environment ของโปรเจกต์ (Regex แบบ ERE) เพิ่มตอนตั้งค่า Jenkins (README หมวด 13.2)
# ตัวอย่าง: 'deploy\.sh[[:space:]]+prod' หรือ '/job/[^[:space:]]*prod[^[:space:]]*/build'
DEPLOY_PATTERNS=(
  '/input/[^[:space:]]+/(proceed|submit)'   # กดอนุมัติขั้น input ของ Jenkins ผ่าน API
)

input=$(cat)
cmd=""
cwd=""
if command -v jq >/dev/null 2>&1; then
  cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
  cwd=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
fi
# ไม่มี jq หรืออ่าน JSON ไม่ได้: ตรวจจากข้อความดิบแทน เพื่อไม่ให้ปล่อยผ่านเงียบๆ
[ -n "$cmd" ] || cmd=$input

# $1 = ask หรือ deny, $2 = เหตุผล (ห้ามมีเครื่องหมาย " หรือ \)
decide() {
  printf '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"%s","permissionDecisionReason":"Always-pause (AGENTS.md หมวด 5.5): %s"}}\n' "$1" "$2"
  exit 0
}

NL=$'\n'
B='(^|[^[:alnum:]_.-])'                 # ก่อนชื่อคำสั่งต้องไม่ใช่ตัวอักษรของชื่อ (/ ได้ เช่น /usr/bin/git)
E='([^[:alnum:]_./-]|$)'                # ท้ายคำ
OPTS='([[:space:]]+-[^[:space:]]*([[:space:]]+[^-[:space:]][^[:space:]]*)?)*'  # Option ก่อน Subcommand เช่น -R owner/repo, -C path
ARGS="([[:space:]][^;&|${NL}]*)?"       # Argument ภายในคำสั่งเดียวกัน
PO='[[:space:]]+-[^[:space:];&|]*'      # Option 1 ตัว
PW='[[:space:]]+[^-[:space:];&|][^[:space:];&|]*'  # คำที่ไม่ใช่ Option 1 คำ
GH="${B}gh${OPTS}[[:space:]]+"
GIT="${B}git${OPTS}[[:space:]]+"
API_WRITE='(-X|--method|--request)[[:space:]=]*(PUT|POST|PATCH|DELETE)'

# 1. Push เข้า main/master: ปฏิเสธเสมอ
PUSH_REASON="เข้า main ต้องผ่าน PR เสมอ ให้ถามผู้ใช้พร้อมตัวเลือกว่าจะทำอย่างไรต่อ เช่น Push เข้า Branch ของงานแล้วเปิด PR หรือยังไม่ Push ทำตามที่ผู้ใช้เลือกเท่านั้น และห้ามเลี่ยง Hook นี้"
re_push_main="${GIT}push${ARGS}[[:space:]:+/](main|master)${E}"
re_push_all="${GIT}push${ARGS}[[:space:]](--all|--mirror)${E}"
re_push_implicit="${GIT}push(${PO})*(${PW})?(${PO})*([[:space:]]+HEAD)?(${PO})*[[:space:]]*(\$|[;&|)${NL}])"  # ไม่ระบุ Branch ปลายทาง
if [[ $cmd =~ $re_push_main ]] || [[ $cmd =~ $re_push_all ]]; then
  decide deny "$PUSH_REASON"
fi
if [[ $cmd =~ $re_push_implicit ]]; then
  branch=$(git -C "${cwd:-.}" rev-parse --abbrev-ref HEAD 2>/dev/null)
  if [ "$branch" = "main" ] || [ "$branch" = "master" ]; then
    decide deny "กำลังอยู่บน Branch ${branch} $PUSH_REASON"
  fi
fi

# 2. Approve PR
re_approve_cli="${GH}pr[[:space:]]+review${ARGS}[[:space:]](--approve|-a)${E}"
re_approve_api='event[^[:alnum:]]{1,6}APPROVE([^[:alnum:]_]|$)'
if [[ $cmd =~ $re_approve_cli ]] || [[ $cmd =~ $re_approve_api ]]; then
  decide ask "Approve PR เป็นงานของคน Agent ห้ามอนุมัติแทน"
fi

# 3. Merge PR หรือแก้ main ผ่าน API
re_merge_cli="${GH}pr[[:space:]]+merge${E}"
re_merge_rest="/pulls/[0-9]+/merge${E}"
re_merges="repos/[^[:space:]]+/merges${E}"
re_merge_gql='(mergePullRequest|enablePullRequestAutoMerge|mergeBranch)'
re_ref_main="git/refs/heads/(main|master)${E}"
if [[ $cmd =~ $re_merge_cli ]] || [[ $cmd =~ $re_merges ]] || [[ $cmd =~ $re_merge_gql ]] ||
   { [[ $cmd =~ $API_WRITE ]] && { [[ $cmd =~ $re_merge_rest ]] || [[ $cmd =~ $re_ref_main ]]; }; }; then
  decide ask "Merge PR ต้องให้คนตัดสิน และผู้ Merge ต้องไม่ใช่ผู้เขียน PR"
fi

# 4. Deploy ขึ้น Production environment
for re in "${DEPLOY_PATTERNS[@]}"; do
  if [[ $cmd =~ $re ]]; then
    decide ask "Deploy ขึ้น Production environment ต้องให้ TL อนุมัติผ่าน Jenkins"
  fi
done

exit 0
