# 🔍 PR Review Guide (REVIEW.md)

> ขั้นตอน Review PR ที่ AI Reviewer (Claude GitHub App, `/pstack:interrogate` หรือ Code review agent ตัวอื่น) และคนใช้ร่วมกัน (AGENTS.md หมวด 5.6)
> ไฟล์นี้บอก **วิธี** Review เท่านั้น กฎของโปรเจกต์ทั้งหมดอยู่ที่ `AGENTS.md` ถ้าต้องการเพิ่มกฎ ให้เพิ่มที่ `AGENTS.md` แล้วอ้างจากที่นี่
> Owner: Tech Lead แก้ผ่าน PR

---

## 1. แยกประเภท PR ก่อน

| ประเภท | ดูจาก | Review ด้วย | ผู้อนุมัติ (ต้องไม่ใช่ผู้เขียน) |
| :--- | :--- | :--- | :--- |
| **Intent PR** | แก้ `intent/*/intent.md` | หมวด 3 | คนที่ถือหมวก PO อีกคน |
| **Spec PR** | แก้ `intent/*/spec.md` | หมวด 4 | AL (Part A) และ Lead (Part B) |
| **Code PR** | แก้ `apps/` หรือ `intent/*/plans/` | หมวด 2 | ตาม Risk ใน AGENTS.md หมวด 5.4 |
| **อื่นๆ** | Governance, Template, เอกสาร | Pass 4–6 ของหมวด 2 เท่าที่เกี่ยวข้อง | Tech Lead |

ทุก PR: ชื่อขึ้นต้นด้วย `[NNN]`, `[BUG]` หรือ `[CHORE]` และอ้าง Issue ถูกแบบ (`Refs #<parent>` สำหรับ intent และ spec, `Closes #<task>` สำหรับโค้ด) ตาม AGENTS.md หมวด 5.3

## 2. Code PR

Lead ตัดสิน 3 เรื่อง: ครอบคลุม spec ไหม ตรงกับแผนไหม และความเสี่ยงยอมรับได้ไหม

อ่านก่อน:
1. Issue ที่ PR ปิด (`Closes #N`): `gh issue view <N> --json title,body` และหัวข้อใน spec ที่ Issue อ้าง
2. แผน: `intent/<NNN>-*/plans/<N>-*.md` ถ้ามี ไม่อย่างนั้นใช้ 4 หัวข้อใน PR description
3. ผลของ Subagent `verifier`, Output ของคำสั่งตรวจสอบ และ Screenshot ที่แนบใน PR

ถ้า Issue เป็น Risk High แต่ไม่มี `plan.md` ที่ Lead อนุมัติก่อนมีโค้ด หรือ PR ไม่มีแผน 4 หัวข้อ ให้รายงานเป็น Important ข้อแรกแล้วหยุด งาน `[CHORE]` ที่ไม่มี intent ให้ข้าม Pass 2–3 และตรวจว่าไม่มีพฤติกรรมที่ AC กำหนดเปลี่ยนไป

| Pass | ตรวจอะไร | อ้างอิง |
| :--- | :--- | :--- |
| 1. Plan | Diff ตรงกับไฟล์ที่จะเปลี่ยนและลำดับงาน หรือแผนถูกแก้ใน Commit เดียวกันแล้ว | AGENTS.md หมวด 5.4 |
| 2. AC | ทุก AC ที่ Issue อ้างมี Test และ Test ตรวจพฤติกรรมจริง ไม่ใช่ตรวจว่าโค้ดถูกเรียก Bug fix มี Test ที่ Fail ถูก Commit ก่อนการแก้ | `spec.md` Part A, AGENTS.md หมวด 3 DO ข้อ 5 |
| 3. Design | Schema, Endpoint และ Error contract ตรงกับ Part B ไม่มี Table, Endpoint หรือ Library ที่ Part B ไม่ได้ระบุ | AGENTS.md หมวด 3 ข้อห้ามข้อ 1, `spec.md` Part B |
| 4. Correctness | Logic ผิด, Edge case ที่ไม่ได้จัดการ, Race condition, Error ที่ถูกกลืน, Code smell | AGENTS.md หมวด 3 (DOs) |
| 5. Security | Secret ในโค้ด, Input ที่ไม่ผ่าน Schema validation, Auth/RBAC ไม่ตรง Part A, ข้อมูลส่วนบุคคลใน Log, OWASP Top 10 | AGENTS.md หมวด 3 ข้อห้ามข้อ 3, DOs ข้อ 2 |
| 6. Rules | Convention ของโปรเจกต์, Type hint ครบ, ไม่มี Library ใหม่ที่ไม่ได้อนุมัติ, ใช้ Design Tokens, ไม่ได้ลบหรือแก้ Test เดิมให้ผ่าน | AGENTS.md หมวด 3 |

**คน Review ตาม Risk** (AGENTS.md หมวด 5.6): ใช้ผล Test และ Screenshot ที่แนบมาแทนการกดทดสอบเอง ยกเว้น Risk High ที่ Lead ต้องทดสอบเองด้วย

## 3. Intent PR

1. ตอบว่าทำไมต้องทำและต้องการผลลัพธ์อะไร ไม่มีวิธีทำ (Table, Endpoint, Library, หน้าจอ) ยกเว้นข้อจำกัดที่ผู้ขอกำหนด
2. ที่มาอ้างเลขเอกสารและเวอร์ชันของ TOR หรือ CR และลิงก์ (ถ้ามี) ตั้งสิทธิ์แล้ว
3. Outcome วัดได้ และ Out of scope เจาะจง
4. หัวข้อ Decisions มีผู้ตัดสิน วันที่ และหลักฐานทุกแถว ไม่มีคำถามค้างหรือ TBD
5. มีเหตุผลของ Risk ใต้ Constraints และมี Parent issue `[NNN]` ที่ตั้ง Risk, Size และ Target date ใน Project แล้ว
6. ขนาดไม่เกิน XL ถ้าคาดว่าเกิน 10 Issue ให้เสนอแยก intent

## 4. Spec PR

1. ผลของ Subagent `spec-reviewer` ต้องเป็น `READY`
2. `intent.md` ของโฟลเดอร์เดียวกันถูก Merge แล้ว และ Part A ตอบ Problem และ Outcome ของ intent
3. Areas of Concern ได้รับการตัดสินแล้วทุกข้อ และ Library ใหม่มีชื่อ Tech Lead ที่อนุมัติ
4. spec ที่เคย Merge แล้ว: ID ของ AC ไม่ถูกเรียงใหม่ และมีแถวใหม่ใน Change Log ถ้าเป็น CR ต้องมีเลขเอกสาร CR และเวอร์ชัน (AGENTS.md หมวด 5.7)

## 5. ระดับของ Finding

* **Important**: ทำให้ AC ไม่ผ่าน, ทำให้ระบบพังหรือข้อมูลเสีย, ช่องโหว่ความปลอดภัย, ผิดกฎใน `AGENTS.md` หมวด 3 หรือ Diff ไม่ตรงแผนโดยไม่มีเหตุผล
* **Nit**: เรื่องที่ไม่ทำให้ผลลัพธ์ผิด เช่น การตั้งชื่อหรือการจัดโครงสร้างที่อ่านง่ายกว่า **รายงาน Nit ไม่เกิน 5 ข้อ** ที่เหลือให้บอกเป็นจำนวน
* ทุก Finding ต้องระบุ `ไฟล์:บรรทัด` สถานการณ์ที่ทำให้พัง และสิ่งที่ควรแก้

## 6. ไม่ต้อง Review

* สิ่งที่ CI หรือ `lefthook.yml` ตรวจอยู่แล้วจริง ให้ดูใน `.github/workflows/` และ `lefthook.yml` ก่อน (ตอนนี้มี Secret pattern, Local-only files, Trailing whitespace, โครงสร้างของ `intent/`, ตำแหน่งของไฟล์แผน, คำว่า TBD, Library ใหม่ที่ไม่มีชื่อใน spec, Test เดิมที่ถูกลบ ย้าย Skip หรือแก้โดยไม่มี `CR:` และลำดับ Commit ของ Bug fix) ถ้า PR อ้าง `CR:` เพื่อแก้ Test เดิม ให้ตรวจว่า spec เปลี่ยนจริงและ Test ใหม่ตรงกับ spec ฉบับนั้น ส่วน Lint และ Format ยังต้องตรวจจาก Output ที่แนบใน PR จนกว่าจะเพิ่มเข้า CI
* Lockfile และไฟล์ที่ Generate อัตโนมัติ

## 7. ผลของ Review

* AI Reviewer ไม่ Approve และไม่ Block เอง Finding เป็นข้อมูลให้คนตัดสินใจ และ AI review ไม่นับเป็นการอนุมัติ (AGENTS.md หมวด 5.6)
* เมื่อมี Comment ที่ขึ้นต้นด้วย `@claude` ให้ตอบตามขั้นตอนในไฟล์นี้
* Finding ที่เจอซ้ำใน PR หลายอัน ให้เสนอเพิ่มเป็นกฎใน `AGENTS.md` หรือเป็น Check ใน CI
