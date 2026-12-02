# 👥 Project Roles Catalog (ROLES.md)

> Role ที่ใช้ในโปรเจกต์นี้ และงานที่แต่ละ Role รับผิดชอบ
> AI Agent ใช้ไฟล์นี้ตอน Onboarding (`AGENTS.md` หมวด 0) เพื่อแนะนำ Role ให้เจ้าของเครื่องเลือก แล้วบันทึกผลลง `.local/profile.md` (ไฟล์นี้ไม่ถูก commit)
> หนึ่งคนถือได้หลาย Role เพิ่ม/แก้ Role ได้ผ่าน PR (Owner คือ PM และ Tech Lead)

---

## 1. รายการ Role

| Role ID | ชื่อ Role | งานหลัก | Gate ที่เกี่ยวข้อง | ไฟล์/พื้นที่ใน Repo ที่ดูแล | เครื่องมือ AI ที่แนะนำ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `pm` | Project / Product Manager | คุม Scope, SOW และ Timeline ประสานลูกค้า อนุมัติ Change Request | Sign-off Gate 0, 1, 4, 5 | `.specs/product/`, `.specs/amendments/`, `.specs/LINKS.md`, README (Quick Facts) | `bmad-product-brief`, `bmad-prfaq`, `bmad-prd`, `bmad-agent-pm` |
| `ba` | Business Analyst | เก็บ Requirement เขียน FEAT, User Story และ Acceptance Criteria แบบ Given-When-Then กำหนด RBAC และ Edge case | ผู้เขียน Gate 1 | `.specs/features/` | `bmad-agent-analyst`, `bmad-deep-recon`, `bmad-brainstorming`, `bmad-forge-idea`, `bmad-spec`, `bmad-create-epics-and-stories`, subagent `spec-reviewer` |
| `ux` | UX / UI Designer | User flow, Wireframe, Figma และ Design Tokens | ผู้ร่วม Gate 1 (Design link) | `tokens.json`, `.specs/product/ux/` | `bmad-ux`, `bmad-agent-ux-designer` |
| `tech-lead` | Tech Lead / Architect | เลือก Tech Stack ตรวจ RFC อนุมัติ Library ใหม่ ดูแลกฎของโปรเจกต์ | Sign-off Gate 1, 2 และร่วม Gate 0, 5 | `AGENTS.md`, `.specs/rfcs/` (Reviewer), `.github/`, `lefthook.yml` | `/pstack:architect`, `/pstack:how`, `/pstack:technical-writing`, `bmad-review` |
| `dev-fe` | Frontend Developer | พัฒนา `apps/web` ตาม RFC แบบ TDD ใช้ Design Tokens | ผู้เขียน RFC (Gate 2) และ Gate 3 | `apps/web/` | `/pstack:poteto-mode`, `/pstack:tdd`, `/pstack:interrogate` |
| `dev-be` | Backend Developer | พัฒนา `apps/api`, Database Migration และ API Schema แบบ TDD | ผู้เขียน RFC (Gate 2) และ Gate 3 | `apps/api/` | `/pstack:poteto-mode`, `/pstack:tdd`, `/pstack:interrogate` |
| `qa` | QA / Test Engineer | ทำ Test Plan จาก AC, E2E และ Regression ตรวจ DoD ช่วยลูกค้าทำ UAT | Gate 3 (DoD) และ Gate 4 (UAT) | Test suites ใน `apps/*/`, `.github/ISSUE_TEMPLATE/03_bug_report.yml` | `bmad-review` (edge-case lens), `/pstack:interrogate` |
| `devops` | DevOps / Release | CI/CD, Environment, การจัดการ Secret (Vault) และ Deploy | Gate 5 (Go-Live readiness) | `.github/workflows/`, Infra config, `.env.example` | `/pstack:poteto-mode`, `/pstack:how` |

> **Full-stack Developer** ให้เลือกทั้ง `dev-fe` และ `dev-be`
> **ลูกค้า / Stakeholder** ไม่ต้องใช้ Repo โดยตรง แต่เป็นผู้ Sign-off Gate 0, 4, 5 ตาม README

---

## 2. ชุด Role ที่พบบ่อยในทีมเล็ก

| สถานการณ์ | Role ที่เลือก |
| :--- | :--- |
| หัวหน้าทีมที่ยังเขียนโค้ด | `tech-lead`, `dev-be` (หรือ `dev-fe`) |
| PM ที่เขียน Spec เอง | `pm`, `ba` |
| Designer ที่ทำ Frontend ด้วย | `ux`, `dev-fe` |
| Developer ที่ดูแล Deploy | `dev-be`, `devops` |
| ทีมคนเดียว | ทุก Role (Agent ยังต้องหยุดถามเรื่อง Sign-off ตาม AGENTS.md) |

---

## 3. ข้อตกลงเรื่อง Role

1. **Role คือบริบท ไม่ใช่สิทธิ์อนุมัติ**: การประกาศ Role ใน `.local/profile.md` ไม่ได้ทำให้ Sign-off Gate ได้ การ Sign-off ทำโดยคนที่มีชื่อใน README หรือ Template ผ่าน PR Approval เท่านั้น
2. **ทำงานนอก Role ได้**: Agent ทักท้วงได้ 1 ครั้งเมื่องานอยู่นอกพื้นที่ของ Role ที่ประกาศไว้ (เช่น Role `ux` แก้ `apps/api/`) เมื่อผู้ใช้ยืนยันแล้วให้ทำต่อ และระบุใน PR ให้เจ้าของพื้นที่ช่วย Review
3. **งานคาบเกี่ยวหลาย Role**: ใช้ `primary_role` ใน Profile ถ้าไม่ได้กำหนดไว้ ให้ Agent ถามว่าจะทำงานนี้ในฐานะ Role ไหน
