#!/usr/bin/env bash
# ห้าม Push ตรงเข้า main หรือ master: เข้า main ต้องผ่าน PR เสมอ ทั้งคนและ Agent (AGENTS.md หมวด 5.5)
# ใช้เป็น pre-push hook ผ่าน lefthook (use_stdin) Git ส่ง stdin มาบรรทัดละ: <local ref> <local sha> <remote ref> <remote sha>
# ตรวจจาก Branch ปลายทางจริง จึงครอบคลุมทุกรูปแบบคำสั่ง รวมถึงการลบ main
status=0
while read -r _local_ref _local_sha remote_ref _remote_sha; do
  case "$remote_ref" in
    refs/heads/main|refs/heads/master)
      echo "::error::ห้าม Push ตรงเข้า ${remote_ref#refs/heads/}: เข้า main ต้องผ่าน PR เสมอ (AGENTS.md หมวด 5.5) ให้ Push เข้า Branch ของงานแล้วเปิด PR" >&2
      status=1
      ;;
  esac
done
exit $status
