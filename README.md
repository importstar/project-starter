# 🚀 [Project Name] (Client Project Delivery)

> **Spec-Driven, AI-Native Project Workspace**  
> บริหารจัดการความต้องการและส่งมอบงานด้วยกระบวนการ **5-Phase & 5-Gate Governance** โดยใช้ `.specs/` เป็น Single Source of Truth (SSOT)

---

## 📌 ข้อมูลโครงการ (Project Quick Facts)

| รายการ | รายละเอียด |
| :--- | :--- |
| **ลูกค้า / Client** | [ชื่อลูกค้า / หน่วยงาน] |
| **Project Manager (PM)** | [ชื่อ PM] |
| **Tech Lead / Architect** | [ชื่อ Tech Lead] |
| **สถานะปัจจุบัน (Current Phase)** | `Phase 1: Discovery & Scope Hardening` |
| **Sign-off Gate ล่าสุด** | `Gate 0: Contract Hardening (In Progress)` |
| **เอกสารนอก Repo (SOW, Figma, NAS, Vault)** | ดูสารบัญที่ [`.specs/LINKS.md`](.specs/LINKS.md) |
| **Role ในทีม** | ดู [`.specs/ROLES.md`](.specs/ROLES.md) |
| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |

---

## 🚦 Phase & Sign-off Gate Status

```mermaid
flowchart LR
    P1["Phase 1: Discovery<br/>(Gate 0)"] --> P2["Phase 2: Kickoff<br/>(System Foundation)"]
    P2 --> P3["Phase 3: Dev<br/>(Gate 1 -> 2 -> 3)"]
    P3 --> P4["Phase 4: UAT<br/>(Gate 4)"]
    P4 --> P5["Phase 5: Release<br/>(Gate 5)"]

    classDef active fill:#2563eb,stroke:#1d4ed8,color:#fff;
    class P1 active;
```

- [ ] **Gate 0: Scope Hardening Sign-off** (PM, Tech Lead, Client)
- [ ] **Gate 1: Feature DoR Sign-off** (PM & Tech Lead)
- [ ] **Gate 2: Technical RFC Sign-off** (Tech Lead)
- [ ] **Gate 3: Feature DoD Sign-off** (Dev, QA, Automated CI)
- [ ] **Gate 4: Client UAT Sign-off** (Client & PM)
- [ ] **Gate 5: Production Go-Live Sign-off** (Client, Lead, PM)

---

## 📂 โครงสร้างไดเรกทอรี (Workspace Layout)

```text
.
├── .specs/                     # 📂 Single Source of Truth
│   ├── product/                # Brief, PRFAQ, PRD, Epics (Gate 0)
│   ├── features/               # Feature Specs (FEAT-XXX.md)
│   ├── rfcs/                   # Architecture Designs (RFC-XXX.md)
│   ├── amendments/             # Signed-off Change Requests (CR-XXX.md)
│   ├── writeups/               # Handover & Post-mortem docs
│   ├── ROLES.md                # 👥 Role ในโปรเจกต์และหน้าที่
│   └── LINKS.md                # 🔗 สารบัญเอกสารนอก Repo
├── .local/                     # 🔒 ของแต่ละเครื่อง ไม่ commit (profile.md)
├── _bmad-output/               # 🔒 Working memory ของ BMAD ไม่ commit
├── .github/                    # 🤖 Issue/PR templates & Workflows
├── AGENTS.md                   # 📜 กฎสถาปัตยกรรม & AI Guardrails
├── tokens.json                 # 🎨 Design Tokens จาก Figma
└── apps/                       # 💻 ซอร์สโค้ดโปรเจกต์ (ติดตั้งใน Phase 2)
```

---

## 🚀 Quick Start Guide

### เริ่มโปรเจกต์ใหม่จาก Template (ทำครั้งเดียว โดย PM หรือ Tech Lead)
1. สร้าง repo ใหม่จาก `importstar/project-starter` (Use this template)
2. เปิดด้วย AI tool ตัวไหนก็ได้ Agent จะตรวจเจอว่าโปรเจกต์ยังไม่ได้ Init แล้วพาตั้งชื่อโปรเจกต์ และกรอกแถว **Template** ใน Quick Facts จากไฟล์ `.template-version` (ดู `AGENTS.md` หมวด 0.2)
3. ห้ามแก้ `.template-version` ไฟล์นี้บอกว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน

### ครั้งแรกบนเครื่องใหม่ (ทุกคน ใช้ AI tool ตัวไหนก็ได้)
1. เปิดโปรเจกต์ด้วย AI tool ที่ใช้อยู่ (Claude Code, Codex, Cursor ฯลฯ) ทุกตัวอ่านกฎจาก `AGENTS.md`
2. Agent จะเสนอรายการ Role จาก [`.specs/ROLES.md`](.specs/ROLES.md) ให้เลือก (เลือกได้หลาย Role) แล้วบันทึกลง `.local/profile.md` ซึ่งเป็นไฟล์ของเครื่องคุณเอง ไม่ถูก commit
   > ถ้าจะสร้างเองก็ได้: `cp .local/profile.example.md .local/profile.md` แล้วกรอกค่า
3. ติดตั้ง Git hooks: `lefthook install` hook จะกันไม่ให้ไฟล์ Local-only (`_bmad-output/`, `.local/`, `*.user.toml`) หลุดเข้า commit
4. Output ของ BMAD จะอยู่ใน `_bmad-output/` ในเครื่องคุณ เมื่องานเสร็จให้ Promote เข้า `.specs/` ผ่าน PR (ดู `AGENTS.md` หมวด 6)

### สำหรับ PM / BA (Phase 1: Discovery)
1. สร้าง Feature Spec ใหม่จาก [`.specs/features/FEAT-template.md`](.specs/features/FEAT-template.md) และตั้งชื่อเป็น `FEAT-001-[feature-name].md`
2. เขียน User Story, Given-When-Then Acceptance Criteria, และระบุ Out-of-Scope ให้ครบถ้วน
3. เมื่อตรวจสอบครบตาม DoR Checklist ให้ทำ Gate 1 Sign-off

### สำหรับ Developers / Tech Lead (Phase 2: Kickoff & Scaffolding)
เมื่อผ่าน Gate 0 ให้ติดตั้ง Application Stack ตามที่ตกลงไว้ใน SOW:

```bash
# ตัวอย่างการติดตั้ง Stack ของ importstar:

# 1. ติดตั้ง Frontend (SvelteKit)
npx degit importstar/create-sveltekitten apps/web

# 2. ติดตั้ง Backend (FastAPI + SQLModel หรือ Beanie)
git clone https://github.com/importstar/fastapi-sqlmodel-simplified apps/api
# หรือ
git clone https://github.com/importstar/fastapi-beanie-simplified apps/api

# ลบ .git ออกจาก subfolder
rm -rf apps/api/.git

# 3. อัปเดต Tech Stack ใน AGENTS.md ให้ตรงกับโค้ดจริง
```

### สำหรับผู้ใช้ Claude Code (ทุกคนในทีม)
1. เปิดโปรเจกต์ด้วย `claude` แล้วกด Trust folder → Claude Code จะถามให้ติดตั้ง Plugin **pstack** (จาก `cursor/plugins`) ให้กดยอมรับ
2. Model ของ pstack ตั้งไว้แล้วใน `.claude/rules/pstack-models.md` (ใช้ร่วมกันทั้งทีม) ไม่ต้องรัน `/pstack:setup-pstack` และอย่าสร้าง `~/.claude/rules/pstack-models.md` ซ้อน
3. `CLAUDE.md` เป็น symlink ไปที่ `AGENTS.md` ให้แก้กฎที่ `AGENTS.md` เท่านั้น (เครื่องมืออื่นที่ต้องใช้ชื่อไฟล์ของตัวเองก็ทำ symlink แบบเดียวกัน ดู `AGENTS.md` หมวด 8)
4. ใช้เครื่องมือตาม Gate (รายละเอียดใน `AGENTS.md` หมวด 5):

| Gate | เครื่องมือ |
| :--- | :--- |
| 0–1 (Scope, FEAT) | BMAD: `bmad-prd`, `bmad-spec`, `bmad-ux` … และ subagent `spec-reviewer` |
| 2 (RFC) | `/pstack:architect` |
| 3 (Implement, Review) | `/pstack:poteto-mode implement .specs/rfcs/RFC-XXX.md` → `/pstack:interrogate` |

> Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ ต้องพิมพ์ `/pstack:<skill>` เอง

---

## 🛡️ Git & PR Conventions

1. ทุก Feature Branch ต้องมีชื่อในรูปแบบ: `feat/FEAT-XXX-short-name`
2. ทุก Bugfix Branch ต้องมีชื่อในรูปแบบ: `fix/BUG-XXX-short-name`
3. ทุก Pull Request ต้องแนบ Checklist ตาม [Pull Request Template](.github/pull_request_template.md)
