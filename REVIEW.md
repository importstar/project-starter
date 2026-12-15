# 🔍 PR Review Guide (REVIEW.md)

> ขั้นตอน Review PR ที่ AI Reviewer (เช่น `/pstack:interrogate` หรือ Code review agent ตัวอื่น) และคนใช้ร่วมกัน (AGENTS.md หมวด 5.4)
> ไฟล์นี้บอก **วิธี** Review เท่านั้น กฎของโปรเจกต์ทั้งหมดอยู่ที่ `AGENTS.md` ถ้าต้องการเพิ่มกฎ ให้เพิ่มที่ `AGENTS.md` แล้วอ้างจากที่นี่
> Owner: Tech Lead แก้ผ่าน PR

---

## 1. แยกประเภท PR ก่อน

| ประเภท | ดูจาก | Review ด้วย |
| :--- | :--- | :--- |
| **Code PR** | แก้ `apps/` | หมวด 2 ทั้ง 6 Pass |
| **Spec PR** | แก้ `specs/changes/` | หมวด 3 |
| **อื่นๆ** | Governance, Template, เอกสาร | Pass 4–6 ของหมวด 2 เท่าที่เกี่ยวข้อง |

## 2. Code PR

อ่านก่อน:
1. Plan issue ที่ PR ปิด (`Closes #N`): `gh issue view <N> --json labels,body,comments`
2. `spec.md` ที่ Plan issue อ้างถึง (Part A สำหรับ AC และ Part B สำหรับ Design)
3. ผลของ Subagent `verifier` และ Output ของคำสั่งตรวจสอบที่แนบใน PR

ถ้าไม่มี Plan issue หรือ Plan issue ไม่มี Label `status/approved` ให้รายงานเป็น Important ข้อแรกแล้วหยุด งาน Chore ที่ Plan issue ใส่ Intent และ Spec เป็น `N/A: <เหตุผล>` (ตั้งต้น `apps/`, Dependency, Refactor) ให้ข้าม Pass 2–3 และตรวจว่าไม่มีพฤติกรรมที่ AC กำหนดเปลี่ยนไป

| Pass | ตรวจอะไร | อ้างอิง |
| :--- | :--- | :--- |
| 1. Plan | Diff ตรงกับ Files that change และ Order of work หรือ Plan issue ถูกแก้พร้อมเหตุผลแล้ว | AGENTS.md หมวด 5.3 |
| 2. AC | ทุก AC ใน Part A มี Test ตามตาราง Proof และ Test ตรวจพฤติกรรมจริง ไม่ใช่ตรวจว่าโค้ดถูกเรียก | `spec.md` Part A, Plan issue |
| 3. Design | Schema, Endpoint และ Error contract ตรงกับ Part B ไม่มี Table, Endpoint หรือ Library ที่ Part B ไม่ได้ระบุ | AGENTS.md หมวด 3 ข้อห้ามข้อ 1, `spec.md` Part B |
| 4. Correctness | Logic ผิด, Edge case ที่ไม่ได้จัดการ, Race condition, Error ที่ถูกกลืน | AGENTS.md หมวด 3 (DOs) |
| 5. Security | Secret ในโค้ด, Input ที่ไม่ผ่าน Schema validation, Auth/RBAC ไม่ตรง Part A, OWASP Top 10 | AGENTS.md หมวด 3 ข้อห้ามข้อ 3, DOs ข้อ 2 |
| 6. Rules | Type hint ครบ, ไม่มี Library ใหม่ที่ไม่ได้อนุมัติ, ใช้ Design Tokens, ไม่ได้ลบหรือแก้ Test เดิมให้ผ่าน | AGENTS.md หมวด 3 |

## 3. Spec PR

1. ผลของ Subagent `spec-reviewer` ต้องเป็น `READY`
2. Intent issue ที่ PR อ้าง (`Refs #N`) มี Label `status/accepted` และ Part A ตรงกับ Problem / Outcome ใน Intent
3. Areas of Concern ได้รับการตัดสินแล้วทุกข้อ และ Library ใหม่มีชื่อ Tech Lead ที่อนุมัติ
4. ถ้าแก้ Part A ของ spec ที่ `BASELINED`: ต้องอ้าง Intent ประเภท Change ที่ `status/accepted` และมีแถวใหม่ใน Change Log (AGENTS.md หมวด 5.2 ข้อ 5)

## 4. ระดับของ Finding

* **Important**: ทำให้ AC ไม่ผ่าน, ทำให้ระบบพังหรือข้อมูลเสีย, ช่องโหว่ความปลอดภัย, ผิดกฎใน `AGENTS.md` หมวด 3 หรือ Diff ไม่ตรงแผนโดยไม่มีเหตุผล
* **Nit**: เรื่องที่ไม่ทำให้ผลลัพธ์ผิด เช่น การตั้งชื่อหรือการจัดโครงสร้างที่อ่านง่ายกว่า **รายงาน Nit ไม่เกิน 5 ข้อ** ที่เหลือให้บอกเป็นจำนวน
* ทุก Finding ต้องระบุ `ไฟล์:บรรทัด` สถานการณ์ที่ทำให้พัง และสิ่งที่ควรแก้

## 5. ไม่ต้อง Review

* สิ่งที่ CI หรือ `lefthook.yml` ตรวจอยู่แล้วจริง ให้ดูใน `.github/workflows/` และ `lefthook.yml` ก่อน (ตอนนี้มี Secret pattern, Local-only files, Trailing whitespace และโครงสร้างของ `specs/`) ส่วน Lint และ Format ยังต้องตรวจจาก Output ที่แนบใน PR จนกว่าจะเพิ่มเข้า CI
* Lockfile และไฟล์ที่ Generate อัตโนมัติ

## 6. ผลของ Review

* AI Reviewer ไม่ Approve และไม่ Block เอง Finding เป็นข้อมูลให้คนตัดสินใจ (AGENTS.md หมวด 5.4)
* Finding ที่เจอซ้ำใน PR หลายอัน ให้เสนอเพิ่มเป็นกฎใน `AGENTS.md` หรือเป็น Check ใน CI
