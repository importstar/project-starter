# 🚀 [Project Name] (Client Project Delivery)

> **Spec-Driven, AI-Native Project Workspace**
> ส่งมอบงานด้วยลูป **AI-native SDLC** (Plan → Design → Build → Test → Deploy → Maintain) ตาม [Playbook ของ Anthropic](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) โดยใช้ `specs/` เป็นต้นฉบับของสิ่งที่ตกลงกัน และใช้ GitHub Project ติดตามงาน

---

## 📌 ข้อมูลโครงการ (Project Quick Facts)

| รายการ | รายละเอียด |
| :--- | :--- |
| **ลูกค้า / Client** | [ชื่อลูกค้า / หน่วยงาน] |
| **Project Manager (PM)** | [ชื่อ PM] |
| **Tech Lead / Architect** | [ชื่อ Tech Lead] |
| **งานและสถานะ** | GitHub Project `LNK-009` (Intent, Bug, Plan issue) |
| **SOP งานกับลูกค้า (Scope, UAT, Go-Live, Change)** | `LNK-010` |
| **เอกสารนอก Repo (SOW, Figma, NAS, Vault)** | ดูสารบัญที่ [`specs/LINKS.md`](specs/LINKS.md) |
| **Role ในทีม** | ดู [`specs/ROLES.md`](specs/ROLES.md) |
| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |

---

## 🔁 ลูปการทำงาน (ต่องาน 1 ชิ้น)

```mermaid
flowchart LR
    I["1. Plan<br/>Intent issue #N"] -->|PM: status/accepted| S["2. Design<br/>specs/changes/N-slug/spec.md"]
    S -->|Merge PR: PM + Tech Lead| P["3. Build<br/>Plan issue (Sub-issue)"]
    P -->|status/approved| T["4. Test<br/>Tests + verifier"]
    T --> D["5. Deploy<br/>PR ตาม REVIEW.md → Release"]
    D --> M["6. Maintain<br/>Post-mortem"]
    M -->|Intent / Bug ใหม่| I
```

* ทุกขั้นจบด้วย Artifact ที่มีคนยอมรับแล้ว และขั้นถัดไปเริ่มจากการอ่าน Artifact นั้น (รายละเอียดใน [`AGENTS.md`](AGENTS.md) หมวด 5)
* การตกลงกับลูกค้า (Scope, ตรวจรับ, Go-Live, ค่าใช้จ่ายของ Change) เป็นไปตาม SOP นอก Repo ใน Repo เก็บแค่ Status `BASELINED` ใน `spec.md`

| Stage | Artifact | เครื่องมือ |
| :--- | :--- | :--- |
| 1. Plan | Intent issue (ฟอร์ม `💡 [INTENT]`) | Skill `write-intent` |
| 2. Design | `specs/changes/<N>-<slug>/spec.md` | Skill `write-spec`, `/pstack:architect` → subagent `spec-reviewer` |
| 3. Build | Plan issue (ฟอร์ม `🧭 [PLAN]`) → Code | Plan mode → `/pstack:poteto-mode`, `/pstack:tdd` |
| 4. Test | Test + Output ของคำสั่งตรวจสอบ | subagent `verifier` |
| 5. Deploy | PR ที่ `Closes` Plan issue | `/pstack:interrogate` ตาม [`REVIEW.md`](REVIEW.md) |
| 6. Maintain | `specs/writeups/POSTMORTEM-*.md` | เปิด Intent หรือ Bug issue ใหม่ |

---

## 📂 โครงสร้างไดเรกทอรี (Workspace Layout)

```text
.
├── specs/                      # 📂 ต้นฉบับของสิ่งที่ตกลงกัน (แก้ผ่าน PR)
│   ├── changes/                # 1 โฟลเดอร์ต่องาน: <เลข Intent>-<slug>/spec.md
│   │   └── _template/          # Template ของ spec.md
│   ├── product/                # เอกสารระดับโปรเจกต์ (ไม่บังคับ)
│   ├── writeups/               # Handover & Post-mortem
│   ├── ROLES.md                # 👥 Role ในโปรเจกต์และหน้าที่
│   └── LINKS.md                # 🔗 สารบัญของที่อยู่นอก Repo
├── .agents/skills/             # 🧠 Skill ของทีม: write-intent, write-spec
├── .claude/                    # ⚙️ Claude Code: settings, agents (spec-reviewer, verifier), rules
├── .local/                     # 🔒 ของแต่ละเครื่อง ไม่ commit (profile.md)
├── .github/                    # 🤖 Issue forms, PR template, CI
├── AGENTS.md                   # 📜 กฎของโปรเจกต์ (CLAUDE.md คือ symlink)
├── REVIEW.md                   # 🔍 ขั้นตอน Review PR (AI และคน)
├── tokens.json                 # 🎨 Design Tokens
└── apps/                       # 💻 Source code (ติดตั้งตอนตั้งต้นโปรเจกต์)
```

---

## 🚀 Quick Start Guide

### เริ่มโปรเจกต์ใหม่จาก Template (ทำครั้งเดียว โดย PM หรือ Tech Lead)
1. สร้าง repo ใหม่จาก `importstar/project-starter` (Use this template)
2. เปิดด้วย AI tool ตัวไหนก็ได้ Agent จะตรวจเจอว่าโปรเจกต์ยังไม่ได้ Init แล้วพาตั้งชื่อโปรเจกต์ กรอกแถว **Template** จาก `.template-version` และตั้งค่า GitHub (Label, Project, Workflow ในตัวของ Project) ตาม `AGENTS.md` หมวด 0.2
3. ห้ามแก้ `.template-version` ไฟล์นี้บอกว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน
4. กรอก `LNK-009` (GitHub Project) และ `LNK-010` (SOP งานกับลูกค้า) ใน `specs/LINKS.md`

### ตั้งต้น `apps/` (ทำครั้งเดียว โดย Tech Lead / Developers)
ติดตั้ง Application Stack ตามที่ตกลงไว้ โดยเปิด Plan issue แบบ Chore (Intent และ Spec เป็น `N/A: ตั้งต้นโปรเจกต์`) ตาม `AGENTS.md` หมวด 5.3:

```bash
# ตัวอย่าง Stack ของ importstar:

# 1. Frontend (SvelteKit)
npx degit importstar/create-sveltekitten apps/web

# 2. Backend (FastAPI + SQLModel หรือ Beanie)
git clone https://github.com/importstar/fastapi-sqlmodel-simplified apps/api
# หรือ
git clone https://github.com/importstar/fastapi-beanie-simplified apps/api

# ลบ .git ออกจาก subfolder
rm -rf apps/api/.git

# 3. อัปเดต Tech Stack (หมวด 1) และคำสั่งตรวจสอบ (หมวด 4) ใน AGENTS.md ให้ตรงกับโค้ดจริง
```

### ครั้งแรกบนเครื่องใหม่ (ทุกคน ใช้ AI tool ตัวไหนก็ได้)
1. เปิดโปรเจกต์ด้วย AI tool ที่ใช้อยู่ (Claude Code, Codex, Cursor ฯลฯ) ทุกตัวอ่านกฎจาก `AGENTS.md`
2. Agent จะเสนอรายการ Role จาก [`specs/ROLES.md`](specs/ROLES.md) ให้เลือก (เลือกได้หลาย Role) แล้วบันทึกลง `.local/profile.md` ซึ่งไม่ถูก commit
   > ถ้าจะสร้างเองก็ได้: `cp .local/profile.example.md .local/profile.md` แล้วกรอกค่า
3. ติดตั้ง Git hooks: `lefthook install`
4. Login GitHub CLI ให้ Agent อ่าน Issue ได้: `gh auth login` แล้ว `gh auth refresh -s project`

### สำหรับผู้ใช้ Claude Code
1. เปิดโปรเจกต์ด้วย `claude` แล้วกด Trust folder → Claude Code จะถามให้ติดตั้ง Plugin **pstack** (จาก `cursor/plugins`) ให้กดยอมรับ
2. Model ของ pstack ตั้งไว้แล้วใน `.claude/rules/pstack-models.md` (ใช้ร่วมกันทั้งทีม) ไม่ต้องรัน `/pstack:setup-pstack` และอย่าสร้าง `~/.claude/rules/pstack-models.md` ซ้อน
3. `CLAUDE.md` เป็น symlink ไปที่ `AGENTS.md` ให้แก้กฎที่ `AGENTS.md` เท่านั้น
4. Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ ต้องพิมพ์ `/pstack:<skill>` เอง

---

## 🛡️ Git & PR Conventions

1. Spec PR: Branch `spec/<เลข Intent>-<slug>` และใส่ `Refs #<เลข Intent>`
2. Code PR: Branch `feat/<เลข Plan issue>-<slug>` หรือ `fix/<เลข Plan issue>-<slug>` และต้องปิด Plan issue 1 ใบ (`Closes #N`)
3. ทุก PR แนบ Checklist ตาม [Pull Request Template](.github/pull_request_template.md) และ Review ตาม [`REVIEW.md`](REVIEW.md)
4. ห้าม Commit `plan.md` และชื่อโฟลเดอร์ใน `specs/changes/` ต้องเป็น `<เลข>-<slug>` (CI ตรวจ)
