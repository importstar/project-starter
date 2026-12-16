<!-- ชื่อ PR: [NNN] <สรุป> หรือ [BUG] / [CHORE] <สรุป> (AGENTS.md หมวด 5.3) ลบส่วนที่ไม่เกี่ยวกับ PR นี้ออก (ดู REVIEW.md หมวด 1) -->

## 📌 ที่มา
<!-- Intent PR หรือ Spec PR: -->
Refs #<!-- เลข Parent issue -->
<!-- Code PR: -->
Closes #<!-- เลข Task, Bug หรือ Chore issue -->

* **Intent**: `intent/<NNN>-<slug>/` · **Risk**: Low | Medium | High · **Size**: S | M | L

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
- [ ] Bug: Commit Test ที่ Fail ก่อนแก้โค้ด และไม่แตะ Test นั้น (Bug จาก Production environment เก็บเป็น Regression test ถาวร)
- [ ] ไม่ได้ลบ, Skip หรือแก้ Test เดิมให้ผ่าน (ถ้าแก้เพราะ spec เปลี่ยน ให้อ้าง CR)
- [ ] Lint, Format และ Type-check ผ่าน ไม่มี `any` หรือ `@ts-ignore`
- [ ] Table, Endpoint และ Library ตรงกับ Part B ของ `spec.md`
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
