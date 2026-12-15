---
name: write-spec
description: ร่างหรือแก้ spec.md ของงานหนึ่งชิ้นจาก Intent issue ที่ได้ Label status/accepted แล้ว (Stage Design ใน AGENTS.md หมวด 5.2) ใช้เมื่อผู้ใช้ขอ "เขียน spec จาก #N", "ออกแบบงานนี้", "ทำ Requirement/AC" หรือแก้ spec ตาม Intent ประเภท Change (CR)
---

# Write Spec

เป้าหมาย: Spec ที่ทีม Dev วางแผนตามได้ทันที โดย Part A บอกว่าจะทำอะไร (Requirements, AC) และ Part B บอกว่าจะทำอย่างไร (Design) พร้อมชี้ประเด็นที่ต้องตัดสินใจ

## ขั้นตอน

1. **อ่าน Intent**: `gh issue view <N> --json title,body,labels,comments` ถ้าไม่มี Label `status/accepted` ให้หยุดแล้วบอกผู้ใช้ว่า PM ต้องรับเรื่องก่อน
2. **อ่านบริบท**: `AGENTS.md` หมวด 1 และ 3, `specs/product/`, spec อื่นใน `specs/changes/` ที่เกี่ยวข้อง และ `tokens.json` ถ้ามี UI
3. **เลือกไฟล์**:
   * งานใหม่: คัดลอก `specs/changes/_template/` เป็น `specs/changes/<N>-<slug>/` โดย slug ต้องเป็นภาษาอังกฤษตัวเล็ก 2–5 คำคั่นด้วย `-` และบอกผลลัพธ์ ไม่ใช่วิธีทำ
   * Intent ประเภท Change (มี `Amends`): แก้ spec เดิมตาม Path นั้น แล้วเพิ่มแถวใน Change Log อ้าง #N ห้ามสร้างโฟลเดอร์ใหม่
4. **Part A (Requirements)**: แปลงจาก Intent ให้ AC ทุกข้อเป็น Given-When-Then ที่ทดสอบได้ ครอบคลุม Happy path, Validation error และ Edge case ห้ามแต่ง Business rule เอง ถ้าไม่รู้ให้ถามผู้ใช้ หรือใส่ใน Open Questions
5. **Part B (Design)**: ต้องมีเมื่องานเพิ่ม Table, Endpoint, Library, External integration หรือแก้ Auth นอกจากนั้นให้ใส่ `N/A: <เหตุผล>` ฝั่ง Dev ใช้ `/pstack:architect` หรือ `/pstack:how` ช่วยออกแบบได้
   * Library ที่ไม่อยู่ใน Tech Stack (AGENTS.md หมวด 1) ให้ใส่ใน Areas of Concern เพราะ Tech Lead ต้องอนุมัติ
6. **Areas of Concern**: ระบุทุกจุดที่ขัดกับกฎใน `AGENTS.md`, Requirement ที่ขัดกันเอง หรือมีความเสี่ยงด้าน Security อย่างชัดเจน ห้ามซ่อน
7. **ตรวจ**: รัน Subagent `spec-reviewer` แล้วแก้ตามผลจน `READY`
8. **เปิด PR เมื่อผู้ใช้สั่ง**: Branch `spec/<N>-<slug>` และใส่ `Refs #N` ใน PR description การ Merge PR นี้ (PM Approve Part A และ Tech Lead Approve Part B) คือการยอมรับ Spec
   * ห้ามตั้ง Status เป็น `BASELINED` เอง PM ตั้งค่านี้หลังตกลงกับลูกค้าตาม SOP
