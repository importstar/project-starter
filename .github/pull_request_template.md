<!-- ชื่อ PR: [NNN] <สรุป> หรือ [BUG] / [CHORE] <สรุป> (AGENTS.md หมวด 5.3) ลบส่วนที่ไม่เกี่ยวกับ PR นี้ออก (ดู REVIEW.md หมวด 1) -->

## 📌 ที่มา
<!-- Intent PR หรือ Spec PR: -->
Refs #<!-- เลข Parent issue -->
<!-- Code PR: -->
Closes #<!-- เลข Task, Bug หรือ Chore issue -->

* **Intent**: `intent/<NNN>-<slug>/` · **Risk**: Low | Medium | High · **Size**: S | M | L
* **CR**: <!-- กรอกเมื่อ PR นี้ลบ ย้าย Skip หรือแก้ Test เดิม: เลขเอกสาร CR และเวอร์ชัน หรือแถว Rework ใน Change Log ของ spec ถ้าไม่แตะ Test เดิมให้เว้นว่าง (CI ตรวจ) -->

---

## 📝 Intent PR หรือ Spec PR
- [ ] ไม่มีคำถามค้าง ข้อตกลงจาก Comment ถูกบันทึกในหัวข้อ Decisions แล้ว
- [ ] Intent PR: อ้างเลขและเวอร์ชันของ TOR หรือ CR และไม่มีวิธีทำปนอยู่
- [ ] Spec PR: Subagent `spec-reviewer` ได้ผล `READY` (แนบผลด้านล่าง)
- [ ] CR: ใส่เลขเอกสาร CR และเวอร์ชันใน `intent.md` และเพิ่มแถวใน Change Log ของ `spec.md` แล้ว

## 🧭 Code PR: แผน
<!-- ถ้ามี plan.md (Risk High หรือ Dev ที่ยังใหม่ทำ Size M ขึ้นไป) ให้ลิงก์ไฟล์แทน 4 หัวข้อนี้ -->

**ไฟล์ที่จะเปลี่ยน**

**ลำดับงาน**

**ความเสี่ยง**

**Test ที่ใช้พิสูจน์** (AC → Test)

### Definition of Done
- [ ] Test เขียนจาก AC ใน spec ก่อนหรือพร้อมโค้ด และผ่านทั้งหมด
- [ ] Diff ตรงกับแผน หรือแก้แผนแล้ว (plan.md ใน Commit เดียวกัน หรือแก้ PR description)
- [ ] Bug: Branch `NNN-<issue>-bug-slug` หรือ `bug-<issue>-slug` Commit Test ที่ Fail ก่อนแก้โค้ด และไม่แตะ Test นั้น (CI ตรวจลำดับ Commit และ Bug จาก Production environment เก็บเป็น Regression test ถาวร)
- [ ] ไม่ได้ลบ, Skip หรือแก้ Test เดิมให้ผ่าน (ถ้าแก้เพราะ spec เปลี่ยน ให้กรอก **CR** ในหัวข้อที่มา)
- [ ] Lint, Format และ Type-check ผ่าน ไม่มี `any` หรือ `@ts-ignore`
- [ ] Table, Endpoint และ Library ตรงกับ Part B ของ `spec.md` (Library ใหม่ต้องมีชื่อเป็น `code` ใน spec บน main ไม่อย่างนั้น CI Fail)
- [ ] ไม่มี Hardcode Credentials หรือ Secrets
- [ ] UI ใช้ค่าจาก `tokens.json` และแนบ Screenshot แล้ว

---

## 🧪 ผล Test และ Screenshot
<!-- แนบ Output จริงของคำสั่งใน AGENTS.md หมวด 4, รายงานของ verifier หรือ spec-reviewer และ Screenshot ของ UI ห้ามเขียนแค่ว่า "ผ่าน" -->

<details>
<summary>Output</summary>

```text
```

</details>
