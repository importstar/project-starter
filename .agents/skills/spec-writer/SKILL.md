---
name: spec-writer
description: เขียนหรือแก้ spec.md (ต้องเป็นแบบไหนจึงถือว่าเสร็จ: Requirement, Acceptance Criteria และ Design) ของ intent ที่ Merge แล้ว ที่ intent/<NNN>-<slug>/spec.md ตาม AGENTS.md หมวด 5 ใช้เมื่อผู้ใช้ขอ "เขียน spec ของ 012", "ทำ AC", "ออกแบบงานนี้", แก้ spec ตาม CR หรือ Rework หรือขอให้ร่างรายการ Task จาก spec
---

# Spec Writer

เป้าหมาย: `intent/<NNN>-<slug>/spec.md` ที่ทีมแตก Issue, วางแผน และเขียน Test ตามได้ทันที Part A บอกว่าต้องเป็นแบบไหนจึงถือว่าเสร็จ (Requirement และ AC) Part B บอกวิธีทำระดับ Design และต้องชี้ Areas of Concern ให้ชัด spec ที่ Merge แล้วต้องไม่มีคำถามค้าง

## ขั้นตอน

1. **ตรวจว่า intent ถูก Merge แล้ว**: `git fetch origin` แล้ว `git show origin/main:intent/<NNN>-<slug>/intent.md` ถ้าไม่พบ ให้หยุดและบอกผู้ใช้ว่าต้อง Merge intent ก่อน
2. **อ่านบริบท**:
   * `intent.md`: Problem, Proposed outcome, Constraints, Out of scope และ Decisions
   * `AGENTS.md` หมวด 1 และ 3, `docs/product/` และ spec อื่นที่เกี่ยวข้อง (`grep -rln "<คำสำคัญ>" intent/*/spec.md`)
   * งาน UI: `tokens.json` และ Design ที่ลงทะเบียนเป็น `LNK` ใน `docs/LINKS.md`
   * โค้ดส่วนที่เกี่ยวข้องใน `apps/` เพื่อให้ Part B เข้ากับระบบเดิม
3. **ค้นก่อนถาม**: เรื่องที่มีในหัวข้อ Decisions ของ intent หรือ spec อื่นแล้ว ให้ใช้ตามนั้นและอ้างที่มา ห้ามถามซ้ำ
4. **Part A (Requirements)**: คัดลอก `intent/_template/spec.md` แล้วเขียน User Story, RBAC, UX references, AC, Out-of-Scope และ Decisions
   * ทุก Business rule ใน AC ต้องมาจาก intent หรือมีแถวใน Decisions ห้ามแต่งเอง
   * เรื่องที่ไม่รู้ให้ถามผู้ใช้ (AL) ทันที ถ้ายังตัดสินไม่ได้ ให้ย้ายไป Out-of-Scope และเสนอให้เปิด intent ใหม่ภายหลัง ห้ามใส่ TBD (CI ตรวจ)
5. **Part B (Design)**: ต้องมีเมื่องานแตะหมวดของ Risk High หรือเพิ่ม Library (AGENTS.md หมวด 5.4) นอกนั้นใส่ `N/A: <เหตุผล>` ฝั่ง Dev ใช้ `/pstack:architect` หรือ `/pstack:how` ช่วยออกแบบได้
6. **Areas of Concern**: ระบุทุกจุดที่ Policy ขัดกันเอง ขัดกับกฎใน `AGENTS.md` ใช้ Library นอก Tech Stack (Tech Lead ต้องอนุมัติ) หรือมีความเสี่ยงด้าน Security พร้อมชื่อผู้ตัดสิน ทุกข้อต้องได้ผลการตัดสินก่อน Merge ห้ามซ่อน
   * เขียนชื่อ Library เป็น `code` ตรงตามชื่อที่ติดตั้ง เช่น `httpx` หรือ `@tanstack/svelte-query` เพราะ Hook และ CI อนุมัติ Library จากชื่อใน spec ที่ Merge แล้ว
7. **ตรวจ**: รัน Subagent `spec-reviewer` แล้วแก้ตามผลจนได้ `READY`
8. **เปิด PR เมื่อผู้ใช้สั่ง**: Branch `NNN-<เลข Parent>-spec` ชื่อ PR `[NNN] Spec: <ชื่องาน>` และใส่ `Refs #<เลข Parent>`
   * AL อนุมัติ Part A และ Lead อนุมัติ Part B ผู้อนุมัติต้องไม่ใช่ผู้เขียน Agent ห้าม Approve หรือ Merge เอง
9. **ร่างรายการ Task เมื่อ TL ขอ** (หลัง spec ถูก Merge): เสนอ Sub-issue ชื่อ `[NNN] <ส่วน>: <งาน>` แต่ละใบมีหัวข้อใน spec ที่อ้าง, Risk และ Size ที่เสนอ และระบุว่าต้องมี `plan.md` ไหม แต่ละใบต้องมีเจ้าของ 1 คน จบใน 1 Sprint และแก้ไฟล์ไม่ซ้อนกันเท่าที่ทำได้ สร้าง Issue เมื่อผู้ใช้สั่งเท่านั้น
10. **แก้ spec ที่ Merge แล้ว** (CR หรือ Rework): แก้เฉพาะส่วนที่เปลี่ยน รักษา ID ของ AC เดิม และเพิ่มแถวใน Change Log ถ้าเป็น CR ให้ใส่เลขเอกสาร CR และเวอร์ชัน ถ้ายังไม่เซ็นให้เก็บเป็น Draft PR ไว้ก่อน (AGENTS.md หมวด 5.7) ถ้า `intent.md` ต้องเปลี่ยนด้วย เช่น Out of scope หรือหัวข้อ Change requests ให้ใช้ Skill `intent-writer` ใน PR เดียวกัน

## Best practices

### Acceptance Criteria
* **AC 1 ข้อทดสอบพฤติกรรม 1 อย่าง**:
  * Given: สถานะเริ่มต้นพร้อมข้อมูลจริง
  * When: การกระทำเดียว
  * Then: ผลที่สังเกตได้ เช่น ข้อความบนหน้าจอ สถานะ ค่าในระบบ หรือ Record ที่เกิดขึ้น
* **ใช้ค่าจริง**: จำนวนเงิน ขอบเขตตัวเลข เวลา ("ภายใน 2 วินาที") และข้อความ Error ที่ผู้ใช้จะเห็นทุกตัวอักษร
* **ครอบคลุม**: Happy path, Validation error, สิทธิ์ (Role ที่ไม่มีสิทธิ์ใน RBAC ต้องถูกปฏิเสธ), Edge case (ค่าว่าง, ค่าขอบ, Concurrency, Timeout) และกรณีระบบภายนอกล้ม
* **ใช้ "ต้อง" ไม่ใช้ "ควร"**: AC ที่มีคำว่า "ควร", "เหมาะสม" หรือ "รวดเร็ว" ทดสอบไม่ได้
* **ID ถาวร**: `AC-1`, `AC-2`, ... Issue, Test และแผนอ้าง ID นี้ ห้ามเรียงเลขใหม่ AC ที่เลิกใช้ให้ขีดฆ่าพร้อมเหตุผล
* **ทุก AC ต้องมี Test**: ตาราง Test Strategy ใน Part B ต้องมีครบทุก AC

### Part A กับ Part B
* Part A เขียนสิ่งที่ผู้ใช้เห็นและ Business rule ไม่มี Table, Endpoint หรือ Library
* Part B เขียน Design เท่าที่การวางแผนต้องใช้ เช่น Schema, Contract และ Error code ไม่ใช่รายการไฟล์หรือลำดับงาน เพราะสิ่งนั้นอยู่ในแผนของแต่ละ Task
* Part B ต้องตอบได้ว่าพังแล้วย้อนกลับอย่างไร (Rollback ของ Migration) และ Error ทุกตัวตอบกลับด้วย Standard Error Response Format

### ขนาดและการอ้างอิง
* spec 1 ฉบับต่อ 1 intent ถ้า AC เกินประมาณ 15 ข้อ หรือมีหลาย User Story ที่ส่งมอบแยกกันได้ ให้เสนอแยก intent
* อ้างของที่อยู่ที่อื่นแทนการคัดลอก: Design ใช้ `LNK-XXX` TOR ใช้เลขเอกสาร และ spec อื่นใช้ Path

### ❌ ไม่ควรทำ
* ทิ้งคำถามค้าง TBD หรือ "เลื่อนไปคุยทีหลัง" ไว้ใน spec ถ้ายังไม่ตัดสิน ให้ย้ายไป Out-of-Scope
* เขียน Task list หรือรายการไฟล์ใน spec
* เรียง ID ของ AC ใหม่ หรือลบ AC ทิ้งโดยไม่มีเหตุผล
* ซ่อน Policy ที่ขัดกัน หรือ Library ใหม่ไว้ใน Part B โดยไม่ยกขึ้นมาใน Areas of Concern

### ตัวอย่าง AC

| ไม่ดี | ดี |
| :--- | :--- |
| ระบบควรแบ่งจ่ายได้อย่างถูกต้อง | **AC-2** Given บิล 1,000.00 บาท และผู้ใช้เลือก 3 บัตร When กดยืนยันโดยไม่แก้ยอด Then ระบบแบ่งเป็น 333.34, 333.33 และ 333.33 บาท |
| แสดง Error เมื่อข้อมูลผิด | **AC-4** Given ผู้ใช้ใส่ยอดรวมของทุกบัตรไม่เท่ากับยอดบิล When กดยืนยัน Then แสดงข้อความ "ยอดรวมต้องเท่ากับ 1,000.00 บาท" และไม่สร้างรายการชำระเงิน |
