---
name: write-intent
description: เปลี่ยนไอเดีย ปัญหา หรือคำขอของลูกค้าให้เป็น Intent issue ตามฟอร์ม .github/ISSUE_TEMPLATE/01_intent.yml (Stage Plan ใน AGENTS.md หมวด 5.1) ใช้เมื่อผู้ใช้บอกว่ามีไอเดีย ลูกค้าขออะไร อยากเพิ่มหรือเปลี่ยนฟีเจอร์ ขอเปลี่ยนสิ่งที่ตกลงไปแล้ว (CR) หรือพูดว่า "เขียน intent"
---

# Write Intent

เป้าหมาย: บันทึกความต้องการด้วยคำพูดของคนที่ขอ เป็น Intent issue ที่ PM ตัดสินใจรับหรือไม่รับได้ ยังไม่ใช่ Spec และไม่ใช่วิธีทำ

## ขั้นตอน

1. **ให้ผู้ใช้เล่าก่อน**: วันนี้ทำอะไรไม่ได้ ใครได้รับผลกระทบ ถ้าดีขึ้นจะเป็นอย่างไร และอะไรที่ไม่ได้ต้องการ
2. **ถามแบบ Analyst ทีละ 1–2 คำถาม** จนชัดเรื่อง Scope, ผู้ใช้และ Role, ข้อจำกัด (เวลา, ระบบที่เกี่ยวข้อง, Compliance) และวิธีวัดว่าสำเร็จ หยุดถามเมื่อ PM อ่านแล้วตัดสินใจได้
3. **หางานซ้ำหรืองานที่เกี่ยวข้อง**: `gh issue list --label kind/intent --state all --search "<คำสำคัญ>"` และ `ls specs/changes/`
   * ถ้าเป็นการเปลี่ยนสิ่งที่มี `spec.md` อยู่แล้ว ให้เลือกประเภท **Change** และกรอก `Amends` เป็น Path ของ spec นั้น ถ้า spec นั้นมี Status `BASELINED` ให้บอกผู้ใช้ว่าต้องตกลงกับลูกค้าตาม SOP (`LNK-010`) ด้วย
4. **ร่าง Body ตามหัวข้อของฟอร์ม**: Problem, Proposed outcome, Affected users & systems, Constraints, Out of scope, Open questions, Type, Amends
   * ใช้คำของผู้ใช้ ห้ามแต่ง Requirement เพิ่ม สิ่งที่ยังไม่รู้ให้ใส่ใน Open questions
   * ห้ามใส่วิธีทำ (Table, Endpoint, Library) เพราะเป็นงานของ Stage Design
   * เขียนเป็นภาษาไทย ศัพท์เทคนิคใช้ภาษาอังกฤษ
5. **แสดงร่างให้ผู้ใช้แก้** จนผู้ใช้ยืนยัน
6. **สร้าง Issue เมื่อผู้ใช้สั่งเท่านั้น**: `gh issue create --title "[INTENT] <สรุป>" --label kind/intent --label status/triage --body-file <ไฟล์ชั่วคราว>` แล้วแจ้ง URL
   * ห้ามติด Label `status/accepted` เอง PM เป็นคนรับเรื่อง (Always-pause ใน AGENTS.md หมวด 5)
