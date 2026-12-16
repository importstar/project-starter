# Plan #[issue]: [ชื่อ Task]

> คัดลอกเป็น `intent/<NNN>-<slug>/plans/<เลข issue>-<slug>.md` เฉพาะ Issue ที่เป็น Risk High หรือ Dev ที่ยังใหม่ทำ Issue Size M ขึ้นไป (AGENTS.md หมวด 5.4)
> งานอื่นให้เขียน 4 หัวข้อนี้ใน PR description แทน
> เปิด Draft PR ที่มีไฟล์นี้เป็น Commit แรก รอ Lead อนุมัติใน PR แล้วจึง Push โค้ดตามเข้า PR เดียวกัน ถ้า Implement ไม่ตรงแผน ให้แก้ไฟล์นี้ใน Commit เดียวกัน

* **Issue**: #[issue] · **Risk**: [High] · **Size**: [M]
* **Spec**: [`../spec.md`](../spec.md) หัวข้อ [AC-1, AC-2, หัวข้อ 9]

---

## 1. ไฟล์ที่จะเปลี่ยน

| ไฟล์ | เปลี่ยนอะไร |
| :--- | :--- |
| `apps/api/...` | [...] |
| `apps/api/tests/...` | Test ใหม่สำหรับ AC-1, AC-2 |

## 2. ลำดับงาน

1. เขียน Failing test ตาม AC-1
2. [...]

## 3. ความเสี่ยง

* [อะไรอาจพัง ขั้นไหนเสี่ยงที่สุด และทางเลือกที่ไม่เลือกเพราะอะไร]

## 4. Test ที่ใช้พิสูจน์

| AC | Test | ประเภท |
| :--- | :--- | :--- |
| AC-1 | `test_...` | Integration |
