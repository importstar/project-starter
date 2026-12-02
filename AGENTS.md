# AGENTS.md - Project Architectural Rules & Agent Guidelines

> **คำเตือนสำหรับ AI Agent**: ไฟล์นี้คือข้อกำหนดและกฎเหล็กสูงสุดของโปรเจกต์ (Single Source of Truth for Architecture & Conventions) คุณต้องปฏิบัติตามกฎในเอกสารนี้อย่างเคร่งครัดทุกครั้งที่สร้างหรือแก้ไขโค้ด
> กฎชุดนี้ใช้กับทุกเครื่องมือและทุกโมเดล (Claude Code, Codex, Cursor, Gemini และอื่นๆ) ดูหมวด 8

---

## 🧭 0. Session Start Protocol (ทุกเครื่องมือ ทุก Session)

ก่อนเริ่มงานแรกของทุก Session ให้ Agent ทำหมวด 0.1 แล้วตามด้วย 0.2

### 0.1 Profile ของเจ้าของเครื่อง

1. **อ่าน `.local/profile.md`**: ไฟล์นี้บอกว่าเจ้าของเครื่องชื่ออะไร ถือ Role อะไร (Role ID ตาม `.specs/ROLES.md`) และต้องการให้คุยด้วยภาษาอะไร
2. **ถ้าไม่มีไฟล์นี้ หรือ `roles` ว่าง ต้องทำ Onboarding ให้เสร็จก่อนงานที่สร้างหรือแก้ไฟล์ทุกชนิด** (คำถามที่ไม่ต้องแก้ไฟล์ตอบไปก่อนได้ แต่ต้องชวนผู้ใช้ทำ Onboarding ในคำตอบนั้นด้วย)
   1. สรุปตาราง Role จาก `.specs/ROLES.md` (Role ID, งานหลัก, Gate) พร้อมชุด Role ที่พบบ่อย แล้วให้ผู้ใช้เลือก **ได้มากกว่า 1 Role**
   2. ถาม `user_name`, `communication_language`, `user_skill_level` และ `primary_role` (ถามเฉพาะเมื่อเลือกหลาย Role)
   3. สร้าง `.local/profile.md` จาก `.local/profile.example.md` แล้วแสดงผลให้ผู้ใช้ยืนยัน
   4. ห้ามเดา Role จากชื่อ, Git config หรือประวัติ Commit ผู้ใช้ต้องเลือกเอง
3. **ใช้ Role เป็นบริบทในการทำงาน**:
   * แนะนำ Gate, เครื่องมือ และไฟล์ที่ควรแตะ ตามคอลัมน์ของ Role นั้นใน `.specs/ROLES.md`
   * ถ้างานอยู่นอกพื้นที่ของ Role ให้ทำตาม `.specs/ROLES.md` หมวด 3 (ทักท้วง 1 ครั้ง แล้วทำต่อเมื่อผู้ใช้ยืนยัน)
   * Role ไม่ได้ให้สิทธิ์ Sign-off กฎ Always-pause ในหมวด 5 ยังใช้ทุกกรณี
4. **เปลี่ยน Role ได้ตลอด**: เมื่อผู้ใช้บอกว่า Role เปลี่ยน ให้แก้ `.local/profile.md` และอัปเดตค่า `updated`
5. **Profile เป็นข้อมูลส่วนตัว**: ห้ามคัดลอกเนื้อหาลงไฟล์ที่ Commit, ลง PR description หรือส่งให้บริการภายนอก

### 0.2 Project Init (ทำครั้งเดียว หลังสร้างโปรเจกต์ใหม่จาก Template)

**โปรเจกต์ที่ยังไม่ได้ Init** คือโปรเจกต์ที่ `project_name` ใน `_bmad/custom/config.toml` ยังเป็น `"[Project Name]"` ยกเว้น repo `importstar/project-starter` ซึ่งเป็นตัว Template เอง (ตรวจจาก `git remote get-url origin`) ห้าม Init ใน repo นั้น

เมื่อพบโปรเจกต์ที่ยังไม่ได้ Init ให้แจ้งผู้ใช้และเสนอทำขั้นตอนต่อไปนี้ (ควรเป็นคนที่ถือ Role `pm` หรือ `tech-lead`)

1. ถามชื่อโปรเจกต์ แล้วใส่ใน `project_name` ของ `_bmad/custom/config.toml` และแทน `[Project Name]` ในหัวข้อของ `README.md`
2. กรอกแถว **Template** ใน README Quick Facts เป็น `project-starter v<ค่าใน .template-version> · สร้างเมื่อ <วันที่ Init>`
3. **ห้ามแก้ `.template-version`**: ไฟล์นี้เป็นหลักฐานว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน
4. **ห้ามแก้ไฟล์ Installer-managed ใน `_bmad/` เพื่อเปลี่ยนชื่อ**: ค่าใน `_bmad/custom/config.toml` ชนะไฟล์เหล่านั้นอยู่แล้วตามหมวด 6.3 ข้อ 3
5. ชวนผู้ใช้กรอก Quick Facts ที่เหลือใน README และ `.specs/LINKS.md` แล้ว Commit ด้วยข้อความ `chore: init project from project-starter v<version>`

---

## 🛠️ 1. Tech Stack & Environment Baseline

* **Frontend**: [ระบุ เช่น SvelteKit (Sveltekitten) / Tailwind CSS / Lucide Icons]
* **Backend API**: [ระบุ เช่น FastAPI + SQLModel / FastAPI + Beanie / Python 3.12]
* **Database & ORM**: [ระบุ เช่น PostgreSQL + SQLModel / MongoDB + Beanie]
* **Validation & Types**: [ระบุ เช่น Pydantic v2 / TypeScript 5.x Strict]
* **Testing Stack**: [ระบุ เช่น Pytest / Vitest / Playwright]

---

## 🏗️ 2. Project Architecture & Directory Layout

ระบบนี้ใช้โครงสร้างแบบ **Spec-Driven Multi-App / Monorepo Layout**:

```text
.
├── .specs/               # Single Source of Truth for Requirements & Architecture (Shared ผ่าน PR)
│   ├── product/          # Gate 0 outputs ที่ Promote จาก BMAD: Brief, PRFAQ, PRD, Epics, research/, ux/
│   ├── features/         # Feature Specs (FEAT-XXX.md) - Owned by PM / Lead
│   ├── rfcs/             # Technical Design RFCs (RFC-XXX.md) - Owned by Dev / AI
│   ├── amendments/       # Change Requests (CR-XXX.md) - Signed-off amendments
│   ├── writeups/         # Handover docs, Post-mortems, Implementation notes
│   ├── ROLES.md          # Role Catalog: Role ในโปรเจกต์และหน้าที่ของแต่ละ Role
│   └── LINKS.md          # External Resources Index: เอกสารนอก Repo (NAS, Drive, Figma, Vault)
├── .local/               # 🔒 Local-only (gitignored ยกเว้น profile.example.md): profile.md ของเจ้าของเครื่อง
├── _bmad-output/         # 🔒 Local-only (gitignored): Working memory ของ BMAD ในเครื่องนั้น
├── .github/              # Issue templates, PR templates, GitHub Actions CI, scripts/ (Governance checks)
├── .agents/skills/       # BMAD Skills (Gate 0–1 เท่านั้น) - Canonical copy
├── .claude/              # Claude Code: settings.json, hooks/, agents/, skills -> ../.agents/skills
├── _bmad/                # BMAD runtime + Team config (Installer-managed ห้ามแก้ด้วยมือ ยกเว้น _bmad/custom/) ไฟล์ *.user.* เป็น Local-only
├── AGENTS.md             # Master Agent rules (This file) - CLAUDE.md คือ symlink มาที่ไฟล์นี้
├── tokens.json           # Design Tokens (Colors, Typography, Spacing from Figma)
├── lefthook.yml          # Git hooks for linting, secret scanning, and type checks
└── apps/                 # Application Source Code (Added in Phase 2)
    ├── web/              # Frontend Application (e.g. SvelteKit)
    └── api/              # Backend Application (e.g. FastAPI)
```

---

## 🚫 3. กฎเหล็กที่ต้องปฏิบัติตาม (Strict Do's & Don'ts)

### ❌ ข้อห้ามเด็ดขาด (DON'Ts)
1. **ห้ามเขียนโค้ดโดยไม่ผ่าน Gate 2 (RFC)**: ห้ามสร้าง Database Table ใหม่ หรือ Endpoint ใหม่โดยไม่มีเอกสาร `RFC-XXX.md` ที่ผ่านการ Sign-off รองรับ
2. **ห้ามลบหรือ Bypass Test เดิม**: หาก Test เดิมพังหลังจากแก้ไขโค้ด ต้องแก้ปัญหาที่ Logic หรืออัปเดต Test ให้สอดคล้องกับ Requirement ใหม่ ห้ามลบทิ้งเพื่อทำให้ CI ผ่าน
3. **ห้าม Hardcode Secrets/Credentials**: ห้ามใส่ Password, Token, Private Key หรือ URL เชื่อมต่อลงในโค้ด ต้องดึงผ่าน Environment Variables (`.env`) เสมอ
4. **ห้ามใช้ `any` หรือ `@ts-ignore` / Untyped Python**: ทุกตัวแปรและ Function signature ต้องมี Type Hint ชัดเจน
5. **ห้ามเพิ่ม External Library สุ่มสี่สุ่มห้า**: อนุญาตให้ใช้เฉพาะ Library ที่ระบุไว้ใน Tech Stack เท่านั้น หากจำเป็นต้องใช้ Library ใหม่ต้องแจ้งให้ Tech Lead อนุมัติใน RFC ก่อน

### ✅ สิ่งที่ต้องทำเสมอ (DOs)
1. **Follow TDD Flow**: เขียน Failing Test ตาม Acceptance Criteria (Given-When-Then BDD) ก่อนเริ่ม Implement โค้ดจริงเสมอ
2. **Data Validation at Boundaries**: ใช้ Schema Validation (Pydantic / Zod) ตรวจสอบ Input ที่เข้ามาจาก Client หรือ External API เสมอ
3. **Handle Errors Gracefully**: มี Error Handling ที่ชัดเจน ตอบกลับด้วย Standard Error Response Format
4. **Use Design Tokens**: ใช้ Class Name และตัวแปรสี/ระยะห่างที่อ้างอิงจาก `tokens.json` เท่านั้น ห้ามกำหนดค่า Arbitrary values (เช่น `style="margin-top: 13px"`)

---

## 🧪 4. Testing & Code Quality Verification Commands

ก่อนที่ Agent จะสรุปงานหรือส่งมอบ PR ต้องรันคำสั่งตรวจสอบเหล่านี้ใน Local environment และผลลัพธ์ต้องผ่าน 100%:

```bash
# 1. ตรวจสอบ Linting & Formatting
# npm run lint / ruff check .

# 2. ตรวจสอบ Type Safety
# npm run typecheck / mypy .

# 3. รัน Unit & Integration Tests ทั้งหมด
# npm run test / pytest

# 4. ทดสอบ Build เพื่อความมั่นใจ
# npm run build
```

> เมื่อติดตั้ง `apps/` ใน Phase 2 แล้ว ให้แทนที่คำสั่งด้านบนด้วยคำสั่งจริงของโปรเจกต์

---

## 🤖 5. AI Workflow ตาม Gate (BMAD → pstack)

BMAD ใช้เฉพาะ **Gate 0–1** (Requirement) ส่วน **Gate 2 เป็นต้นไป** (Design, Implement, Review) ใช้ pstack เท่านั้น

| Gate | ผลลัพธ์ | เครื่องมือ |
| :--- | :--- | :--- |
| Gate 0: Scope Hardening | `.specs/product/` (Brief / PRD) | `bmad-product-brief`, `bmad-prfaq`, `bmad-deep-recon`, `bmad-brainstorming`, `bmad-forge-idea` → `bmad-prd` |
| Gate 1: Feature DoR | `.specs/features/FEAT-XXX.md` | `bmad-spec`, `bmad-create-epics-and-stories`, `bmad-ux` → ตรวจด้วย subagent `spec-reviewer` |
| Gate 2: Technical RFC | `.specs/rfcs/RFC-XXX.md` | `/pstack:architect`, `/pstack:how`, `/pstack:technical-writing` (ใช้ `RFC-template.md`) |
| Gate 3: Implement & DoD | Code + Tests + PR | `/pstack:poteto-mode implement .specs/rfcs/RFC-XXX.md`, `/pstack:tdd` → Review ด้วย `/pstack:interrogate`, `/pstack:no-comments` |

* **BMAD เขียนลง `_bmad-output/` ในเครื่องก่อนเสมอ**: เมื่องานเสร็จให้ Promote เข้า `.specs/` ตามหมวด 6.2 Gate จะนับเฉพาะไฟล์ที่อยู่ใน `.specs/` เท่านั้น
* **Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ**: ต้องพิมพ์ `/pstack:<skill>` เองเสมอ
* **ลำดับความสำคัญ**: กฎในไฟล์นี้ชนะ Default ของ pstack และ BMAD เสมอ
* **Always-pause**: หยุดและถามมนุษย์ทุกครั้ง แม้ได้รับ Autonomy เต็มที่ ในกรณี Sign-off ทุก Gate, การเพิ่ม Library ใหม่, การลบหรือแก้ Test เดิม
* **ห้ามติดตั้ง BMAD skill นอก Gate 0–1 กลับเข้ามา**: CI (`spec-lint.yml`) จะ Fail หากพบ
* **Model ของ pstack**: ใช้ร่วมกันทั้งทีมที่ `.claude/rules/pstack-models.md` (Session หลัก Opus medium, Subagent ทำงาน Sonnet high, งาน Explore/Verify Haiku) ห้ามมี `~/.claude/rules/pstack-models.md` ในเครื่องซ้อนกัน หากต้องการเปลี่ยนให้แก้ไฟล์ใน Repo ผ่าน PR

---

## 🗂️ 6. Local vs Shared State (BMAD Output & Settings)

หลักการ: **สิ่งที่ทีมต้องใช้ร่วมกันอยู่ใน Git ส่วนสิ่งที่เป็นของคนใดคนหนึ่งอยู่ในเครื่องของคนนั้นเท่านั้น** (`.gitignore`, `lefthook` และ CI ตรวจด้วย `.github/scripts/check-workspace.sh`)

| ประเภท | ตำแหน่ง | Commit? |
| :--- | :--- | :--- |
| เอกสารที่ทีมยึดถือ | `.specs/` | ✅ ผ่าน PR |
| BMAD install (skills, scripts, manifest) | `.agents/skills/`, `_bmad/` | ✅ ทั้งทีมใช้ Version เดียวกัน |
| BMAD team config | `_bmad/config.toml`, `_bmad/custom/config.toml`, `_bmad/custom/<skill>.toml` | ✅ |
| BMAD output, memlog, draft | `_bmad-output/` | ❌ |
| BMAD personal config | `_bmad/**/*.user.toml`, `_bmad/**/*.user.yaml` | ❌ |
| Profile และ Path mapping | `.local/` (ยกเว้น `profile.example.md`) | ❌ |

### 6.1 `_bmad-output/` คือ Local Working Memory

1. BMAD เขียน Output ทั้งหมดลง `_bmad-output/` (ตั้งค่าไว้ใน `_bmad/config.toml`) โฟลเดอร์นี้ไม่ถูก Commit เนื้อหาในเครื่องแต่ละคนจึงไม่เหมือนกัน
2. **ห้ามลิงก์ไป `_bmad-output/` หรือ `.local/` จากไฟล์ที่ Commit**: คนอื่นในทีมไม่มีไฟล์เหล่านี้ ลิงก์ Markdown จาก `.specs/` หรือ `apps/` ที่ชี้ไปตรงนั้นจะทำให้ CI fail
3. **Input ของ BMAD ให้ดูที่ `.specs/` ก่อน**: ถ้า BMAD skill หา Input (Brief, PRD, FEAT) ไม่เจอใน `_bmad-output/` หรือฉบับที่เจอเก่ากว่าใน `.specs/` ให้ใช้ฉบับใน `.specs/` ห้าม Generate ใหม่มาแทนที่ (`project_knowledge` ชี้ไปที่ `.specs/` แล้วใน `_bmad/custom/config.toml`)
4. **`_bmad-output/` ไม่มี Backup**: งานที่อยากให้คนอื่นเห็นระหว่างทาง หรือกลัวหาย ให้ Promote เข้า `.specs/` ในสถานะ `DRAFT` ได้เลย

### 6.2 Promote เข้า `.specs/` เมื่องานเสร็จ

งานถือว่า **"เสร็จ"** เมื่อ BMAD workflow ผ่านขั้น Validate ของตัวเองแล้ว และพร้อมให้ทีม Review ตาม Gate

| Output จาก BMAD | ปลายทางใน `.specs/` |
| :--- | :--- |
| `bmad-product-brief` | `.specs/product/BRIEF.md` |
| `bmad-prfaq` | `.specs/product/PRFAQ.md` |
| `bmad-prd` | `.specs/product/PRD.md` |
| `bmad-deep-recon` | `.specs/product/research/RESEARCH-<slug>.md` (เฉพาะ Summary ที่มี Citation ไม่ต้องเอา Raw report) |
| `bmad-create-epics-and-stories` | Epic → `.specs/product/EPICS.md` และ Story ที่จะเข้า Gate 1 → `.specs/features/FEAT-XXX-<slug>.md` |
| `bmad-spec` | `.specs/features/FEAT-XXX-<slug>.md` แล้วตรวจด้วย `spec-reviewer` |
| `bmad-ux` | `.specs/product/ux/UX-<slug>.md` ส่วน Design Token ให้ใส่ใน `tokens.json` |
| `bmad-brainstorming`, `bmad-forge-idea`, `bmad-party-mode`, memlog | ไม่ Promote ให้สรุปเฉพาะ Decision ที่มีผลลงในเอกสารปลายทาง |

กฎการ Promote:

1. **แปลงให้เข้ากับ Template ห้ามคัดลอกตรงๆ**: ใช้ Template ใน `.specs/` (เช่น `FEAT-template.md`) ลบ Metadata ภายในของ BMAD และลิงก์ไป `_bmad-output/` แล้วกรอก Status ให้ตรงกับสถานะจริง
2. **Promote ผ่าน PR เสมอ** และระบุใน PR description ว่าได้มาจาก BMAD skill ตัวไหน
3. **เมื่อ Promote แล้ว ต้นฉบับคือ `.specs/`**: แก้ต่อที่ `.specs/` เท่านั้น ถ้าเอกสาร Sign-off แล้วต้องทำ `CR-XXX.md` ห้าม Generate ใหม่จาก `_bmad-output/` แล้ววางทับ

### 6.3 BMAD Settings: แยกค่าของทีมกับค่าของแต่ละคน

1. **ค่าของทีม (Commit)**: `project_name`, `document_output_language`, `output_folder`, Path ของ Module และ Override ของ Agent/Skill ให้แก้ที่ `_bmad/custom/config.toml` หรือ `_bmad/custom/<skill>.toml`
2. **ค่าส่วนตัว (ไม่ Commit)**: `user_name`, `communication_language` และ `user_skill_level` ให้ใช้ `.local/profile.md` เป็นแหล่งข้อมูลหลัก ค่าอื่นที่เฉพาะกับ BMAD ให้ใส่ใน `_bmad/custom/config.user.toml` หรือ `_bmad/custom/<skill>.user.toml`
3. **ค่าใน Profile และ `_bmad/custom/` ชนะไฟล์ Installer เสมอ**: ค่าส่วนตัวใน `.local/profile.md` และค่าของทีมใน `_bmad/custom/config.toml` ใช้แทนค่าเดียวกันในไฟล์ Installer-managed ทุกไฟล์ (`_bmad/config.toml`, `_bmad/*/config.yaml`) BMAD skill บางตัวอ่าน `_bmad/bmm/config.yaml` ตรงๆ ไฟล์นั้นยังมีค่าที่ Installer เขียนไว้ตอนสร้าง Template เช่น `user_name: IMPS` และ `project_name: project-starter` ห้ามนำค่าเหล่านี้ไปใช้
4. **ค่าส่วนตัวห้ามทับค่าของทีม**: ห้ามตั้ง `document_output_language`, `output_folder` หรือ Path ของ Module ในไฟล์ส่วนตัว เพราะเอกสารที่ Promote ต้องเป็นภาษาและโครงสร้างเดียวกันทั้งทีม
5. **BMAD install ใช้ร่วมกัน**: ห้าม gitignore `_bmad/` หรือ `.agents/skills/` ทั้งโฟลเดอร์ ทุกคนต้องใช้ BMAD Version เดียวกัน และ CI ต้องตรวจ Allowlist ของ Gate 0–1 ได้ การติดตั้งใหม่หรืออัปเกรด BMAD ให้ทำผ่าน PR

---

## 🔗 7. External Resources (`.specs/LINKS.md`)

1. เอกสารหรือทรัพยากรที่อยู่นอก Repo (NAS, Google Drive, Figma, Cloud Storage, Vault, เอกสารกระดาษ) ต้องมีแถวใน `.specs/LINKS.md`
2. ในเอกสารของ `.specs/` ให้อ้างถึงด้วย `LNK-XXX` แทนการใส่ URL ตรง เมื่อย้ายที่เก็บจะได้แก้ที่เดียว
3. ถ้าผู้ใช้พูดถึงที่เก็บเอกสารที่ยังไม่มีใน `LINKS.md` ให้ Agent เสนอเพิ่มแถวโดยใช้ ID ถัดไป
4. ห้ามใส่ Secret ใน `LINKS.md` (หมวด 3 ข้อห้ามข้อ 3) ถ้าเป็น Credential ให้ระบุแค่ชื่อ Item ใน Vault
5. **ห้ามเดาว่าเข้าถึงที่เก็บภายนอกได้**: ถ้าเปิด Location ไม่ได้ ให้ดู Path Mapping ใน `.local/profile.md` หรือขอให้ผู้ใช้ส่งเนื้อหามาให้ ห้ามแต่งเนื้อหาของเอกสารที่ไม่ได้อ่าน

---

## 🔁 8. Tool & Model Agnostic Rules

กฎและสถานะของโปรเจกต์ต้องไม่ผูกกับเครื่องมือหรือโมเดลตัวใดตัวหนึ่ง เพื่อให้สลับระหว่าง Claude Code, Codex, Cursor, Gemini หรือเครื่องมืออื่นได้โดยไม่เสียบริบท

1. **กฎอยู่ที่ `AGENTS.md` ที่เดียว**: Entry file ของเครื่องมืออื่น (เช่น `CLAUDE.md`, `GEMINI.md`) ต้องเป็น symlink มาที่ `AGENTS.md` ห้ามคัดลอก (CI ตรวจให้) โฟลเดอร์ของเครื่องมือ (`.claude/`, `.cursor/`, `.codex/`) เก็บได้เฉพาะการตั้งค่าของเครื่องมือ เช่น Permission, Hook, Plugin ห้ามมีกฎของโปรเจกต์ที่ไม่อยู่ใน `AGENTS.md`
2. **Skill อยู่ที่ `.agents/skills/` ที่เดียว**: ถ้าเครื่องมือต้องการ Path ของตัวเอง ให้ทำ symlink มาที่นี่ (แบบเดียวกับ `.claude/skills`)
3. **สถานะต้องอยู่ในไฟล์ ไม่ใช่ใน Memory ของเครื่องมือ**: Role, ค่าส่วนตัว, Draft และ Decision ต้องอยู่ในไฟล์ (`.local/`, `_bmad-output/`, `.specs/`) Memory ของเครื่องมือ (เช่น Claude memory หรือ Cursor memories) ใช้ช่วยจำได้ แต่ห้ามเป็นที่เก็บเพียงแห่งเดียว ถ้าข้อมูลขัดกัน ให้เชื่อไฟล์
4. **บังคับกฎด้วย Git hook และ CI**: Guard ที่สำคัญต้องมีใน `lefthook.yml` หรือ `.github/` ก่อน Hook ของเครื่องมือ (เช่น `.claude/hooks/`) เป็นแค่ตัวเตือนล่วงหน้าที่เพิ่มเข้ามา
5. **Gate วัดที่ Output ไม่ได้วัดที่เครื่องมือ**: ชื่อ Skill ในไฟล์นี้เป็นชื่อกลาง ส่วนวิธีเรียกขึ้นกับแต่ละเครื่องมือ ถ้าเครื่องมือที่ใช้อยู่เรียก pstack หรือ BMAD skill ไม่ได้ ให้ทำตาม Template และ Checklist ของ Gate นั้นเอง Output ต้องผ่านเกณฑ์เดียวกัน
6. **Subagent คือ Prompt**: ถ้าเครื่องมือไม่รองรับ Subagent ให้อ่านไฟล์ใน `.claude/agents/` (เช่น `spec-reviewer.md`) แล้วทำตาม Checklist ในไฟล์นั้นเอง
7. **Model**: `.claude/rules/pstack-models.md` ใช้กับ pstack เท่านั้น เครื่องมืออื่นเลือกโมเดลได้อิสระ แต่ Output ต้องผ่าน Gate เดียวกัน
8. **ก่อนสลับเครื่องมือกลางงาน**: บันทึกสถานะลงไฟล์ก่อน (เช่น memlog ใน `_bmad-output/` หรือ WIP commit) เพื่อให้เครื่องมือใหม่อ่านต่อจากไฟล์ได้
