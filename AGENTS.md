# AGENTS.md - Project Rules & Agent Guidelines

> **คำเตือนสำหรับ AI Agent**: ไฟล์นี้คือกฎสูงสุดของโปรเจกต์ ต้องทำตามทุกครั้งที่สร้างหรือแก้ไฟล์
> ใช้กับทุกเครื่องมือและทุกโมเดล (Claude Code, Codex, Cursor, Gemini ฯลฯ) ดูหมวด 8
> กระบวนการทำงานอิง [AI-native SDLC Playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) ของ Anthropic ปรับให้เหมาะกับทีมเล็กที่คนหนึ่งถือหลายหมวก (หมวด 5)
> คู่มือฉบับคนพร้อมเหตุผลอยู่ที่ [`README.md`](README.md) ไฟล์นี้เก็บเฉพาะกฎที่ Agent ต้องทำตาม และใช้คำเดียวกับ README ถ้าสองไฟล์ขัดกัน ให้ถือไฟล์นี้และแจ้งผู้ใช้ให้แก้ทั้งสองไฟล์ใน PR เดียวกัน

---

## 🧭 0. Session Start Protocol (ทุกเครื่องมือ ทุก Session)

ก่อนเริ่มงานแรกของทุก Session ให้ทำหมวด 0.1 แล้วตามด้วย 0.2

### 0.1 Profile ของเจ้าของเครื่อง

1. **อ่าน `.local/profile.md`**: บอกชื่อ, Role (Role ID ตาม `docs/ROLES.md`) และภาษาที่ใช้คุย
2. **ถ้าไม่มีไฟล์นี้ หรือ `roles` ว่าง ต้องทำ Onboarding ให้เสร็จก่อนงานที่สร้างหรือแก้ไฟล์ทุกชนิด** (คำถามที่ไม่ต้องแก้ไฟล์ตอบได้ก่อน แต่ต้องชวนทำ Onboarding ด้วย)
   1. สรุปตาราง Role จาก `docs/ROLES.md` (Role ID, งานหลัก, Stage) พร้อมชุด Role ที่พบบ่อย ให้ผู้ใช้เลือก **ได้มากกว่า 1 Role**
   2. ถาม `user_name`, `communication_language`, `user_skill_level` และ `primary_role` (เฉพาะเมื่อเลือกหลาย Role)
   3. สร้าง `.local/profile.md` จาก `.local/profile.example.md` แล้วแสดงให้ผู้ใช้ยืนยัน
   4. ห้ามเดา Role จากชื่อ, Git config หรือประวัติ Commit
3. **ใช้ Role เป็นบริบท**: แนะนำ Stage, เครื่องมือ และไฟล์ตามคอลัมน์ของ Role ใน `docs/ROLES.md` ถ้างานอยู่นอกพื้นที่ของ Role ให้ทักท้วง 1 ครั้งตาม `docs/ROLES.md` หมวด 3 Role ไม่ได้ให้สิทธิ์อนุมัติ และกฎ Always-pause ในหมวด 5.5 ใช้ทุกกรณี
4. **เปลี่ยน Role ได้ตลอด**: แก้ `.local/profile.md` และอัปเดต `updated`
5. **Profile เป็นข้อมูลส่วนตัว**: ห้ามคัดลอกลงไฟล์ที่ Commit, PR description หรือบริการภายนอก

### 0.2 Project Init (ทำครั้งเดียว หลังสร้างโปรเจกต์ใหม่จาก Template)

**โปรเจกต์ที่ยัง Init ไม่ครบ** คือโปรเจกต์ที่ `README.md` ยังมี `[Project Name]` ในหัวข้อแรก หรือยังมี `[ชื่อลูกค้า / หน่วยงาน]` ในแถวลูกค้าของ Quick Facts ยกเว้น repo `importstar/project-starter` ซึ่งเป็นตัว Template เอง (ตรวจจาก `git remote get-url origin`) ห้าม Init ใน repo นั้น

เมื่อพบ ให้แจ้งผู้ใช้และเสนอทำขั้นตอนต่อไปนี้ (ควรเป็น Role `pm` หรือ `tech-lead`) Init ทำหลังจบ Phase 1 คือมี TOR ที่เซ็นแล้ว (README หมวด 1) โปรเจกต์ที่สร้างด้วย CLI (README หมวด 13.1) ทำข้อ 1 และ 2 มาแล้ว ให้ตรวจแล้วเริ่มที่ข้อ 4

1. ถามชื่อโปรเจกต์ แล้วแทน `[Project Name]` ในหัวข้อของ `README.md`
2. กรอกแถว **Template** ใน README Quick Facts เป็น `project-starter v<ค่าใน .template-version> · สร้างเมื่อ <วันที่ Init>`
3. **ห้ามแก้ `.template-version`**: เป็นหลักฐานว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน
4. ชวนผู้ใช้กรอก Quick Facts ที่เหลือ (รวมรอบ UAT) และ `docs/LINKS.md` โดยเฉพาะ `LNK-001` TOR, `LNK-009` GitHub Project, `LNK-010` SOP ของ Phase 1 และ 3 และ `LNK-011` Jenkins แล้ว Commit ด้วยข้อความ `chore: init project from project-starter v<version>` ถ้า CLI ใช้ข้อความนี้ไปแล้ว ให้ใช้ `chore: fill project quick facts and links` ถ้ามี `cli/` และ `.github/workflows/cli.yml` ติดมาจาก Use this template ให้ลบใน Commit เดียวกัน เพราะเป็นของตัว Template เท่านั้น และใส่ `CR: ลบ CLI ของ Template ตอน Init` ใน PR description เพราะ CI นับเป็นการลบ Test เดิม
5. **ตั้งค่า GitHub และ Jenkins ตาม Checklist ใน README หมวด 13.2** ทีละข้อ:
   * คำสั่ง `gh` ที่แก้ระบบภายนอก (Label, Project) ต้องแสดงคำสั่งเต็มและรอผู้ใช้ยืนยันก่อนรันทุกครั้ง
   * ขั้นที่ทำผ่านหน้าเว็บ (Workflow ของ Project), `/install-github-app` และ Jenkins ให้บอกผู้ใช้ทำเอง แล้วถามว่าทำเสร็จหรือยัง ห้ามสรุปว่าตั้งค่าครบถ้าผู้ใช้ยังไม่ยืนยัน

---

## 🛠️ 1. Tech Stack & Environment Baseline

* **Frontend**: [ระบุ เช่น SvelteKit (Sveltekitten) / Tailwind CSS / Lucide Icons]
* **Backend API**: [ระบุ เช่น FastAPI + SQLModel / FastAPI + Beanie / Python 3.12]
* **Database & ORM**: [ระบุ เช่น PostgreSQL + SQLModel / MongoDB + Beanie]
* **Validation & Types**: [ระบุ เช่น Pydantic v2 / TypeScript 5.x Strict]
* **Testing Stack**: [ระบุ เช่น Pytest / Vitest / Playwright]

---

## 🏗️ 2. Directory Layout

```text
.
├── intent/                   # ต้นฉบับของงานแต่ละชิ้น (แก้ผ่าน PR เท่านั้น)
│   ├── _template/            # Template ของ intent.md, spec.md และ plans/
│   └── <NNN>-<slug>/         # 1 โฟลเดอร์ต่อ 1 intent
│       ├── intent.md         # ทำไมต้องทำ + ผลลัพธ์
│       ├── spec.md           # ต้องเป็นแบบไหน + Acceptance Criteria + Design
│       └── plans/            # plan.md ของ Task ที่ต้องมี: <เลข issue>-<slug>.md
├── docs/                     # เอกสารระดับโปรเจกต์ (แก้ผ่าน PR เท่านั้น)
│   ├── product/              # ไม่บังคับ เช่น Overview, UX guideline, Research
│   ├── writeups/             # Handover และ Post-mortem
│   ├── ROLES.md              # Role ในโปรเจกต์และหน้าที่
│   └── LINKS.md              # สารบัญของที่อยู่นอก Repo (TOR, SOP, Drive, Figma, Vault, GitHub Project, Jenkins)
├── .local/                   # 🔒 Local-only (gitignored ยกเว้น profile.example.md)
├── .agents/skills/           # Skill ของทีม (ต้นฉบับ): intent-writer, spec-writer
├── .claude/                  # Claude Code: settings.json, hooks/, agents/, rules/, skills -> ../.agents/skills
├── .github/                  # Issue forms (Parent, Task, Bug, Chore), PR template, CI, scripts/
├── README.md                 # คู่มือการทำงานของทีม (ฉบับคนของหมวด 5)
├── AGENTS.md                 # ไฟล์นี้ (CLAUDE.md คือ symlink มาที่นี่)
├── REVIEW.md                 # ขั้นตอน Review PR สำหรับ AI และคน (อ้างกฎจากไฟล์นี้ ไม่มีกฎของตัวเอง)
├── tokens.json               # Design Tokens
├── lefthook.yml              # Git hooks
└── apps/                     # Source code (ติดตั้งตอนตั้งต้นโปรเจกต์)
    ├── web/
    └── api/
```

---

## 🚫 3. กฎเหล็ก (Strict Do's & Don'ts)

### ❌ ข้อห้ามเด็ดขาด (DON'Ts)
1. **ห้ามเพิ่ม Table, Endpoint, Library, External integration หรือแก้ Auth โดยไม่มี Part B (Design) ใน `spec.md` บน main**
2. **ห้ามลบหรือ Bypass Test เดิม**: Test พังให้แก้ Logic หรืออัปเดต Test ตาม spec ที่เปลี่ยนแล้วเท่านั้น ห้ามลบเพื่อให้ CI ผ่าน PR ที่ลบ ย้าย Skip หรือแก้บรรทัดของ Test เดิมต้องกรอก `CR:` ใน PR description (CI ตรวจ)
3. **ห้าม Hardcode Secrets/Credentials**: ดึงผ่าน Environment Variables (`.env`) เสมอ
4. **ห้ามใช้ `any`, `@ts-ignore` หรือ Python ที่ไม่มี Type Hint**
5. **ห้ามเพิ่ม External Library นอก Tech Stack (หมวด 1)** โดยไม่ระบุใน Areas of Concern ของ `spec.md` และได้ Tech Lead อนุมัติ เขียนชื่อ Package เป็น `code` ตรงตามที่ติดตั้ง เพราะ Hook และ CI ตรวจชื่อจาก `spec.md` และหมวด 1 ที่อยู่บน main

### ✅ สิ่งที่ต้องทำเสมอ (DOs)
1. **TDD**: เขียน Test จาก AC ใน spec ก่อนหรือพร้อมโค้ด ห้ามเขียนหลังโค้ดเสร็จ
2. **Validate ที่ Boundary**: ใช้ Schema Validation (Pydantic / Zod) กับ Input จาก Client และ External API
3. **Handle Errors**: ตอบกลับด้วย Standard Error Response Format
4. **Use Design Tokens**: ใช้ค่าจาก `tokens.json` เท่านั้น ห้าม Arbitrary values (เช่น `style="margin-top: 13px"`)
5. **Bug fix เริ่มจาก Failing Test**: Commit Test ที่ทำให้ Bug ปรากฏก่อน แล้วแก้โค้ดโดยไม่แตะ Test นั้น (CI ตรวจลำดับ Commit ใน Branch ของ Bug)
6. **Agent ผิดซ้ำ 2 ครั้ง ให้เพิ่มกฎในไฟล์นี้**: ผ่าน PR ให้ Tech Lead Review และรักษาไฟล์นี้ให้กระชับ เพราะ Agent อ่านทั้งไฟล์ทุก Session
7. **ค้นก่อนถาม ห้ามถามซ้ำ**: ก่อนถามเรื่อง Requirement ให้ค้นหัวข้อ Decisions ใน `intent/*/intent.md` และ `intent/*/spec.md` ถ้าตัดสินแล้วให้ใช้ตามนั้นและอ้างที่มา ถ้าผู้ใช้ต้องการเปลี่ยนการตัดสินเดิม ให้ทำตามขั้นตอน CR (หมวด 5.7)

---

## 🧪 4. Verification Commands

ก่อนสรุปงานหรือเปิด PR ต้องรันคำสั่งเหล่านี้และผ่าน 100%:

```bash
# 1. Lint & Format      # npm run lint / ruff check .
# 2. Type Safety        # npm run typecheck / mypy .
# 3. Unit & Integration # npm run test / pytest
# 4. Build              # npm run build
```

> เมื่อติดตั้ง `apps/` แล้ว ให้แทนด้วยคำสั่งจริง และเขียนกำกับว่า Output แบบไหนถือว่าผ่าน (เช่น `0 warnings`, `N passed, 0 skipped`) เพื่อให้ Agent ตรวจงานตัวเองได้

* **ตรวจตัวเองก่อนให้คนดู**: รันระหว่างทำงาน ไม่ใช่แค่ตอนจบ และแนบ Output จริงใน PR ห้ามสรุปว่า "ผ่าน" โดยไม่มี Output
* **Test Fail ให้แก้โค้ด** ห้าม Skip หรือลบ (หมวด 3 ข้อห้ามข้อ 2)
* **Verifier ก่อนเปิด PR**: รัน Subagent `verifier` (`.claude/agents/verifier.md`) ซึ่งเทียบ Diff กับแผนและ `spec.md` ใน Context ใหม่ แล้วรายงานอย่างเดียว

---

## 🤖 5. SDLC Loop (Phase 2)

**Repo นี้คือ Phase 2 (Production) ของโปรเจกต์** ส่วน Phase 1 และ 3 อยู่นอก Repo ตาม SOP (`LNK-010`) ทุก Stage จบด้วย Artifact ที่มีคนยอมรับแล้ว และ Stage ถัดไปเริ่มจากการอ่าน Artifact นั้น ขั้นตอนฉบับเต็มอยู่ใน README หมวด 1–12 หัวข้อย่อยด้านล่างบอกเลขหมวดของ README ที่คู่กัน

* **เข้า Phase 2**: ต้องมี TOR ที่เซ็นแล้ว ลงทะเบียนเป็น `LNK-001` ก่อนแตกรายการใน TOR เป็น intent
* **กลับจาก Phase 3**: Bug, CR และ Incident เข้ามาเป็น Issue หรือ intent ตามหมวด 5.2 เท่านั้น ราคา สัญญา และเอกสารที่เซ็นอยู่นอก Repo Repo เก็บแค่เลขเอกสารและเวอร์ชัน
* **คำว่า Production**: "Phase 2" หมายถึงช่วงพัฒนาใน Repo นี้ ส่วนระบบจริงของลูกค้าให้เขียนว่า "Production environment" เสมอ
* **Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ**: ต้องพิมพ์ `/pstack:<skill>` เอง Model ของ pstack ใช้ร่วมกันทั้งทีมที่ `.claude/rules/pstack-models.md` ห้ามมี `~/.claude/rules/pstack-models.md` ซ้อน
* **ลำดับความสำคัญ**: กฎในไฟล์นี้ชนะ Default ของ Skill และ Plugin ทุกตัว

### 5.1 intent, spec และ issue (README หมวด 2 และ 4)

intent บอกว่าทำไมต้องทำ spec บอกว่าต้องเป็นแบบไหน issue บอกว่าใครทำอะไรเมื่อไหร่ ทั้งสามอย่างไม่มีส่วนไหนทับกัน

| | intent | spec | issue |
| :--- | :--- | :--- | :--- |
| ตอบคำถาม | ทำไมต้องทำ ต้องการผลลัพธ์อะไร | ต้องเป็นแบบไหนจึงถือว่าเสร็จ | ใครทำชิ้นไหน เสร็จเมื่อไหร่ |
| หน่วย | 1 ปัญหา / Feature / CR | 1 ฉบับต่อ 1 intent | หลายใบต่อ 1 spec ใบละ 1 เจ้าของ จบใน 1 Sprint |
| เก็บที่ | `intent/NNN-slug/intent.md` | `intent/NNN-slug/spec.md` | GitHub Issues + Project (`LNK-009`) |
| ยอมรับ | Merge PR | Merge PR | ไม่ต้องอนุมัติ ปิดด้วย PR |
| เมื่อเปลี่ยน | น้อย ถ้าเปลี่ยนถือเป็น CR | ปานกลาง ถ้าเปลี่ยนนับเป็น Rework | บ่อย แตกใบหรือย้าย Sprint ได้อิสระ |
| เป็นต้นฉบับของ | เหตุผลและขอบเขต | Requirement, Design, Acceptance Criteria | สถานะ ผู้รับผิดชอบ เวลา |
| เครื่องมือ | Skill `intent-writer` | Skill `spec-writer` → subagent `spec-reviewer` | ฟอร์มใน `.github/ISSUE_TEMPLATE/` |

1. **Issue ไม่เก็บ Requirement**: ใส่ลิงก์ไปหัวข้อใน spec (เช่น `AC-2`) ถ้า Requirement ต้องเปลี่ยน ให้แก้ที่ spec
2. **ข้อตกลงต้องอยู่ในไฟล์**: ข้อตกลงใน Comment ของ Issue หรือ PR ยังไม่นับจนกว่าจะ Commit ลงหัวข้อ Decisions ของ intent หรือ spec
3. **ไม่มีคำถามค้าง**: intent และ spec ที่ Merge แล้วต้องไม่มีคำถามค้างหรือคำว่า TBD (CI ตรวจ) เรื่องที่ยังไม่ได้ตัดสินให้ย้ายไป Out of scope ห้ามเพิ่มหัวข้อ Open questions แม้ Template ของ Playbook จะมี
4. **spec มีเฉพาะเมื่อมี intent** และเขียนหลัง intent ถูก Merge Part B (Design) ต้องมีเมื่องานแตะหมวดของ Risk High หรือเพิ่ม Library นอกนั้นใส่ `N/A: <เหตุผล>`

### 5.2 งานไหนต้องมี intent (README หมวด 3)

งานใหญ่เริ่มจาก intent ส่วนงานเล็กเปิด Issue ได้เลย

| ประเภทงาน | intent | วิธีทำ |
| :--- | :--- | :--- |
| Feature ใหม่ | สร้างใหม่ | intent ใหม่ + Parent issue |
| CR ที่เป็นปัญหาใหม่ หรือขยายขอบเขต | สร้างใหม่ | intent ใหม่ อ้าง intent เดิมในหัวข้อ "ต่อจาก intent" |
| CR ที่ยังเป็นปัญหาเดิม | ใช้ของเดิม | PR แก้ intent หรือ spec เดิม + Sub-issue ใหม่ใต้ Parent เดิม |
| Bug ใหญ่ หรือแก้แล้วกระทบ Design | สร้างใหม่ | intent ใหม่ แล้วเข้าลูปตามปกติ |
| Bug เล็ก | ไม่ต้องมี | Issue Type Bug ใช้เลข intent ของ Feature นั้น Commit Test ที่ Fail ก่อน |
| Chore | ไม่ต้องมี | Issue `[CHORE]` |

* **ทุก Issue ต้องระบุที่มาได้ 1 ใน 3 แบบ**: มาจาก intent ไหน, เป็น Bug ของ intent ไหน หรือเป็น Chore
* **Bug หรือ CR**: ระบบทำงานไม่ตรงกับ spec คือ Bug ถ้าตัว spec เองต้องเปลี่ยน คือ CR
* **งาน Technical ใหญ่** เช่น ย้ายฐานข้อมูลหรืออัปเกรด Framework ต้องเปิด intent โดย TL เป็นผู้ริเริ่ม ห้ามใช้ `[CHORE]` เพื่อข้าม spec

### 5.3 เลขและการตั้งชื่อ (README หมวด 6)

เลข intent `NNN` ผูกทุกอย่างเข้าด้วยกัน ค้นด้วย `012` ต้องเจอทั้งโฟลเดอร์ Issue Branch และ PR

| สิ่งที่ตั้งชื่อ | รูปแบบ | ตัวอย่าง |
| :--- | :--- | :--- |
| intent | `intent/NNN-slug/` เลข 3 หลักรันต่อ Repo ห้ามใช้ซ้ำแม้ intent ที่ถูกปฏิเสธ slug เป็นภาษาอังกฤษตัวเล็ก 2–5 คำ ห้ามเปลี่ยนชื่อโฟลเดอร์หลัง Merge | `intent/012-split-payment/` |
| Issue | `[NNN]` นำหน้าชื่อ และผูกเป็น Sub-issue ของ Parent issue | `#42 [012] API: split endpoint` |
| Branch | `NNN-<issue>-slug` ถ้าเป็น Bug ใช้ `NNN-<issue>-bug-slug` ส่วน PR ของ intent และ spec ใช้เลข Parent issue | `012-42-split-endpoint`, `012-55-bug-rounding`, `012-40-spec` |
| PR | ชื่อขึ้นต้นด้วย `[NNN]` PR ของ intent และ spec ใช้ `Refs #<parent>` PR ของโค้ดใช้ `Closes #<task>` | `[012] API: split endpoint` |
| งานที่ไม่มี intent | Issue `[BUG]` หรือ `[CHORE]` และ Branch `bug-<issue>-slug` หรือ `chore-<issue>-slug` ถ้าเป็น Bug ของ Feature ที่มี intent ให้ใช้เลข intent นั้น ตั้ง Type เป็น Bug และตั้ง Branch ตามแถว Branch | `[CHORE] อัปเดต FastAPI`, `bug-61-login-timeout` |

* **Parent issue** `[NNN] <ชื่องาน>` เปิดพร้อม PR ของ intent เลขจึงถูกจองไว้แม้ intent ถูกปฏิเสธ (ปิด Parent เป็น Not planned)
* **Sub-issue**: ผูกผ่านหน้าเว็บ (Add sub-issue) หรือ `gh api graphql -f query='mutation($p:ID!,$c:ID!){addSubIssue(input:{issueId:$p,subIssueId:$c}){issue{number}}}' -f p=<id ของ Parent> -f c=<id ของ Issue ลูก>` (หา id ด้วย `gh issue view <N> --json id`) เพราะ `gh issue` ยังไม่มี Flag สำหรับ Sub-issue
* **ปิดงาน**: เมื่อ Sub-issue ปิดครบทุกใบ จึงปิด Parent issue

### 5.4 Risk, Size และแผน (README หมวด 4 และ 5)

ทุก intent และทุก Issue ต้องมี Risk และ Size ตั้งแต่ตอนสร้าง ค่าเหล่านี้เป็น Field ใน GitHub Project ที่เดียว ส่วน `intent.md` เขียนแค่เหตุผลของ Risk ไว้ใต้หัวข้อ Constraints

| Risk | เกณฑ์ | สิ่งที่ต้องทำ |
| :--- | :--- | :--- |
| High | แตะ DB schema/Migration, API contract ระหว่าง Front กับ Back, Auth/สิทธิ์, เงินหรือ Payment, ข้อมูลส่วนบุคคล หรือการเชื่อมต่อระบบของลูกค้า | มี `plan.md` และ Lead อนุมัติก่อนเขียนโค้ด, Lead Review PR และทดสอบเอง |
| Medium | แตะหลาย Module หรือโค้ดที่ใช้ร่วมกัน หรือส่วนที่ยังไม่มี Test ครอบคลุม | สรุปแผนใน PR description, Lead Review PR |
| Low | อยู่ใน Module เดียว มี Test ครอบคลุมแล้ว และไม่แตะหมวดของ High | สรุปแผนใน PR description, Lead หรือ Dev อีกคน Review |

| Size | Issue (เวลาทำ) | intent (จำนวน Issue) |
| :--- | :--- | :--- |
| S | ไม่เกิน 1 วัน | 1–2 |
| M | 2–3 วัน | 3–5 |
| L | เกิน 3 วัน: ต้องแตกให้เล็กลงก่อนเข้า Sprint | 6–10 |
| XL | – | เกิน 10: พิจารณาแยกเป็นหลาย intent |

* **ผู้กำหนด**: PM/TL กำหนดตอนเขียน intent และตอนแตก Issue Dev ปรับ Risk ขึ้นได้เองถ้าพบความเสี่ยงเพิ่มตอนวางแผน แต่การปรับลงต้องให้ TL ตกลง Agent เสนอค่าพร้อมเหตุผลได้ แต่ห้ามปรับลงเอง
* **Risk ของ intent** เท่ากับระดับสูงสุดของ Issue ที่อยู่ใต้ intent นั้น หลังแตกงานเสร็จให้ปรับให้ตรง

**แผน (Plan):**
1. **ทุก Task ที่แก้โค้ดต้องวางแผนใน Plan mode ก่อน**: ป้อน spec ให้ Agent ร่างแผนแล้วซัก (อะไรอาจพัง ขั้นไหนเสี่ยงที่สุด ทางเลือกไหนที่ไม่เลือกเพราะอะไร) จนคนที่ไม่เห็นบทสนทนาอ่านแล้ว Implement ได้ แล้วจึงใช้ `/pstack:poteto-mode` หรือ `/pstack:tdd`
2. **แผนใช้ 4 หัวข้อเสมอ**: ไฟล์ที่จะเปลี่ยน, ลำดับงาน, ความเสี่ยง และ Test ที่ใช้พิสูจน์ (AC → Test)
3. **`plan.md` บังคับเมื่อ** Issue เป็น Risk High หรือ Dev ที่ยังใหม่ทำ Issue Size M ขึ้นไป เก็บที่ `intent/NNN-slug/plans/<เลข issue>-<slug>.md` (Template ที่ `intent/_template/plans/`) เปิด Draft PR ที่มี `plan.md` เป็น Commit แรก รอ Lead อนุมัติใน PR แล้วจึง Push โค้ดตามเข้า PR เดียวกัน กรณีอื่นเขียน 4 หัวข้อใน PR description ไฟล์แผนที่อยู่นอก `plans/` CI จะ Fail
4. **Implement ไม่ตรงแผน**: แก้ `plan.md` ใน Commit เดียวกัน หรือแก้ PR description
5. **อ่านจากต้นฉบับทุกครั้งที่เริ่ม Session**: `gh issue view <N> --comments`, spec และ `plan.md` ห้ามใช้ความจำของเครื่องมือแทน

### 5.5 การอนุมัติ (README หมวด 12)

ห้ามคนเขียนเป็นคน Merge เอง ทีมที่คนหนึ่งถือหมวก PM, TL และ PO ถ้า Merge PR ของตัวเอง การอนุมัติด้วยการ Merge ก็ไม่มีความหมาย

| Artifact | ผู้เขียน | ผู้อนุมัติ (ต้องไม่ใช่ผู้เขียน) |
| :--- | :--- | :--- |
| `intent.md` | ผู้ริเริ่ม (AL หรือ Lead) | คนที่ถือหมวก PO อีกคน (Lead อีกคน หรือ AL) |
| `spec.md` | ผู้ที่รัน Session Design | AL ดู Part A (Requirement), Lead ดู Part B (Design) |
| `plan.md` | Dev | Lead |
| PR ของโค้ด | Dev | ตาม Risk: Lead หรือ Dev อีกคน |
| Deploy ขึ้น Production environment | – | TL ผ่าน Jenkins ถ้า TL เขียนโค้ดชุดนั้นเอง ให้ Lead อีกคนอนุมัติ |

* **ไม่ใช้ Branch protection ของ GitHub**: Jenkins (`LNK-011`) เป็นด่านตรวจแทน และหยุด Deploy ถ้า Commit ไม่ได้มาจาก PR ที่ผู้อนุมัติไม่ใช่ผู้เขียน (README หมวด 9) GitHub จึงไม่กัน Merge ให้ Agent ต้องไม่ Merge เอง
* **เข้า main ผ่าน PR เท่านั้น**: ห้าม Push ตรงเข้า main หรือ master ทั้งคนและ Agent (lefthook `pre-push` และ Hook ของ Claude Code บล็อกไว้ ส่วน Jenkins หยุด Deploy ถ้าหลุดไป) ยกเว้น Push ครั้งแรกของ repo ที่เพิ่งสร้างด้วย CLI ซึ่งคนต้องรันเอง (README หมวด 13.1)
* **Always-pause**: Agent หยุดถามมนุษย์ทุกครั้ง แม้ได้ Autonomy เต็มที่ ในกรณี: Approve หรือ Merge PR ทุกชนิด, Deploy ขึ้น Production environment, ปรับ Risk ลง, เพิ่ม Library ใหม่, ลบหรือแก้ Test เดิม
* **Hook ของ Always-pause** (`.claude/hooks/always-pause.sh` และ `.github/scripts/check-changes.py`, README หมวด 13.5): Claude Code ขึ้นหน้าต่างให้คนยืนยันก่อน Approve หรือ Merge PR, Deploy ที่ลงทะเบียนไว้, เพิ่ม Library ที่ยังไม่มีใน spec และลบ ย้าย Skip หรือแก้ Test เดิม ส่วนการ Push เข้า main หรือ master ถูกปฏิเสธเสมอ เครื่องมืออื่นที่ไม่มี Hook ต้องหยุดถามเองตามข้อก่อนหน้า และ CI (`change-guard.yml`) ตรวจ Library กับ Test ซ้ำในทุก PR
* **เมื่อถึงกรณี Always-pause หรือ Hook ปฏิเสธ**: ห้ามหยุดเงียบและห้ามเลือกทางเอง ให้ถามผู้ใช้เป็นคำถามพร้อมตัวเลือก (เช่น AskUserQuestion) ว่าจะทำต่ออย่างไร แล้วทำตามที่ผู้ใช้เลือกเท่านั้น ถ้าผู้ใช้กดไม่ยืนยันในหน้าต่างของ Hook ถือเป็นคำสั่งแล้ว ให้หยุดรอคำสั่งถัดไป
  * ตัวเลือกต้องมีทางที่ผ่าน PR หรือให้คนกดเอง (เช่น Push เข้า Branch ของงานแล้วเปิด PR หรือให้ Reviewer กด Approve หรือ Merge บน GitHub) และทางที่ยังไม่ทำขั้นนี้
  * ห้ามเลี่ยงด้วยคำสั่งรูปแบบอื่น, MCP tool หรือการแก้ Hook ถ้าเครื่องมือถามผู้ใช้ไม่ได้ (เช่น `claude -p`) ให้รายงานพร้อมตัวเลือกแล้วจบงาน

### 5.6 Review (README หมวด 9)

PR ทุกอันต้องผ่าน CI และ AI review ก่อนถึงคน ส่วน Lead ตัดสินแค่ 3 เรื่อง คือ ครอบคลุม spec ไหม ตรงกับแผนไหม และความเสี่ยงยอมรับได้ไหม PR ที่ Agent เปิดต้องให้ Lead ตอบ 3 เรื่องนี้ได้จาก PR description

1. **ก่อนเปิด PR**: รันคำสั่งหมวด 4 และ Subagent `verifier` แล้วแนบผล Test และ Screenshot ใน PR
2. **AI review**: Claude Review ทุก PR ตาม `REVIEW.md` (Convention, Code smell, Security) และตอบ Comment ที่ขึ้นต้นด้วย `@claude` AI review ไม่นับเป็นการอนุมัติ และไม่ Block เอง Finding เป็นข้อมูลให้คนตัดสินใจ
3. **คน Review ตามตาราง Risk**: ตรวจว่า Test ครอบคลุม AC ใน spec และ Diff ตรงกับแผน ใช้ผล Test และ Screenshot ที่แนบมาแทนการกดทดสอบเอง ยกเว้น Risk High ที่ Lead ทดสอบเองด้วย
4. **Finding ที่เจอซ้ำ** ให้แปลงเป็นกฎในไฟล์นี้ (หมวด 3 DO ข้อ 6) หรือเป็น Check ใน `lefthook.yml` / CI ถ้าต้องบังคับแบบไม่มีข้อยกเว้น

### 5.7 Bug และ CR (README หมวด 10 และ 11)

**Bug**: TL คัดแยกทุกตัวและเป็นคนเอา Label `needs-triage` ออก Agent ช่วยเทียบกับ spec และเสนอผลได้ แต่ห้ามเอา Label ออกเอง
1. **เทียบกับ spec**: ระบบทำงานไม่ตรง spec คือ Bug ทีมแก้เอง ถ้าลูกค้าต้องการให้ต่างจาก spec คือ CR ส่งต่อให้ AL ห้ามแก้ spec ในนามของ Bug fix
2. **แยกตามขนาด**: Bug เล็กเปิด Issue `[NNN]` Type Bug พร้อม Risk และ Size ใต้ Parent ของ Feature นั้น ถ้า Parent ปิดไปแล้วให้เป็น Issue เดี่ยวที่ใช้เลข `[NNN]` เดิม ส่วน Bug ใหญ่หรือกระทบ Design ให้เปิด intent ใหม่
3. **แก้**: ใช้ Branch ของ Bug ตามหมวด 5.3 Commit Test ที่จำลอง Bug และ Fail ก่อน แล้วแก้โค้ดจน Test ผ่านโดยไม่แตะ Test ตัวนั้น (Hook ล็อก Test ที่ Commit แล้ว และ CI ตรวจลำดับ Commit) Bug ที่เจอบน Production environment ให้เก็บ Test นั้นไว้เป็น Regression test ถาวร

**CR**: AL รับคำขอและตกลงกับลูกค้านอก Repo หลัง TL ประเมินผลกระทบแล้ว (README หมวด 11)
1. **ช่วย TL ประเมินผลกระทบ**: อ่าน spec กับโค้ด แล้วระบุ intent และ Issue ที่กำลังทำซึ่งได้รับผลกระทบ พร้อมเสนอ Risk และ Size
2. **ผูกหลักฐานก่อน Merge**: PR ที่แก้ intent หรือ spec ตาม CR ต้องมีเลขเอกสาร CR และเวอร์ชันที่เซ็นแล้วในหัวข้อ Change requests ของ `intent.md` ก่อนขอ Review ระหว่างรอเซ็นให้เก็บเป็น Draft PR ถ้าใส่ลิงก์ ลิงก์ต้องตั้งสิทธิ์แล้ว เพราะทุกคนที่เข้า Repo ได้รวมถึง Freelancer จะเห็น
3. **แก้ intent และ spec**: ปัญหาเดิมแก้ฉบับเดิมและเพิ่มแถวใน Change Log ของ spec ปัญหาใหม่เปิด intent ใหม่ ทั้งสองแบบผ่านการอนุมัติเหมือนงานใหม่
4. **ปรับงานที่กำลังทำ**: แก้หรือปิด Issue ที่ได้รับผลกระทบ แก้ `plan.md` ที่มีอยู่ แล้วเข้าลูปเดิม

---

## 🗂️ 6. Local vs Shared State

หลักการ: **สิ่งที่ทีมใช้ร่วมกันอยู่ใน Git หรือ GitHub ส่วนของส่วนตัวอยู่ในเครื่องของคนนั้นเท่านั้น** (`.gitignore`, `lefthook` และ CI ตรวจด้วย `.github/scripts/check-workspace.sh`)

| ประเภท | ตำแหน่ง | ใช้ร่วมกัน? |
| :--- | :--- | :--- |
| intent, spec, plan.md | `intent/` | ✅ ผ่าน PR |
| writeups, ROLES, LINKS | `docs/` | ✅ ผ่าน PR |
| Issue, Sprint และสถานะงาน (Status, Iteration, Risk, Size) | GitHub Issues + Project (`LNK-009`) | ✅ |
| Skill, Subagent, Rule ของทีม | `.agents/skills/`, `.claude/agents/`, `.claude/rules/` | ✅ ผ่าน PR |
| Profile และ Path mapping | `.local/` (ยกเว้น `profile.example.md`) | ❌ |
| ค่าส่วนตัวของเครื่องมือ | `.claude/settings.local.json`, `CLAUDE.local.md` | ❌ |

* **ห้ามลิงก์ไป `.local/` จากไฟล์ที่ Commit**: คนอื่นไม่มีไฟล์นี้ (CI ตรวจ)
* **Draft อยู่ใน Branch หรือ PR**: งานที่อยากให้คนอื่นเห็นระหว่างทางให้เปิด Draft PR

---

## 🔗 7. External Resources (`docs/LINKS.md`)

1. ของที่อยู่นอก Repo (TOR, เอกสาร CR, SOP, NAS, Google Drive, Figma, Cloud Storage, Vault, GitHub Project, Jenkins, เอกสารกระดาษ) ต้องมีแถวใน `docs/LINKS.md`
2. ในเอกสารของ `intent/` และ `docs/` ให้อ้างด้วย `LNK-XXX` หรือเลขเอกสารและเวอร์ชัน แทน URL ตรง
3. ถ้าผู้ใช้พูดถึงที่เก็บที่ยังไม่มีใน `LINKS.md` ให้เสนอเพิ่มแถวด้วย ID ถัดไป
4. ห้ามใส่ Secret ใน `LINKS.md` ถ้าเป็น Credential ให้ระบุแค่ชื่อ Item ใน Vault ลิงก์ไปเอกสารของลูกค้าต้องตั้งสิทธิ์แล้ว เพราะทุกคนที่เข้า Repo ได้จะเห็น
5. **ห้ามเดาว่าเข้าถึงที่เก็บภายนอกได้**: ถ้าเปิดไม่ได้ ให้ดู Path Mapping ใน `.local/profile.md` หรือขอเนื้อหาจากผู้ใช้ ห้ามแต่งเนื้อหาของเอกสารที่ไม่ได้อ่าน

---

## 🔁 8. Tool & Model Agnostic Rules

1. **กฎอยู่ที่ `AGENTS.md` ที่เดียว**: Entry file ของเครื่องมืออื่น (`CLAUDE.md`, `GEMINI.md`) ต้องเป็น symlink มาที่นี่ (CI ตรวจ) โฟลเดอร์ของเครื่องมือ (`.claude/`, `.cursor/`, `.codex/`) เก็บได้เฉพาะการตั้งค่า เช่น Permission, Hook, Plugin
2. **Skill อยู่ที่ `.agents/skills/` ที่เดียว**: เครื่องมือที่ต้องการ Path ของตัวเองให้ symlink มาที่นี่ (แบบ `.claude/skills`)
3. **สถานะอยู่ในไฟล์หรือ GitHub ไม่ใช่ Memory ของเครื่องมือ**: Role และค่าส่วนตัวอยู่ใน `.local/` สิ่งที่ตกลงอยู่ใน `intent/` และ `docs/` ส่วนงานและสถานะอยู่ใน GitHub Issues และ Project ซึ่งทุกเครื่องมืออ่านได้ผ่าน `gh` Memory ของเครื่องมือใช้ช่วยจำได้ แต่ถ้าขัดกัน ให้เชื่อไฟล์และ Issue
4. **บังคับกฎด้วย Git hook, CI และ Jenkins**: Guard ที่สำคัญต้องอยู่ใน `lefthook.yml`, `.github/` หรือ Jenkins Hook ของเครื่องมือเป็นแค่ตัวเตือนเพิ่ม
5. **Stage วัดที่ Artifact ไม่ได้วัดที่เครื่องมือ**: ถ้าเครื่องมือเรียก Skill หรือ pstack ไม่ได้ ให้อ่าน `SKILL.md` หรือ Template แล้วทำตามเอง Artifact ต้องผ่านเกณฑ์เดียวกัน
6. **Subagent คือ Prompt**: ถ้าเครื่องมือไม่รองรับ Subagent ให้อ่านไฟล์ใน `.claude/agents/` (`spec-reviewer.md`, `verifier.md`) แล้วทำตามเอง
7. **Model**: `.claude/rules/pstack-models.md` ใช้กับ pstack เท่านั้น เครื่องมืออื่นเลือกโมเดลได้อิสระ
8. **ก่อนสลับเครื่องมือกลางงาน**: ทำ WIP commit และ Comment ความคืบหน้าใน Issue ของ Task เพื่อให้เครื่องมือใหม่อ่านต่อได้
