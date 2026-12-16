# 👥 Project Roles Catalog (ROLES.md)

> Role ที่ใช้ในโปรเจกต์นี้ และงานที่แต่ละ Role รับผิดชอบในลูป AI-native SDLC (`AGENTS.md` หมวด 5)
> AI Agent ใช้ไฟล์นี้ตอน Onboarding (`AGENTS.md` หมวด 0) เพื่อแนะนำ Role ให้เจ้าของเครื่องเลือก แล้วบันทึกผลลง `.local/profile.md` (ไฟล์นี้ไม่ถูก commit)
> หนึ่งคนถือได้หลาย Role เพิ่ม/แก้ Role ได้ผ่าน PR (Owner คือ PM และ Tech Lead)

---

## 1. รายการ Role

| Role ID | ชื่อ Role | งานหลัก | Stage หรือหน้าที่อนุมัติ | ไฟล์/พื้นที่ที่ดูแล | เครื่องมือ AI ที่แนะนำ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pm` | Project / Product Manager | เขียน intent ราย Feature จาก TOR ร่วมกับ TL, กำหนด Risk และ Size, วางแผนและปิด Sprint, ดูภาพรวมและรายงานสถานะจาก GitHub Project | Plan (intent), จัดการ Sprint | `intent/*/intent.md`, `docs/LINKS.md`, README (Quick Facts), GitHub Project (`LNK-009`) | Skill `intent-writer` |
| `al` | Account Lead | **Phase 1 และ 3 (นอก Repo)**: ปิดสัญญาและ TOR, ตกลง CR และนัด UAT กับลูกค้าตาม SOP **ใน Repo**: เขียนหรืออนุมัติ intent (หมวก PO), อนุมัติ Part A ของ spec, บันทึกคำขอ CR และการตัดสินของลูกค้าในหัวข้อ Decisions | ผู้เขียนหรือผู้อนุมัติ intent, ผู้อนุมัติ Part A ของ spec | `intent/*/intent.md`, Part A ของ `intent/*/spec.md` | Skill `intent-writer`, `spec-writer`, subagent `spec-reviewer` |
| `ux` | UX / UI Designer | User flow, Wireframe, Figma และ Design Tokens | ผู้ร่วม Design | `tokens.json`, `docs/product/` (UX guideline), หัวข้อ UX ใน spec | Skill `spec-writer` |
| `tech-lead` | Tech Lead / Architect | เลือก Tech Stack, ริเริ่ม intent งาน Technical, อนุมัติ Part B ของ spec, แตก spec เป็น Sub-issue พร้อม Risk, Size และ Iteration, อนุมัติ `plan.md`, Review PR, คัดแยก Bug, ประเมินผลกระทบของ CR, อนุมัติขึ้น Production environment ผ่าน Jenkins, ดูแลกฎของโปรเจกต์ | Lead: ผู้อนุมัติ Part B, `plan.md`, PR และ Deploy | `AGENTS.md`, `REVIEW.md`, `.github/`, `lefthook.yml`, `.agents/skills/`, `.claude/`, Jenkins (`LNK-011`) | `/pstack:architect`, `/pstack:how`, Skill `spec-writer` |
| `dev-fe` | Frontend Developer | วางแผนใน Plan mode, เขียน `plan.md` เมื่อต้องมี, พัฒนา `apps/web` แบบ TDD ใช้ Design Tokens, เปิด PR พร้อมผล Test และ Screenshot, Review PR ที่เป็น Risk Low ของคนอื่น | Design (Part B), Build, Test | `apps/web/`, `intent/*/plans/` ของ Task ตัวเอง | Plan mode, `/pstack:poteto-mode`, `/pstack:tdd`, subagent `verifier`, `/pstack:interrogate` |
| `dev-be` | Backend Developer | วางแผนใน Plan mode, เขียน `plan.md` เมื่อต้องมี, พัฒนา `apps/api`, Migration และ API Schema แบบ TDD, เปิด PR พร้อมผล Test, Review PR ที่เป็น Risk Low ของคนอื่น | Design (Part B), Build, Test | `apps/api/`, `intent/*/plans/` ของ Task ตัวเอง | Plan mode, `/pstack:poteto-mode`, `/pstack:tdd`, subagent `verifier`, `/pstack:interrogate` |
| `qa` | QA / Test Engineer | ตรวจว่า AC ทดสอบได้, ตรวจว่า Test พิสูจน์ AC จริง, E2E และ Regression, ช่วยเตรียม UAT ตาม SOP | Design (AC), Test | Test suites ใน `apps/*/`, `.github/ISSUE_TEMPLATE/03_bug_report.yml` | subagent `verifier`, `/pstack:interrogate` |
| `devops` | DevOps / Release | CI/CD, Jenkins, Environment, Secret (Vault), Deploy, Monitoring และ Incident | Deploy, Maintain | `.github/workflows/`, Jenkins (`LNK-011`), Infra config, `.env.example`, `docs/writeups/` | `/pstack:poteto-mode`, `/pstack:how` |

> **Full-stack Developer** ให้เลือกทั้ง `dev-fe` และ `dev-be`
> **Lead** คือคนที่ถือหมวก PM, TL หรือ PO ส่วน **หมวก PO** คือคนที่อนุมัติ intent ได้ (AL หรือ Lead) ในทีมเล็กคนเดียวอาจถือหลายหมวก แต่ต้องไม่อนุมัติงานที่ตัวเองเขียน (`AGENTS.md` หมวด 5.5)
> **ลูกค้า / Stakeholder** ไม่ใช้ Repo โดยตรง การตกลง Scope, CR, UAT และ Go-Live อยู่ใน Phase 1 และ 3 ตาม SOP (`LNK-010`) และส่งเรื่องใหม่ผ่าน AL

---

## 2. ชุด Role ที่พบบ่อยในทีมเล็ก

| สถานการณ์ | Role ที่เลือก |
| :--- | :--- |
| หัวหน้าทีมที่ยังเขียนโค้ด | `tech-lead`, `dev-be` (หรือ `dev-fe`) |
| PM ที่คุยกับลูกค้าและเขียน Spec เอง | `pm`, `al` |
| Designer ที่ทำ Frontend ด้วย | `ux`, `dev-fe` |
| Developer ที่ดูแล Deploy | `dev-be`, `devops` |
| ทีมคนเดียว | ทุก Role (Agent ยังต้องหยุดถามตามกฎ Always-pause ใน AGENTS.md) |

---

## 3. ข้อตกลงเรื่อง Role

1. **Role คือบริบท ไม่ใช่สิทธิ์อนุมัติ**: การประกาศ Role ใน `.local/profile.md` ไม่ได้ทำให้ยอมรับ Artifact ได้ ใครอนุมัติ Artifact ไหนให้ดูตารางใน `AGENTS.md` หมวด 5.5 และทำผ่าน PR Approval หรือขั้นอนุมัติใน Jenkins เท่านั้น
2. **ทำงานนอก Role ได้**: Agent ทักท้วงได้ 1 ครั้งเมื่องานอยู่นอกพื้นที่ของ Role ที่ประกาศไว้ (เช่น Role `ux` แก้ `apps/api/`) เมื่อผู้ใช้ยืนยันแล้วให้ทำต่อ และระบุใน PR ให้เจ้าของพื้นที่ช่วย Review
3. **งานคาบเกี่ยวหลาย Role**: ใช้ `primary_role` ใน Profile ถ้าไม่ได้กำหนดไว้ ให้ Agent ถามว่าจะทำงานนี้ในฐานะ Role ไหน
