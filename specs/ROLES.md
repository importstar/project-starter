# 👥 Project Roles Catalog (ROLES.md)

> Role ที่ใช้ในโปรเจกต์นี้ และงานที่แต่ละ Role รับผิดชอบในลูป AI-native SDLC (`AGENTS.md` หมวด 5)
> AI Agent ใช้ไฟล์นี้ตอน Onboarding (`AGENTS.md` หมวด 0) เพื่อแนะนำ Role ให้เจ้าของเครื่องเลือก แล้วบันทึกผลลง `.local/profile.md` (ไฟล์นี้ไม่ถูก commit)
> หนึ่งคนถือได้หลาย Role เพิ่ม/แก้ Role ได้ผ่าน PR (Owner คือ PM และ Tech Lead)

---

## 1. รายการ Role

| Role ID | ชื่อ Role | งานหลัก | Stage ที่เกี่ยวข้อง | ไฟล์/พื้นที่ที่ดูแล | เครื่องมือ AI ที่แนะนำ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pm` | Project / Product Manager | รับหรือปฏิเสธ Intent, Approve Part A ของ spec, ตั้ง `BASELINED` เมื่อตกลงกับลูกค้าตาม SOP, ดูแล GitHub Project | ผู้ยอมรับ Plan และ Design (Part A) | Intent issues, `specs/LINKS.md`, README (Quick Facts), GitHub Project (`LNK-009`) | Skill `write-intent` |
| `ba` | Business Analyst | ร่าง Intent กับผู้ขอ เขียน Part A ของ spec (Story, RBAC, AC แบบ Given-When-Then, Edge case) | ผู้เขียน Plan และ Design (Part A) | `specs/changes/*/spec.md` (Part A) | Skill `write-intent`, `write-spec`, subagent `spec-reviewer` |
| `ux` | UX / UI Designer | User flow, Wireframe, Figma และ Design Tokens | ผู้ร่วม Design | `tokens.json`, `specs/product/` (UX guideline), หัวข้อ UX ใน spec | Skill `write-spec` |
| `tech-lead` | Tech Lead / Architect | เลือก Tech Stack, Approve Part B ของ spec, อนุมัติ Library ใหม่และ Plan issue ของงานเสี่ยง, ดูแลกฎของโปรเจกต์ | ผู้ยอมรับ Design (Part B) และ Build (งานเสี่ยง) | `AGENTS.md`, `REVIEW.md`, `.github/`, `lefthook.yml`, `.agents/skills/`, `.claude/` | `/pstack:architect`, `/pstack:how`, `/pstack:technical-writing` |
| `dev-fe` | Frontend Developer | เขียน Part B และ Plan issue แล้วพัฒนา `apps/web` แบบ TDD ใช้ Design Tokens | Design (Part B), Build, Test | `apps/web/`, Plan issue ของตัวเอง | Plan mode, `/pstack:poteto-mode`, `/pstack:tdd`, subagent `verifier`, `/pstack:interrogate` |
| `dev-be` | Backend Developer | เขียน Part B และ Plan issue แล้วพัฒนา `apps/api`, Migration และ API Schema แบบ TDD | Design (Part B), Build, Test | `apps/api/`, Plan issue ของตัวเอง | Plan mode, `/pstack:poteto-mode`, `/pstack:tdd`, subagent `verifier`, `/pstack:interrogate` |
| `qa` | QA / Test Engineer | ตรวจว่า AC ทดสอบได้, ตรวจตาราง Proof ใน Plan issue, E2E และ Regression, ช่วยตรวจรับกับลูกค้าตาม SOP | Design (AC), Test | Test suites ใน `apps/*/`, `.github/ISSUE_TEMPLATE/02_bug_report.yml` | subagent `verifier`, `/pstack:interrogate` |
| `devops` | DevOps / Release | CI/CD, Environment, Secret (Vault), Deploy, Monitoring และ Incident | Deploy, Maintain | `.github/workflows/`, Infra config, `.env.example`, `specs/writeups/` | `/pstack:poteto-mode`, `/pstack:how` |

> **Full-stack Developer** ให้เลือกทั้ง `dev-fe` และ `dev-be`
> **ลูกค้า / Stakeholder** ไม่ใช้ Repo โดยตรง การตกลง Scope, ตรวจรับ และ Go-Live เป็นไปตาม SOP (`LNK-010`) และส่งเรื่องใหม่ผ่าน PM เป็น Intent issue

---

## 2. ชุด Role ที่พบบ่อยในทีมเล็ก

| สถานการณ์ | Role ที่เลือก |
| :--- | :--- |
| หัวหน้าทีมที่ยังเขียนโค้ด | `tech-lead`, `dev-be` (หรือ `dev-fe`) |
| PM ที่เขียน Spec เอง | `pm`, `ba` |
| Designer ที่ทำ Frontend ด้วย | `ux`, `dev-fe` |
| Developer ที่ดูแล Deploy | `dev-be`, `devops` |
| ทีมคนเดียว | ทุก Role (Agent ยังต้องหยุดถามตามกฎ Always-pause ใน AGENTS.md) |

---

## 3. ข้อตกลงเรื่อง Role

1. **Role คือบริบท ไม่ใช่สิทธิ์อนุมัติ**: การประกาศ Role ใน `.local/profile.md` ไม่ได้ทำให้ยอมรับ Artifact ได้ ใครยอมรับ Artifact ไหนให้ดูคอลัมน์ "ผู้ยอมรับ" ในตาราง `AGENTS.md` หมวด 5 และทำผ่าน Label หรือ PR Approval เท่านั้น
2. **ทำงานนอก Role ได้**: Agent ทักท้วงได้ 1 ครั้งเมื่องานอยู่นอกพื้นที่ของ Role ที่ประกาศไว้ (เช่น Role `ux` แก้ `apps/api/`) เมื่อผู้ใช้ยืนยันแล้วให้ทำต่อ และระบุใน PR ให้เจ้าของพื้นที่ช่วย Review
3. **งานคาบเกี่ยวหลาย Role**: ใช้ `primary_role` ใน Profile ถ้าไม่ได้กำหนดไว้ ให้ Agent ถามว่าจะทำงานนี้ในฐานะ Role ไหน
