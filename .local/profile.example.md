---
# คัดลอกไฟล์นี้เป็น .local/profile.md แล้วกรอกค่า (ไฟล์ profile.md ไม่ถูก commit — ดู AGENTS.md หมวด 0)
# ชื่อ Key ตรงกับของ BMAD ค่าในไฟล์นี้จึงใช้แทนค่าส่วนตัวใน _bmad/ ได้ทันที
user_name: ""                    # ชื่อที่ให้ Agent ใช้เรียก
roles: []                        # Role ID จาก .specs/ROLES.md เช่น [tech-lead, dev-be]
primary_role: ""                 # Role หลักเมื่องานคาบเกี่ยวหลาย Role (ไม่บังคับ)
communication_language: Thai     # ภาษาที่ Agent ใช้คุยกับคุณ (ไม่มีผลกับภาษาของเอกสารใน .specs/)
user_skill_level: intermediate   # beginner | intermediate | expert
updated: YYYY-MM-DD
---

## Path Mapping (ไม่บังคับ)

<!-- จับคู่ Location กลางใน .specs/LINKS.md กับ Path ที่ Mount ไว้ในเครื่องนี้ -->

| Location กลาง | Path ในเครื่องนี้ |
| :--- | :--- |
| `smb://nas01/projects/<project>` | `/mnt/nas/projects/<project>` |

## บันทึกถึง Agent (ไม่บังคับ)

<!-- เช่น ความชอบในการตอบ หรืองานที่กำลังโฟกัสอยู่ -->
