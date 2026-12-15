## 📌 Description & Context
<!-- สรุปการเปลี่ยนแปลงและปัญหาที่แก้ ลบส่วนที่ไม่เกี่ยวกับประเภท PR นี้ออก (ดู REVIEW.md หมวด 1) -->

<!-- Code PR: -->
Closes #<!-- เลข Plan issue (AGENTS.md หมวด 5.3) -->
<!-- Spec PR: -->
Refs #<!-- เลข Intent issue -->

* **Spec**: `specs/changes/<N>-<slug>/spec.md`

---

## 📝 Spec PR (แก้ `specs/changes/`)
- [ ] Subagent `spec-reviewer` ได้ผล `READY` (แนบผลด้านล่าง)
- [ ] Intent issue มี Label `status/accepted`
- [ ] Areas of Concern ตัดสินครบ และ Library ใหม่ (ถ้ามี) มีชื่อ Tech Lead ที่อนุมัติ
- [ ] ถ้าแก้ Part A ของ spec ที่ `BASELINED`: อ้าง Intent ประเภท Change และเพิ่มแถวใน Change Log แล้ว

## 🧭 Code PR (แก้ `apps/`)

### Plan
- [ ] Plan issue มี Label `status/approved` ก่อนเริ่ม Implement
- [ ] Diff ตรงกับ Plan issue หรือแก้ Plan issue และ Comment เหตุผลแล้ว ก่อน Push
- [ ] ติ๊ก Task list ใน Plan issue ตามงานที่ทำจริงแล้ว

### Design
- [ ] Table, Endpoint, Library และ Error contract ตรงกับ Part B ของ `spec.md`
- [ ] Database Migration มีทั้ง Up และ Down (ถ้ามี)

### Definition of Done
- [ ] Lint, Format และ Type-check ผ่าน 100% ไม่มี `any` หรือ `@ts-ignore`
- [ ] ทุก AC ในตาราง Proof มี Test และ Test ทั้งหมดผ่าน
- [ ] ไม่ได้ลบ, Skip หรือแก้ Test เดิมให้ผ่าน (ถ้าแก้เพราะ Requirement เปลี่ยน ให้อ้าง Intent ประเภท Change)
- [ ] Bug fix: มี Failing test ที่ Commit ก่อนการแก้โค้ด
- [ ] ไม่มี Hardcode Credentials หรือ Secrets
- [ ] UI ใช้ค่าจาก `tokens.json`
- [ ] งานสุดท้ายของ spec: เปลี่ยน Status ใน `spec.md` เป็น `DONE` และเพิ่ม `Closes #<เลข Intent>`

---

## 🧪 Verification
<!-- แนบ Output จริงของคำสั่งใน AGENTS.md หมวด 4 และรายงานของ verifier หรือ spec-reviewer ห้ามเขียนแค่ว่า "ผ่าน" -->

<details>
<summary>Output</summary>

```text
```

</details>
