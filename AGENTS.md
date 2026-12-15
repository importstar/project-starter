# AGENTS.md - Project Rules & Agent Guidelines

> **คำเตือนสำหรับ AI Agent**: ไฟล์นี้คือกฎสูงสุดของโปรเจกต์ ต้องทำตามทุกครั้งที่สร้างหรือแก้ไฟล์
> ใช้กับทุกเครื่องมือและทุกโมเดล (Claude Code, Codex, Cursor, Gemini ฯลฯ) ดูหมวด 8
> กระบวนการทำงานอิง [AI-native SDLC Playbook](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) ของ Anthropic (หมวด 5)

---

## 🧭 0. Session Start Protocol (ทุกเครื่องมือ ทุก Session)

ก่อนเริ่มงานแรกของทุก Session ให้ทำหมวด 0.1 แล้วตามด้วย 0.2

### 0.1 Profile ของเจ้าของเครื่อง

1. **อ่าน `.local/profile.md`**: บอกชื่อ, Role (Role ID ตาม `specs/ROLES.md`) และภาษาที่ใช้คุย
2. **ถ้าไม่มีไฟล์นี้ หรือ `roles` ว่าง ต้องทำ Onboarding ให้เสร็จก่อนงานที่สร้างหรือแก้ไฟล์ทุกชนิด** (คำถามที่ไม่ต้องแก้ไฟล์ตอบได้ก่อน แต่ต้องชวนทำ Onboarding ด้วย)
   1. สรุปตาราง Role จาก `specs/ROLES.md` (Role ID, งานหลัก, Stage) พร้อมชุด Role ที่พบบ่อย ให้ผู้ใช้เลือก **ได้มากกว่า 1 Role**
   2. ถาม `user_name`, `communication_language`, `user_skill_level` และ `primary_role` (เฉพาะเมื่อเลือกหลาย Role)
   3. สร้าง `.local/profile.md` จาก `.local/profile.example.md` แล้วแสดงให้ผู้ใช้ยืนยัน
   4. ห้ามเดา Role จากชื่อ, Git config หรือประวัติ Commit
3. **ใช้ Role เป็นบริบท**: แนะนำ Stage, เครื่องมือ และไฟล์ตามคอลัมน์ของ Role ใน `specs/ROLES.md` ถ้างานอยู่นอกพื้นที่ของ Role ให้ทักท้วง 1 ครั้งตาม `specs/ROLES.md` หมวด 3 Role ไม่ได้ให้สิทธิ์อนุมัติ และกฎ Always-pause ในหมวด 5 ใช้ทุกกรณี
4. **เปลี่ยน Role ได้ตลอด**: แก้ `.local/profile.md` และอัปเดต `updated`
5. **Profile เป็นข้อมูลส่วนตัว**: ห้ามคัดลอกลงไฟล์ที่ Commit, PR description หรือบริการภายนอก

### 0.2 Project Init (ทำครั้งเดียว หลังสร้างโปรเจกต์ใหม่จาก Template)

**โปรเจกต์ที่ยังไม่ได้ Init** คือโปรเจกต์ที่หัวข้อแรกของ `README.md` ยังมี `[Project Name]` ยกเว้น repo `importstar/project-starter` ซึ่งเป็นตัว Template เอง (ตรวจจาก `git remote get-url origin`) ห้าม Init ใน repo นั้น

เมื่อพบ ให้แจ้งผู้ใช้และเสนอทำขั้นตอนต่อไปนี้ (ควรเป็น Role `pm` หรือ `tech-lead`)

1. ถามชื่อโปรเจกต์ แล้วแทน `[Project Name]` ในหัวข้อของ `README.md`
2. กรอกแถว **Template** ใน README Quick Facts เป็น `project-starter v<ค่าใน .template-version> · สร้างเมื่อ <วันที่ Init>`
3. **ห้ามแก้ `.template-version`**: เป็นหลักฐานว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน
4. ชวนผู้ใช้กรอก Quick Facts ที่เหลือและ `specs/LINKS.md` (โดยเฉพาะ `LNK-009` GitHub Project และ `LNK-010` SOP กับลูกค้า) แล้ว Commit ด้วยข้อความ `chore: init project from project-starter v<version>`
5. **ตั้งค่า GitHub**: คำสั่งเหล่านี้แก้ระบบภายนอก Agent ต้องแสดงคำสั่งและรอผู้ใช้ยืนยันก่อนรัน
   1. `gh auth refresh -s project`
   2. สร้าง Label ด้วย `gh label create <name> --force`: `kind/intent`, `kind/bug`, `kind/plan`, `status/triage`, `status/accepted`, `status/draft`, `status/approved`
   3. สร้าง Project: `gh project create --owner <org> --title "<ชื่อโปรเจกต์>"` แล้วเชื่อมกับ Repo ด้วย `gh project link <n> --owner <org> --repo <org>/<repo>` และกรอก URL ลง `LNK-009`
   4. ใน Settings ของ Project (หน้าเว็บ) เปิด Workflow ในตัว: **Auto-add to project** (Filter `is:issue label:kind/intent,kind/bug,kind/plan`), **Item closed** และ **Pull request merged** ให้ตั้ง Status เป็น Done
   5. สร้าง `.github/CODEOWNERS` ให้ `specs/` เป็นของ PM และ Tech Lead และเปิด Branch protection บน main: Require pull request, Require review from Code Owners (หมวด 5.2 ข้อ 6)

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
├── specs/                    # ต้นฉบับของสิ่งที่ตกลงกัน (แก้ผ่าน PR เท่านั้น)
│   ├── changes/              # 1 โฟลเดอร์ต่องาน 1 ชิ้น: <เลข Intent issue>-<slug>/spec.md
│   │   └── _template/        # Template ของ spec.md
│   ├── product/              # เอกสารระดับโปรเจกต์ (ไม่บังคับ) เช่น Overview, UX guideline, Research
│   ├── writeups/             # Handover และ Post-mortem
│   ├── ROLES.md              # Role ในโปรเจกต์และหน้าที่
│   └── LINKS.md              # สารบัญของที่อยู่นอก Repo (SOP, Drive, Figma, Vault, GitHub Project)
├── .local/                   # 🔒 Local-only (gitignored ยกเว้น profile.example.md)
├── .agents/skills/           # Skill ของทีม (ต้นฉบับ): write-intent, write-spec
├── .claude/                  # Claude Code: settings.json, agents/, rules/, skills -> ../.agents/skills
├── .github/                  # Issue forms (Intent, Bug, Plan), PR template, CI, scripts/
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
2. **ห้ามลบหรือ Bypass Test เดิม**: Test พังให้แก้ Logic หรืออัปเดต Test ตาม Requirement ใหม่ที่ยอมรับแล้วเท่านั้น ห้ามลบเพื่อให้ CI ผ่าน
3. **ห้าม Hardcode Secrets/Credentials**: ดึงผ่าน Environment Variables (`.env`) เสมอ
4. **ห้ามใช้ `any`, `@ts-ignore` หรือ Python ที่ไม่มี Type Hint**
5. **ห้ามเพิ่ม External Library นอก Tech Stack (หมวด 1)** โดยไม่ระบุใน Areas of Concern ของ `spec.md` และได้ Tech Lead อนุมัติ

### ✅ สิ่งที่ต้องทำเสมอ (DOs)
1. **TDD**: เขียน Failing Test ตาม AC (Given-When-Then) ก่อน Implement
2. **Validate ที่ Boundary**: ใช้ Schema Validation (Pydantic / Zod) กับ Input จาก Client และ External API
3. **Handle Errors**: ตอบกลับด้วย Standard Error Response Format
4. **Use Design Tokens**: ใช้ค่าจาก `tokens.json` เท่านั้น ห้าม Arbitrary values (เช่น `style="margin-top: 13px"`)
5. **Bug fix เริ่มจาก Failing Test**: Commit Test ที่ทำให้ Bug ปรากฏก่อน แล้วแก้โค้ดโดยไม่แตะ Test นั้น
6. **Agent ผิดซ้ำ 2 ครั้ง ให้เพิ่มกฎในไฟล์นี้**: ผ่าน PR ให้ Tech Lead Review และรักษาไฟล์นี้ให้กระชับ เพราะ Agent อ่านทั้งไฟล์ทุก Session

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
* **Verifier ก่อนเปิด PR**: รัน Subagent `verifier` (`.claude/agents/verifier.md`) ซึ่งเทียบ Diff กับ Plan issue และ `spec.md` ใน Context ใหม่ แล้วรายงานอย่างเดียว

---

## 🤖 5. AI-native SDLC Loop

**ทุก Stage จบด้วย Artifact ที่มีคนยอมรับแล้ว และ Stage ถัดไปเริ่มจากการอ่าน Artifact นั้น** สายของ Artifact คือ Audit trail ว่าใครขออะไร Agent ทำอะไร และใครยอมรับ มนุษย์ใช้เวลาตรวจ Artifact ไม่ใช่นั่งดู Agent แก้ทีละบรรทัด

| Stage | Artifact | ผู้ยอมรับ (สัญญาณที่ปล่อย Stage ถัดไป) | เครื่องมือ |
| :--- | :--- | :--- | :--- |
| 1. Plan | Intent issue `#N` (`kind/intent`) | PM ติด `status/accepted` หรือปิดเป็น Not planned | Skill `write-intent` |
| 2. Design | `specs/changes/<N>-<slug>/spec.md` | Merge PR: PM Approve Part A และ Tech Lead Approve Part B | Skill `write-spec`, `/pstack:architect`, `/pstack:how` → subagent `spec-reviewer` |
| 3. Build | Plan issue (`kind/plan`, Sub-issue ของ `#N`) → Code | ผู้อนุมัติติด `status/approved` | Plan mode → `/pstack:poteto-mode`, `/pstack:tdd` |
| 4. Test | Test + Output ของหมวด 4 ใน PR | Agent ตรวจตัวเอง → subagent `verifier` → CI | `/pstack:tdd`, `verifier` |
| 5. Deploy | PR ที่ `Closes` Plan issue → Release | มนุษย์ Approve PR ตาม `REVIEW.md` และอนุมัติ Deploy Production | `/pstack:interrogate`, `/pstack:no-comments` |
| 6. Maintain | `specs/writeups/POSTMORTEM-*.md` | Tech Lead | ทุก Action item ที่แก้ระบบต้องเปิดเป็น Intent หรือ Bug issue ใหม่ แล้ววนกลับ Stage 1 |

* **Always-pause**: หยุดถามมนุษย์ทุกครั้ง แม้ได้ Autonomy เต็มที่ ในกรณี: การยอมรับ Artifact ทุก Stage (Label `status/accepted` / `status/approved`, Approve หรือ Merge PR, Status `BASELINED`), Deploy Production, เพิ่ม Library ใหม่, ลบหรือแก้ Test เดิม
* **งานกับลูกค้าอยู่นอก Repo**: การตกลง Scope, ตรวจรับ (UAT), Go-Live และค่าใช้จ่ายของ Change เป็นไปตาม SOP (`LNK-010`) Repo เก็บแค่ผลที่มีผลต่องาน คือ Status `BASELINED` ใน `spec.md` พร้อมวันที่และ `LNK` ของเอกสารที่ตกลง
* **Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ**: ต้องพิมพ์ `/pstack:<skill>` เอง Model ของ pstack ใช้ร่วมกันทั้งทีมที่ `.claude/rules/pstack-models.md` ห้ามมี `~/.claude/rules/pstack-models.md` ซ้อน
* **ลำดับความสำคัญ**: กฎในไฟล์นี้ชนะ Default ของ Skill และ Plugin ทุกตัว

### 5.1 Plan: Intent issue

1. ความต้องการทุกเรื่อง (ไอเดีย, คำขอลูกค้า, Change, Incident) เริ่มที่ Intent issue จากฟอร์ม `.github/ISSUE_TEMPLATE/01_intent.yml` เขียนด้วยคำของคนที่ขอ ยังไม่ใส่วิธีทำ
2. **Change แทน CR เดิม**: การเปลี่ยนสิ่งที่มี `spec.md` แล้ว ให้เปิด Intent ประเภท Change และกรอก `Amends` ถ้า spec นั้น `BASELINED` ต้องตกลงกับลูกค้าตาม SOP ก่อน PM ติด `status/accepted`
3. **Bug vs Change**: ระบบไม่ทำตาม AC ใน `spec.md` คือ Bug (ฟอร์ม `02_bug_report.yml` แล้วไป Plan issue ได้เลย) ถ้าต้องการสิ่งที่ AC ไม่ได้ระบุ คือ Change

### 5.2 Design: `spec.md`

1. **ที่อยู่**: `specs/changes/<N>-<slug>/spec.md` โดย `N` คือเลข Intent issue และ `slug` เป็นภาษาอังกฤษตัวเล็ก 2–5 คำคั่นด้วย `-` บอกผลลัพธ์ ห้ามเปลี่ยนชื่อโฟลเดอร์หลัง Merge
2. **เนื้อหา**: คัดลอกจาก `specs/changes/_template/` Part A คือ Requirements และ AC ส่วน Part B คือ Design (ต้องมีตามหมวด 3 ข้อห้ามข้อ 1 นอกนั้นใส่ `N/A: <เหตุผล>`) และระบุ Areas of Concern ให้ชัด
3. **การยอมรับคือการ Merge PR** (Branch `spec/<N>-<slug>`) หลัง `spec-reviewer` ได้ผล `READY` ไม่ต้องเซ็นชื่อในไฟล์
4. **Status**: `ACCEPTED` (อยู่บน main) → `BASELINED` (PM ตั้งเมื่อตกลงกับลูกค้าแล้ว) → `DONE` หรือ `CANCELLED` PR ที่ตั้ง `DONE` (PR สุดท้ายของงาน) ต้องมี `Closes #<เลข Intent>` ด้วย เพราะ GitHub ไม่ปิด Issue แม่ให้เองเมื่อ Sub-issue ปิดครบ ส่วน `CANCELLED` ให้ PM ปิด Intent issue เป็น Not planned
5. **spec บน main คือต้นฉบับ**: แก้ผ่าน PR เท่านั้น ถ้าแก้ Part A ของ spec ที่ `BASELINED` ต้องอ้าง Intent ประเภท Change ที่ `status/accepted` แล้ว และเพิ่มแถวใน Change Log
6. **ล็อกด้วย CODEOWNERS**: ตอน Init ให้สร้าง `.github/CODEOWNERS` กำหนด PM และ Tech Lead เป็นเจ้าของ `specs/` แล้วเปิด Branch protection บน main ให้ต้องมี Code owner review ถ้ายังไม่ได้ตั้ง การล็อก `BASELINED` จะเป็นแค่ข้อตกลงในทีม ระบบไม่ได้บังคับ

### 5.3 Build: Plan issue ใน GitHub Project (แทน `plan.md`)

Playbook ให้ Commit แผนเป็น `plan.md` แต่โปรเจกต์นี้ใช้ **Plan issue ใน GitHub Project** (`LNK-009`) เป็นต้นฉบับของแผนและสถานะงาน **ห้ามสร้าง `plan.md` ใน Repo** (CI ตรวจ)

1. **ไม่มี Plan issue ที่ `status/approved` ห้าม Implement**: ใช้กับงานที่แก้ `apps/` 1 Plan issue ต่อ 1 PR โดย spec เดียวแตกได้หลาย Plan issue ถ้างานแก้ไฟล์ไม่ซ้อนกัน (ทำขนานคนละ Git worktree ได้) งาน Chore ที่ไม่เปลี่ยน AC (ตั้งต้น `apps/`, อัปเดต Dependency, Refactor) ยังต้องมี Plan issue แต่ใส่ Intent และ Spec เป็น `N/A: <เหตุผล>` ได้ ส่วน Library ใหม่ยังต้องผ่าน Tech Lead ตามหมวด 3
2. **วิธีร่าง**: เริ่ม Session แบบอ่านอย่างเดียว (Plan mode) ป้อน `spec.md` ให้ Agent ร่างตามหัวข้อของ `.github/ISSUE_TEMPLATE/03_implementation_plan.yml` แล้วซักแผน (อะไรอาจพัง, ขั้นไหนเสี่ยงที่สุด, ทางเลือกไหนที่ไม่เลือกเพราะอะไร) จนคนที่ไม่เห็นบทสนทนาอ่านแล้ว Implement ได้
3. **สร้างและอนุมัติ**: Agent สร้าง Issue เมื่อผู้ใช้สั่ง (`gh issue create --label kind/plan --label status/draft`) แล้วผูกเป็น Sub-issue ของ Intent หรือ Bug issue ผ่านหน้าเว็บ (Add sub-issue) หรือ `gh api graphql -f query='mutation($p:ID!,$c:ID!){addSubIssue(input:{issueId:$p,subIssueId:$c}){issue{number}}}' -f p=<id ของแม่> -f c=<id ของ Plan>` (หา id ด้วย `gh issue view <N> --json id`) เพราะ `gh issue` ยังไม่มี Flag สำหรับ Sub-issue จากนั้นผู้อนุมัติเปลี่ยน Label เป็น `status/approved` เอง งานทั่วไป Dev อนุมัติ งานเสี่ยง (Schema, Auth, Payment, Migration) Tech Lead อนุมัติ Agent ห้ามเปลี่ยน Label นี้
4. **อ่านแผนจาก Issue ทุกครั้งที่เริ่ม Session**: `gh issue view <N> --comments` ห้ามใช้ความจำของเครื่องมือแทน
5. **ทำนอกแผนต้องแก้ Issue ก่อน Push**: แก้ Body (Files that change, Order of work) และ Comment เหตุผล ติ๊ก Task list ตามความคืบหน้าจริง
6. **Linkage**: Branch `feat/<plan N>-<slug>` หรือ `fix/<plan N>-<slug>` และ PR ต้องมี `Closes #<plan N>`
7. **สถานะอยู่ใน Project**: Field `Status` (Todo → In Progress → In Review → Done) ใช้ Workflow ในตัวของ GitHub Projects ไม่ต้องเพิ่ม GitHub Action

### 5.4 Review & Verification

1. ก่อนเปิด PR ให้รันคำสั่งหมวด 4 และ Subagent `verifier` แล้วแนบผลใน PR
2. AI Reviewer และคน Review ตาม `REVIEW.md` เหมือนกัน
3. **AI ไม่ Approve และไม่ Block เอง**: Finding เป็นข้อมูลให้คนตัดสินใจ การ Approve ทำโดยมนุษย์ผ่าน PR เท่านั้น
4. Finding ที่เจอซ้ำให้แปลงเป็นกฎในไฟล์นี้ (หมวด 3 ข้อ 6) หรือเป็น Check ใน `lefthook.yml` / CI ถ้าต้องบังคับแบบไม่มีข้อยกเว้น

---

## 🗂️ 6. Local vs Shared State

หลักการ: **สิ่งที่ทีมใช้ร่วมกันอยู่ใน Git หรือ GitHub ส่วนของส่วนตัวอยู่ในเครื่องของคนนั้นเท่านั้น** (`.gitignore`, `lefthook` และ CI ตรวจด้วย `.github/scripts/check-workspace.sh`)

| ประเภท | ตำแหน่ง | ใช้ร่วมกัน? |
| :--- | :--- | :--- |
| spec, writeups, ROLES, LINKS | `specs/` | ✅ ผ่าน PR |
| Intent, Bug, Plan และสถานะงาน | GitHub Issues + Project (`LNK-009`) | ✅ |
| Skill, Subagent, Rule ของทีม | `.agents/skills/`, `.claude/agents/`, `.claude/rules/` | ✅ ผ่าน PR |
| Profile และ Path mapping | `.local/` (ยกเว้น `profile.example.md`) | ❌ |
| ค่าส่วนตัวของเครื่องมือ | `.claude/settings.local.json`, `CLAUDE.local.md` | ❌ |

* **ห้ามลิงก์ไป `.local/` จากไฟล์ที่ Commit**: คนอื่นไม่มีไฟล์นี้ (CI ตรวจ)
* **Draft อยู่ใน Branch หรือ PR**: งานที่อยากให้คนอื่นเห็นระหว่างทางให้เปิด Draft PR

---

## 🔗 7. External Resources (`specs/LINKS.md`)

1. ของที่อยู่นอก Repo (SOP, NAS, Google Drive, Figma, Cloud Storage, Vault, GitHub Project, เอกสารกระดาษ) ต้องมีแถวใน `specs/LINKS.md`
2. ในเอกสารของ `specs/` ให้อ้างด้วย `LNK-XXX` แทน URL ตรง
3. ถ้าผู้ใช้พูดถึงที่เก็บที่ยังไม่มีใน `LINKS.md` ให้เสนอเพิ่มแถวด้วย ID ถัดไป
4. ห้ามใส่ Secret ใน `LINKS.md` ถ้าเป็น Credential ให้ระบุแค่ชื่อ Item ใน Vault
5. **ห้ามเดาว่าเข้าถึงที่เก็บภายนอกได้**: ถ้าเปิดไม่ได้ ให้ดู Path Mapping ใน `.local/profile.md` หรือขอเนื้อหาจากผู้ใช้ ห้ามแต่งเนื้อหาของเอกสารที่ไม่ได้อ่าน

---

## 🔁 8. Tool & Model Agnostic Rules

1. **กฎอยู่ที่ `AGENTS.md` ที่เดียว**: Entry file ของเครื่องมืออื่น (`CLAUDE.md`, `GEMINI.md`) ต้องเป็น symlink มาที่นี่ (CI ตรวจ) โฟลเดอร์ของเครื่องมือ (`.claude/`, `.cursor/`, `.codex/`) เก็บได้เฉพาะการตั้งค่า เช่น Permission, Hook, Plugin
2. **Skill อยู่ที่ `.agents/skills/` ที่เดียว**: เครื่องมือที่ต้องการ Path ของตัวเองให้ symlink มาที่นี่ (แบบ `.claude/skills`)
3. **สถานะอยู่ในไฟล์หรือ GitHub ไม่ใช่ Memory ของเครื่องมือ**: Role และค่าส่วนตัวอยู่ใน `.local/` สิ่งที่ตกลงอยู่ใน `specs/` ส่วน Intent, แผน และสถานะงานอยู่ใน GitHub Issues ซึ่งทุกเครื่องมืออ่านได้ผ่าน `gh` Memory ของเครื่องมือใช้ช่วยจำได้ แต่ถ้าขัดกัน ให้เชื่อไฟล์และ Issue
4. **บังคับกฎด้วย Git hook และ CI**: Guard ที่สำคัญต้องอยู่ใน `lefthook.yml` หรือ `.github/` Hook ของเครื่องมือเป็นแค่ตัวเตือนเพิ่ม
5. **Stage วัดที่ Artifact ไม่ได้วัดที่เครื่องมือ**: ถ้าเครื่องมือเรียก Skill หรือ pstack ไม่ได้ ให้อ่าน `SKILL.md` หรือ Template แล้วทำตามเอง Artifact ต้องผ่านเกณฑ์เดียวกัน
6. **Subagent คือ Prompt**: ถ้าเครื่องมือไม่รองรับ Subagent ให้อ่านไฟล์ใน `.claude/agents/` (`spec-reviewer.md`, `verifier.md`) แล้วทำตามเอง
7. **Model**: `.claude/rules/pstack-models.md` ใช้กับ pstack เท่านั้น เครื่องมืออื่นเลือกโมเดลได้อิสระ
8. **ก่อนสลับเครื่องมือกลางงาน**: ทำ WIP commit และ Comment ความคืบหน้าใน Plan issue เพื่อให้เครื่องมือใหม่อ่านต่อได้
