# 🚀 [Project Name] (Client Project Delivery)

> **Intent-Driven, AI-Native Project Workspace**
> Repo นี้คือ **Phase 2 (Production)** ของโปรเจกต์ ทำงานตาม [AI-native SDLC Playbook ของ Anthropic](https://claude.com/resources/articles/the-ai-native-sdlc-playbook) ที่ปรับให้เหมาะกับทีมเล็กซึ่งคนหนึ่งถือหลายหมวก (PM, TL, PO)
> ไฟล์นี้คือ **คู่มือการทำงานของทีม** ส่วน [`AGENTS.md`](AGENTS.md) คือกฎที่ AI Agent ต้องทำตาม ทั้งสองไฟล์ใช้คำเดียวกันและอ้างเลขหมวดของกันและกัน ถ้าเปลี่ยนกระบวนการ ต้องแก้ทั้งสองไฟล์ใน PR เดียวกัน

---

## 📌 ข้อมูลโครงการ (Project Quick Facts)

| รายการ | รายละเอียด |
| :--- | :--- |
| **ลูกค้า / Client** | [ชื่อลูกค้า / หน่วยงาน] |
| **Account Lead (AL)** | [ชื่อ AL] |
| **Project Manager (PM)** | [ชื่อ PM] |
| **Tech Lead (TL)** | [ชื่อ Tech Lead] |
| **TOR ที่เซ็นแล้ว** | `LNK-001` · เลขที่ [...] เวอร์ชัน [...] |
| **งานและ Sprint** | GitHub Project `LNK-009` (Sprint ละ [1–2] สัปดาห์) |
| **รอบ UAT** | [เช่น ทุกสิ้น Sprint ที่ 2 / ตาม Milestone ที่ส่งมอบ] |
| **SOP ของ Phase 1 และ 3** | `LNK-010` |
| **Jenkins (Deploy)** | `LNK-011` |
| **เอกสารนอก Repo (TOR, CR, Figma, NAS, Vault)** | ดูสารบัญที่ [`docs/LINKS.md`](docs/LINKS.md) |
| **Role ในทีม** | ดู [`docs/ROLES.md`](docs/ROLES.md) |
| **Template** | project-starter `v[X.Y.Z]` · สร้างเมื่อ [YYYY-MM-DD] |

---

## 📑 สารบัญ

| หมวด | เรื่อง | กฎของ Agent ใน `AGENTS.md` |
| :--- | :--- | :--- |
| 1 | 3 Phase ของโปรเจกต์ | หมวด 5 |
| 2 | intent, spec และ issue | หมวด 5.1 |
| 3 | งานไหนต้องมี intent | หมวด 5.2 |
| 4 | spec และ plan | หมวด 5.1 และ 5.4 |
| 5 | Risk และ Size | หมวด 5.4 |
| 6 | การตั้งชื่อ | หมวด 5.3 |
| 7 | GitHub Project และการปิด Sprint | – (งานของ PM) |
| 8 | ขั้นตอนการทำงาน | หมวด 5 |
| 9 | Review และ Deploy | หมวด 5.6 และ [`REVIEW.md`](REVIEW.md) |
| 10 | Bug: การคัดแยก | หมวด 5.7 |
| 11 | Change request | หมวด 5.7 |
| 12 | การอนุมัติ | หมวด 5.5 |
| 13 | เริ่มต้นใช้งาน | หมวด 0 |
| 14 | โครงสร้างไดเรกทอรี | หมวด 2 |

---

## 1. 🎬 3 Phase ของโปรเจกต์

| Phase | อยู่ที่ไหน | มีอะไรบ้าง |
| :--- | :--- | :--- |
| 1. Pre-production | นอก Repo (SOP `LNK-010`) | Lead, ซักความต้องการ, Estimate, Proposal และปิดสัญญาจนได้ TOR ที่เซ็นแล้ว |
| 2. Production | **Repo นี้** | intent → spec → Issue → Plan → Code → Review → Deploy และ Post-mortem |
| 3. Post-production | นอก Repo (SOP `LNK-010`) | UAT, ตรวจรับ, Go-Live, สัญญา MA และการตกลง CR กับลูกค้า |

* **เข้า Phase 2**: มี TOR ที่เซ็นแล้ว (`LNK-001`) และไม่มีเรื่องที่ยังไม่ได้ตัดสินค้างอยู่ จากนั้นแตกรายการใน TOR เป็น intent
* **กลับจาก Phase 3**: Bug จาก UAT หรือ Production environment, CR และ Incident กลับเข้ามาเป็น Issue หรือ intent ตามหมวด 3 เท่านั้น ราคา สัญญา และเอกสารที่เซ็นอยู่นอก Repo Repo เก็บแค่เลขเอกสารและเวอร์ชัน
* **คำว่า Production**: "Phase 2" หมายถึงช่วงพัฒนาใน Repo นี้ ส่วนระบบจริงของลูกค้าให้เขียนว่า "Production environment" เสมอ

---

## 2. 🧩 intent, spec และ issue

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

* **Issue ไม่เก็บ Requirement**: ใส่ลิงก์ไปหัวข้อใน spec (เช่น `AC-2`) ถ้า Requirement ต้องเปลี่ยน ให้แก้ที่ spec
* **ข้อตกลงต้องอยู่ในไฟล์**: ข้อตกลงใน Comment ของ Issue หรือ PR ยังไม่นับจนกว่าจะ Commit ลงหัวข้อ Decisions ของ intent หรือ spec
* **ไม่มีคำถามค้าง**: intent และ spec ที่ Merge แล้วต้องไม่มีคำถามค้างหรือคำว่า TBD (CI ตรวจ) เรื่องที่ยังไม่ได้ตัดสินให้ย้ายไป Out of scope ข้อนี้ต่างจาก Template ของ Playbook ที่มีหัวข้อ Open questions เพราะคำถามค้างทำให้ทีมถามเรื่องเดิมวนซ้ำ

---

## 3. 🚦 งานไหนต้องมี intent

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

---

## 4. 📝 spec และ plan

spec มีเฉพาะเมื่อมี intent ส่วนการวางแผนต้องทำทุก Task แต่ไฟล์ `plan.md` บังคับเฉพาะ Task ที่เสี่ยงสูง หรือ Task ขนาดใหญ่ที่ Dev ที่ยังใหม่เป็นคนทำ

| | ต้องมีเมื่อ | ไม่ต้องมีเมื่อ | ผู้อนุมัติ | เก็บที่ |
| :--- | :--- | :--- | :--- | :--- |
| `spec.md` | มี intent (1 ต่อ 1) | Bug เล็ก, Chore | AL ดู Part A (Requirement), Lead ดู Part B (Design) | `intent/NNN-slug/spec.md` |
| วางแผนใน Plan mode | ทุก Task ที่แก้โค้ด | – | Dev | ไม่ต้องเก็บไฟล์ |
| `plan.md` | Issue Risk High หรือ Dev ที่ยังใหม่ทำ Issue Size M ขึ้นไป | กรณีอื่น ให้สรุปแผนใน PR description | Lead อนุมัติก่อนเขียนโค้ด | `intent/NNN-slug/plans/<เลข issue>-<slug>.md` |

**spec.md มีอะไรบ้าง** (Template ที่ `intent/_template/spec.md`):

| ส่วน | หัวข้อ | ผู้อนุมัติ |
| :--- | :--- | :--- |
| Part A: Requirement | Summary & User story, RBAC, User flow & UX, Acceptance Criteria (Given/When/Then มีเลขถาวร `AC-1`), Out-of-Scope, Decisions | AL |
| Part B: Design | Architecture, Data model & Migration, API contracts, Security & Performance, Test strategy, Areas of Concern | Lead |
| ท้ายไฟล์ | Change Log (ทุกการแก้หลัง Merge มาจาก CR หรือ Rework) และ Acceptance Checklist | – |

* **spec เขียนหลัง intent ถูก Merge**: Part B ต้องมีเมื่องานแตะหมวดของ Risk High หรือเพิ่ม Library นอกนั้นใส่ `N/A: <เหตุผล>`
* **plan.md กับ PR description ใช้ 4 หัวข้อเดียวกัน**: ไฟล์ที่จะเปลี่ยน, ลำดับงาน, ความเสี่ยง และ Test ที่ใช้พิสูจน์
* **ด่านรีวิวแผน**: เปิด Draft PR ที่มีแค่ `plan.md` เป็น Commit แรก ให้ Lead อนุมัติใน PR แล้วจึง Push โค้ดตามเข้า PR เดียวกัน
* **Test เขียนจาก Acceptance Criteria ใน spec**: เขียนก่อนหรือพร้อมกับโค้ด ห้ามเขียนหลังโค้ดเสร็จ
* **Implement ไม่ตรงแผน**: แก้ `plan.md` ใน Commit เดียวกัน หรือแก้ PR description

---

## 5. ⚖️ Risk และ Size

ทุก intent และทุก Issue ต้องมี Risk และ Size ตั้งแต่ตอนสร้าง และแต่ละระดับต้องทำให้วิธีทำงานต่างกัน ถ้า Field ไม่ได้บังคับให้ทำอะไรต่างกัน ก็จะไม่มีใครเปิดดู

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
* **ที่เก็บ**: Risk และ Size เป็น Field ใน GitHub Project ที่เดียว ส่วน `intent.md` เขียนแค่เหตุผลของ Risk ไว้ใต้หัวข้อ Constraints
* **ใช้ปรับการประเมิน**: เก็บ Size ที่ประเมินตอนเขียน intent ไว้ แล้วเทียบกับจำนวน Issue จริงตอนปิดงาน ผลต่างใช้ปรับการประเมินราคาและเวลาของโปรเจกต์ถัดไป
* **ค่าในตารางเป็นค่าเริ่มต้น**: ทบทวนใหม่หลังใช้งาน 2–3 Sprint

---

## 6. 🏷️ การตั้งชื่อ

เลข intent `NNN` ผูกทุกอย่างเข้าด้วยกัน ค้นด้วย `012` ต้องเจอทั้งโฟลเดอร์ Issue Branch และ PR

| สิ่งที่ตั้งชื่อ | รูปแบบ | ตัวอย่าง |
| :--- | :--- | :--- |
| intent | `intent/NNN-slug/` เลข 3 หลักรันต่อ Repo ห้ามใช้ซ้ำแม้ intent ที่ถูกปฏิเสธ slug เป็นภาษาอังกฤษตัวเล็ก 2–5 คำ ห้ามเปลี่ยนชื่อโฟลเดอร์หลัง Merge | `intent/012-split-payment/` |
| Issue | `[NNN]` นำหน้าชื่อ และผูกเป็น Sub-issue ของ Parent issue | `#42 [012] API: split endpoint` |
| Branch | `NNN-<issue>-slug` ถ้าเป็น Bug ใช้ `NNN-<issue>-bug-slug` ส่วน PR ของ intent และ spec ใช้เลข Parent issue | `012-42-split-endpoint`, `012-55-bug-rounding`, `012-40-spec` |
| PR | ชื่อขึ้นต้นด้วย `[NNN]` PR ของ intent และ spec ใช้ `Refs #<parent>` PR ของโค้ดใช้ `Closes #<task>` | `[012] API: split endpoint` |
| งานที่ไม่มี intent | Issue `[BUG]` หรือ `[CHORE]` และ Branch `bug-<issue>-slug` หรือ `chore-<issue>-slug` ถ้าเป็น Bug ของ Feature ที่มี intent ให้ใช้เลข intent นั้น ตั้ง Type เป็น Bug และตั้ง Branch ตามแถว Branch | `[CHORE] อัปเดต FastAPI`, `bug-61-login-timeout` |

```text
intent/012-split-payment/
├── intent.md                     ทำไม + ผลลัพธ์
├── spec.md                       ต้องเป็นแบบไหน + Acceptance Criteria
└── plans/42-split-endpoint.md    เฉพาะ Task ที่ต้องมี plan.md

#40 [012] Split payment                 ← Parent issue (ไม่ใส่ Iteration)
 ├── #41 [012] DB: payment_splits         Sprint 3
 ├── #42 [012] API: split endpoint        Sprint 3
 ├── #43 [012] UI: split dialog           Sprint 4
 └── #47 [012] Bug: ปัดเศษผิด              Sprint 4
```

* **Parent issue** `[NNN] <ชื่องาน>` เปิดพร้อม PR ของ intent เลขจึงถูกจองไว้แม้ intent ถูกปฏิเสธ (ปิด Parent เป็น Not planned)
* **Sub-issue**: ผูกผ่านหน้าเว็บของ Parent issue (Add sub-issue) Agent ทำผ่าน `gh api` ได้ (`AGENTS.md` หมวด 5.3)
* **ปิดงาน**: เมื่อ Sub-issue ปิดครบทุกใบ จึงปิด Parent issue
* **CI ตรวจ**: ชื่อโฟลเดอร์ใน `intent/` ต้องเป็น `NNN-slug` เลขห้ามซ้ำ ไฟล์แผนอยู่ได้ที่ `intent/NNN-slug/plans/` เท่านั้น และ intent กับ spec ห้ามมีคำว่า TBD

---

## 7. 📋 GitHub Project และการปิด Sprint

1 โปรเจกต์มี 1 Repo และ 1 GitHub Project เลข intent จึงไม่ต้องมี Prefix ให้คัดลอกจาก **Project ต้นแบบของบริษัท** ที่ตั้ง Fields และ Views ไว้ครบแล้วทุกครั้งที่เริ่มโปรเจกต์ใหม่ (หมวด 13.2)

**Fields**:

| Field | ค่า | หมายเหตุ |
| :--- | :--- | :--- |
| Status | Todo / In progress / In review / Done | Workflow ของ Project เปลี่ยนเป็น Done เมื่อปิด Issue หรือ Merge PR |
| Iteration | Sprint ละ 1–2 สัปดาห์ | สร้างผ่านหน้าเว็บเท่านั้น (`gh project field-create` ยังสร้าง Iteration ไม่ได้) |
| Type | Feature / Task / Bug / Chore | |
| Target date | วันที่ | ใส่ที่ Parent issue |
| Risk | Low / Medium / High | เกณฑ์ในหมวด 5 |
| Size | intent: S / M / L / XL, Issue: S / M / L | เกณฑ์ในหมวด 5 |

**Views**:

| View | Layout | Filter | ใช้ทำอะไร |
| :--- | :--- | :--- | :--- |
| Sprint board | Board ตาม Status | `iteration:@current` | Dev ดูงานของ Sprint ทุกวัน |
| Intent progress | Table | เฉพาะ Parent issue แสดง Sub-issue progress | PM ดูว่าแต่ละ Feature คืบหน้ากี่ % |
| Timeline | Roadmap ตาม Target date | เฉพาะ Parent issue | ดูกำหนดการและรายงานลูกค้า |
| Backlog | Table | Issue ที่ยังไม่มี Iteration | วางแผน Sprint ถัดไป |

* **ห้ามใส่ Iteration ให้ Parent issue**: Parent issue กินเวลาหลาย Sprint จึงไม่มีวันเป็น Done ภายใน Sprint เดียว ทำให้ Sprint ดูเหมือนปิดไม่ได้
* **ปิด Sprint** (GitHub Projects ไม่มีปุ่มปิด Sprint เพราะ Iteration หมดตามวันที่):
  1. วันสุดท้ายของ Sprint PM ใช้ Filter `iteration:@current -status:Done`
  2. ถ้าไม่เหลืองาน ถือว่าปิด Sprint ครบ
  3. ถ้าเหลืองาน ย้ายไป Iteration ถัดไป และบันทึกจำนวนงานที่ยกไปใน Status report ของ Sprint

---

## 8. 🔁 ขั้นตอนการทำงาน

งานใหญ่เริ่มที่ intent, CR ที่ยังเป็นปัญหาเดิมเข้าที่ spec ส่วนงานเล็กเปิด Issue ได้โดยตรง

```mermaid
flowchart LR
    subgraph big["งานใหญ่: Feature, CR ปัญหาใหม่, Bug ใหญ่"]
        I["intent.md<br/>PR → Merge"] --> S["spec.md<br/>PR → Merge"] --> T["Sub-issue<br/>ใต้ Parent"] --> P["PR ต่อ Task<br/>Closes #task"]
    end
    subgraph cr["CR ปัญหาเดิม"]
        S2["แก้ intent/spec เดิม<br/>PR → Merge"] --> T2["Sub-issue ใหม่<br/>ใต้ Parent เดิม"] --> P2["PR ต่อ Task"]
    end
    subgraph small["งานเล็ก: Bug เล็ก, Chore"]
        T3["Issue เดี่ยว<br/>Type Bug / Chore"] --> P3["PR<br/>Bug: Test Fail ก่อน"]
    end
```

1. **เริ่มโปรเจกต์**: AL ปิดสัญญาและได้ TOR ที่เซ็นแล้ว เอกสารเก็บไว้นอก Repo
2. **เขียน intent**: PM/TL เขียน intent ราย Feature จาก TOR อ้างเลขและเวอร์ชันของ TOR กำหนด Risk และ Size เปิด PR และ Parent issue `[NNN] ชื่องาน`
3. **เขียน spec**: เมื่อ intent ถูก Merge ให้เขียน spec และเปิด PR ที่อ้าง `Refs #parent` AL อนุมัติ Part A (Requirement), Lead อนุมัติ Part B (Design)
4. **แตกงาน**: TL แตก spec เป็น Sub-issue ที่มี Risk และ Size ใส่ Iteration แล้ว Assign
5. **วางแผน**: Dev วางแผนใน Plan mode ถ้า Task ต้องมี `plan.md` ให้เปิด Draft PR และรอ Lead อนุมัติก่อน
6. **ทำงาน**: เขียน Test จาก Acceptance Criteria แล้ว Implement จน Test ผ่าน แนบผล Test และ Screenshot แล้วเปิด PR ที่มี `Closes #task`
7. **Review และ Merge**: ตามหมวด 9
8. **ปิดงาน**: เมื่อ Sub-issue ปิดครบทุกใบ จึงปิด Parent issue

| ขั้น | Artifact | เครื่องมือ |
| :--- | :--- | :--- |
| intent | `intent/NNN-slug/intent.md` + Parent issue | Skill `intent-writer` |
| spec | `intent/NNN-slug/spec.md` | Skill `spec-writer`, `/pstack:architect` → subagent `spec-reviewer` |
| Plan | PR description หรือ `intent/NNN-slug/plans/<เลข issue>-<slug>.md` | Plan mode → `/pstack:poteto-mode`, `/pstack:tdd` |
| Test | Test + Output ของคำสั่งตรวจสอบ (`AGENTS.md` หมวด 4) | subagent `verifier` |
| Review | PR ที่ `Closes #task` | AI review ตาม [`REVIEW.md`](REVIEW.md), `/pstack:interrogate` |
| Maintain | `docs/writeups/POSTMORTEM-*.md` | เปิด Bug หรือ intent ใหม่ |

---

## 9. 🔍 Review และ Deploy

PR ทุกอันต้องผ่าน CI และ AI review ก่อนถึงคน ส่วน Lead ตัดสินแค่ 3 เรื่อง คือ ครอบคลุม spec ไหม ตรงกับแผนไหม และความเสี่ยงยอมรับได้ไหม

1. **ก่อนเปิด PR**: รันคำสั่งตรวจสอบ (`AGENTS.md` หมวด 4) และ Subagent `verifier` แล้วแนบผล Test และ Screenshot ใน PR
2. **CI**: รัน Test และ Build แล้วแนบผลไว้กับ Check run และ `change-guard.yml` ตรวจ 3 เรื่อง: Library ใหม่ต้องมีชื่อใน `spec.md` หรือ Tech Stack บน main, Test เดิมที่ถูกลบ ย้าย Skip หรือแก้ต้องมีบรรทัด `CR:` ใน PR description และ Branch ของ Bug ต้อง Commit Test ก่อนแก้โค้ด
3. **AI review**: Claude Review ทุก PR ตาม [`REVIEW.md`](REVIEW.md) ทั้ง Convention, Code smell และ Security และตอบ Comment ที่ขึ้นต้นด้วย `@claude` AI review ไม่นับเป็นการอนุมัติ
4. **คน Review ตามตาราง Risk** (หมวด 5): ตรวจว่า Test ครอบคลุม Acceptance Criteria ใน spec และ Diff ตรงกับแผน ใช้ผล Test และ Screenshot ที่แนบมาแทนการกดทดสอบเอง ยกเว้น Risk High ที่ Lead ทดสอบเองด้วย
5. **Jenkins ตรวจหลัง Merge** (`LNK-011`): ตรวจว่า Commit บน main มาจาก PR ที่มีผู้อนุมัติซึ่งไม่ใช่ผู้เขียน และ CI ผ่าน ถ้าไม่ผ่านให้หยุด Pipeline และแจ้ง TL ถ้าผ่านให้ Deploy ขึ้น Staging
6. **ขึ้น Production environment**: TL กดอนุมัติในขั้นตอนของ Jenkins ที่จำกัดสิทธิ์ไว้เฉพาะ TL โดย Jenkins บันทึกชื่อผู้อนุมัติไว้ทุกครั้ง และต้องมีขั้นตอน Rollback ที่ซ้อมแล้ว
7. **UAT**: กำหนดรอบ UAT ของลูกค้าเป็นรายโปรเจกต์ตอนเริ่มโปรเจกต์ ตามจังหวะที่ปล่อยงานได้ และบันทึกไว้ในแถว **รอบ UAT** ของ Quick Facts

---

## 10. 🐛 Bug: การคัดแยก

Bug ทุกตัวต้องผ่านการคัดแยกโดย TL ก่อนเข้า GitHub Project ฟอร์ม Bug ติด Label `needs-triage` ให้อัตโนมัติ Issue ที่ยังมี Label นี้จะไม่ถูกเพิ่มเข้า Project และ TL เอา Label ออกเมื่อคัดแยกเสร็จ คำถามแรกคือเป็น Bug จริง หรือเป็น CR ที่ลูกค้าเรียกว่า Bug

1. **เทียบกับ spec**: ระบบทำงานไม่ตรง spec คือ Bug ทีมแก้เอง ถ้าลูกค้าต้องการให้ต่างจาก spec คือ CR ส่งต่อให้ AL ตามหมวด 11
2. **ตัดสินใจ**: แก้ทันที นัดไว้ Sprint ถัดไป หรือปิดพร้อมเหตุผล
3. **แยกตามขนาด**: Bug เล็กเปิด Issue `[NNN]` Type Bug พร้อม Risk และ Size ใต้ Parent ของ Feature นั้น ถ้า Parent ปิดไปแล้วให้เป็น Issue เดี่ยวที่ใช้เลข `[NNN]` เดิม ส่วน Bug ใหญ่หรือกระทบ Design ให้เปิด intent ใหม่
4. **แก้**: ใช้ Branch `NNN-<issue>-bug-slug` หรือ `bug-<issue>-slug` (หมวด 6) Commit Test ที่จำลอง Bug และ Fail ก่อน แล้วแก้โค้ดจน Test ผ่านโดยไม่แตะ Test ตัวนั้น CI ตรวจว่า Commit ที่มีแค่ Test มาก่อน Commit ที่แก้โค้ด และไม่มี Commit หลังจากนั้นแตะ Test ตัวนั้น
5. **Bug ที่เจอบน Production environment**: เก็บ Test ตัวนั้นไว้เป็น Regression test ถาวร

---

## 11. 🔄 Change request

TL ต้องประเมินผลกระทบก่อนที่ AL จะตกลงกับลูกค้า เพราะ AL เสนอราคาและเวลาของ CR ไม่ได้ถ้ายังไม่รู้ผลกระทบ

1. **ลูกค้าขอเปลี่ยน**: AL บันทึกคำขอ
2. **TL ประเมินผลกระทบ**: กระทบ intent และ Issue ไหนที่กำลังทำอยู่ Risk และ Size เท่าไร ให้ Agent อ่าน spec กับโค้ดช่วยได้
3. **AL ตกลงกับลูกค้า** (Phase 3): ใช้ผลประเมินทำเอกสาร CR จนเซ็น เอกสารเก็บไว้นอก Repo
4. **ผูกหลักฐาน**: ใส่เลขเอกสาร CR และเวอร์ชันในหัวข้อ Change requests ของ `intent.md` PR ที่แก้ตาม CR ขอ Review ได้หลังเอกสารเซ็นแล้ว ระหว่างรอให้เก็บเป็น Draft PR ถ้าใส่ลิงก์ ลิงก์ต้องตั้งสิทธิ์แล้ว เพราะทุกคนที่เข้า Repo ได้รวมถึง Freelancer จะเห็น
5. **แก้ intent และ spec**: ปัญหาเดิมแก้ฉบับเดิมและเพิ่มแถวใน Change Log ของ spec ปัญหาใหม่เปิด intent ใหม่ ทั้งสองแบบผ่านการอนุมัติเหมือนงานใหม่
6. **ปรับงานที่กำลังทำ**: แก้หรือปิด Issue ที่ได้รับผลกระทบ แก้ `plan.md` ที่มีอยู่ แล้วเข้าลูปเดิม

---

## 12. ✅ การอนุมัติ

ห้ามคนเขียนเป็นคน Merge เอง ทีมที่คนหนึ่งถือหมวก PM, TL และ PO ถ้า Merge PR ของตัวเอง การอนุมัติด้วยการ Merge ก็ไม่มีความหมาย

| Artifact | ผู้เขียน | ผู้อนุมัติ (ต้องไม่ใช่ผู้เขียน) |
| :--- | :--- | :--- |
| `intent.md` | ผู้ริเริ่ม (AL หรือ Lead) | คนที่ถือหมวก PO อีกคน (Lead อีกคน หรือ AL) |
| `spec.md` | ผู้ที่รัน Session Design | AL ดู Part A (Requirement), Lead ดู Part B (Design) |
| `plan.md` | Dev | Lead |
| PR ของโค้ด | Dev | ตาม Risk: Lead หรือ Dev อีกคน |
| Deploy ขึ้น Production environment | – | TL ผ่าน Jenkins ถ้า TL เขียนโค้ดชุดนั้นเอง ให้ Lead อีกคนอนุมัติ |

* **ไม่ใช้ Branch protection ของ GitHub**: ใช้ Jenkins เป็นด่านแทน (หมวด 9) การ Merge จึงยังอาศัยข้อตกลงในทีม แต่การ Deploy จะถูกหยุดถ้า Commit ไม่ได้มาจาก PR ที่ผ่านการอนุมัติ
* **เข้า main ผ่าน PR เท่านั้น**: ห้าม Push ตรงเข้า main หรือ master ทั้งคนและ Agent lefthook `pre-push` บล็อกในเครื่อง (หมวด 13.4) และ Hook ของ Claude Code ปฏิเสธคำสั่ง (หมวด 13.5) ยกเว้น Push ครั้งแรกของ repo ที่เพิ่งสร้างด้วย CLI ซึ่งคนต้องรันเอง (หมวด 13.1)
* **AI Agent ไม่อนุมัติแทนคน**: Agent หยุดถามคนทุกครั้งก่อน Approve หรือ Merge PR ทุกชนิด, Deploy ขึ้น Production environment, ปรับ Risk ลง, เพิ่ม Library ใหม่ และลบหรือแก้ Test เดิม (`AGENTS.md` หมวด 5.5) โดยถามเป็นคำถามพร้อมตัวเลือก แล้วทำตามที่ผู้ใช้เลือกเท่านั้น ถ้าถูก Hook ปฏิเสธก็ต้องถามแบบเดียวกัน ไม่หยุดเงียบ

---

## 13. 🚀 เริ่มต้นใช้งาน

### 13.1 เริ่มโปรเจกต์ใหม่จาก Template (ทำครั้งเดียวหลังจบ Phase 1 โดย PM หรือ TL)
1. สร้างโปรเจกต์ด้วย CLI (ต้องมี [Bun](https://bun.sh) 1.2.23 ขึ้นไป และ `git` ไม่ต้องมี Node) ซึ่งถามชื่อโปรเจกต์และชื่อโฟลเดอร์ กรอกแถว **Template** แล้วสร้าง Commit แรกให้:

   ```bash
   bunx @importstar/project-starter
   # หรือไม่ให้ถาม
   bunx @importstar/project-starter my-app --name "ชื่อโปรเจกต์" --yes
   ```

   จากนั้นสร้าง repo บน GitHub และ Push ครั้งแรกด้วยคำสั่งที่ CLI แสดง **ก่อน** รัน `lefthook install` และให้คนรันเองใน Terminal เพราะ lefthook และ Hook ของ Claude Code ห้าม Push เข้า main นี่เป็นกรณีเดียวที่ Push เข้า main ได้โดยไม่ผ่าน PR
   > ทางสำรองถ้าใช้ CLI ไม่ได้: กด **Use this template** ที่ `importstar/project-starter` แล้ว Agent จะช่วยตั้งชื่อ กรอกแถว **Template** และลบ `cli/` กับ `.github/workflows/cli.yml` ที่ติดมา (PR นี้ต้องมีบรรทัด `CR:` เพราะ CI นับเป็นการลบ Test เดิม)
2. เปิดด้วย AI tool ตัวไหนก็ได้ Agent จะตรวจเจอว่าโปรเจกต์ยัง Init ไม่ครบ แล้วพาทำขั้นที่เหลือและ Checklist ในหมวด 13.2 (`AGENTS.md` หมวด 0.2)
3. ห้ามแก้ `.template-version` ไฟล์นี้บอกว่าโปรเจกต์สร้างจาก Template เวอร์ชันไหน
4. กรอก Quick Facts ให้ครบ (รวมรอบ UAT) และกรอก `LNK-001` (TOR), `LNK-009` (GitHub Project), `LNK-010` (SOP) และ `LNK-011` (Jenkins) ใน `docs/LINKS.md`

### 13.2 ตั้งค่า GitHub และ Jenkins
Agent ต้องแสดงคำสั่งที่แก้ระบบภายนอกและรอยืนยันก่อนรัน ขั้นที่ทำผ่านหน้าเว็บให้คนทำเอง

- [ ] ให้สิทธิ์ `gh` จัดการ Project: `gh auth refresh -s project`
- [ ] สร้าง Label สำหรับ Bug ที่รอคัดแยก: `gh label create needs-triage --force`
- [ ] คัดลอก Project ต้นแบบ: `gh project copy <เลขต้นแบบ> --source-owner <org> --target-owner <org> --title "<ชื่อโปรเจกต์>"` แล้วเชื่อมกับ Repo ด้วย `gh project link <n> --owner <org> --repo <org>/<repo>` และกรอก URL ลง `LNK-009`
  > ถ้าบริษัทยังไม่มี Project ต้นแบบ ให้สร้างครั้งเดียวผ่านหน้าเว็บตาม Fields และ Views ในหมวด 7 เพราะ Iteration และ Views สร้างด้วย `gh` ไม่ได้
- [ ] (หน้าเว็บ) Settings → Workflows ของ Project: เปิด **Auto-add to project** ด้วย Filter `is:issue -label:needs-triage` ซึ่งไม่ถูกคัดลอกมากับ Project ต้องตั้งใหม่ทุกครั้ง และตั้ง **Item closed** กับ **Pull request merged** ให้เปลี่ยน Status เป็น Done
- [ ] AI review: TL รัน `/install-github-app` ใน Claude Code เพื่อให้ Claude Review ทุก PR ตาม `REVIEW.md` และตอบ Comment ที่ขึ้นต้นด้วย `@claude`
- [ ] Jenkins (TL หรือ DevOps): ตั้งด่านตรวจหลัง Merge และขั้นอนุมัติขึ้น Production environment ตามหมวด 9 ข้อ 5–6 ถ้าสั่ง Deploy ด้วยคำสั่ง Shell ได้ ให้เพิ่ม Pattern ของคำสั่งนั้นใน `DEPLOY_PATTERNS` ของ `.claude/hooks/always-pause.sh` (หมวด 13.5)

### 13.3 ตั้งต้น `apps/` (ทำครั้งเดียว โดย TL / Developers)
เปิด Issue `[CHORE] ตั้งต้น apps/` ด้วยฟอร์ม Chore แล้วติดตั้ง Application Stack ตามที่ตกลงไว้:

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

หลังติดตั้งแล้ว ให้ปรับ Gate กัน Library และ Test (หมวด 13.5) ใน PR เดียวกัน:
* เขียนชื่อ Package หลักใน Tech Stack (หมวด 1 ของ `AGENTS.md`) เป็น `code` ตรงตามที่ติดตั้ง เช่น `fastapi` หรือ `@sveltejs/kit` Library ที่อยู่ใน Manifest ตอนตั้งต้นถือว่าอนุมัติแล้ว ส่วน Library ที่เพิ่มทีหลังต้องมีชื่อใน `spec.md` หรือหมวด 1
* ปรับ `TEST_PATH_PATTERNS` และ `SKIP_MARKERS` ใน `.github/scripts/check-changes.py` ให้ตรงกับที่เก็บ Test และ Test framework จริง
* เมื่อมีคำสั่ง Test แล้ว ให้เพิ่ม Job ใน CI ที่รัน Test ที่ Commit ของ Test ใน Branch ของ Bug แล้วต้อง Fail เพราะตอนนี้ `change-guard.yml` ตรวจแค่ลำดับ Commit

### 13.4 ครั้งแรกบนเครื่องใหม่ (ทุกคน ใช้ AI tool ตัวไหนก็ได้)
1. เปิดโปรเจกต์ด้วย AI tool ที่ใช้อยู่ (Claude Code, Codex, Cursor ฯลฯ) ทุกตัวอ่านกฎจาก `AGENTS.md`
2. Agent จะเสนอรายการ Role จาก [`docs/ROLES.md`](docs/ROLES.md) ให้เลือก (เลือกได้หลาย Role) แล้วบันทึกลง `.local/profile.md` ซึ่งไม่ถูก commit
   > ถ้าจะสร้างเองก็ได้: `cp .local/profile.example.md .local/profile.md` แล้วกรอกค่า
3. ติดตั้ง Git hooks: `lefthook install` ถ้าเพิ่งสร้างโปรเจกต์ด้วย CLI ให้ Push ครั้งแรกก่อน (หมวด 13.1) (ตรวจ Secret และโครงสร้างตอน Commit และห้าม Push ตรงเข้า main ตอน Push)
4. Login GitHub CLI ให้ Agent อ่าน Issue ได้: `gh auth login` แล้ว `gh auth refresh -s project`

### 13.5 สำหรับผู้ใช้ Claude Code
1. เปิดโปรเจกต์ด้วย `claude` แล้วกด Trust folder → Claude Code จะถามให้ติดตั้ง Plugin **pstack** (จาก `cursor/plugins`) ให้กดยอมรับ
2. Model ของ pstack ตั้งไว้แล้วใน `.claude/rules/pstack-models.md` (ใช้ร่วมกันทั้งทีม) ไม่ต้องรัน `/pstack:setup-pstack` และอย่าสร้าง `~/.claude/rules/pstack-models.md` ซ้อน
3. `CLAUDE.md` เป็น symlink ไปที่ `AGENTS.md` ให้แก้กฎที่ `AGENTS.md` เท่านั้น
4. Skill ของ pstack ไม่ถูกเรียกอัตโนมัติ ต้องพิมพ์ `/pstack:<skill>` เอง ส่วน Skill ของทีมเรียกด้วย `/intent-writer` และ `/spec-writer` หรือขอให้ Agent "เขียน intent" / "เขียน spec ของ 012"
5. **Hook Always-pause** (`.claude/hooks/always-pause.sh`) ทำงานแม้เปิดโหมด Bypass permissions:
   * **Approve หรือ Merge PR และ Deploy ตาม `DEPLOY_PATTERNS`**: ขึ้นหน้าต่างให้คนยืนยันทุกครั้ง
   * **Push เข้า main หรือ master**: ปฏิเสธเสมอ แม้คนจะยืนยัน
   * ถ้าถูกปฏิเสธ Claude จะถามต่อเป็นคำถามพร้อมตัวเลือก เช่น Push เข้า Branch ของงานแล้วเปิด PR หรือยังไม่ทำ แล้วทำตามที่เลือกเท่านั้น ถ้าคนกดไม่ยืนยันในหน้าต่าง Claude จะหยุดรอคำสั่ง ส่วน `claude -p` ที่ไม่มีคนตอบจะรายงานพร้อมตัวเลือกแล้วจบงาน
   * Hook ทำงานเมื่อเปิด `claude` ที่ root ของ Repo เท่านั้น เพราะ Claude Code อ่าน `.claude/settings.json` จากโฟลเดอร์ที่เปิด
   * ตรวจจากข้อความของคำสั่ง จึงไม่ครอบคลุมเครื่องมืออื่นและ MCP tool และคำสั่งที่มีข้อความพวกนี้อยู่ข้างใน (เช่น `echo`) ก็ถูกตรวจด้วย ด่านที่ตรวจจาก Branch ปลายทางจริงคือ lefthook `pre-push` (หมวด 13.4) และ Jenkins (หมวด 9)
6. **Gate กัน Library และ Test** (`.github/scripts/check-changes.py` ต้องมี `python3`) ขึ้นหน้าต่างให้คนยืนยันเมื่อ:
   * **เพิ่ม Library ที่ยังไม่มีชื่อเป็น `code` ใน `spec.md` หรือหมวด 1 ของ `AGENTS.md` บน main**: ทั้งคำสั่ง เช่น `npm install <pkg>`, `uv add`, `pip install <pkg>` และการแก้ `package.json`, `pyproject.toml` หรือ `requirements*.txt` ยกเว้น Manifest ที่ยังไม่มีบน main (ตอนตั้งต้น `apps/`) ส่วน `npm ci`, `npm install` เปล่า, `uv sync` และ `pip install -r` ไม่ถาม
   * **ลบ ย้าย เขียนทับ หรือแก้บรรทัดของ Test ที่อยู่บน main แล้ว หรือเพิ่ม skip / only**: ทั้งผ่าน Edit และคำสั่งเช่น `rm`, `git rm`, `mv`, `sed -i` ส่วนการเขียน Test ใหม่ เพิ่ม Test ต่อในไฟล์เดิม ย้ายบรรทัด หรือแก้แค่ช่องว่างไม่ถาม (CI ใช้เกณฑ์เดียวกัน)
   * **อยู่ใน Branch ของ Bug แล้วแตะ Test ที่จำลอง Bug**: คือ Test ใน Commit ที่มาก่อน Commit แรกที่แก้โค้ด (CI ใช้เกณฑ์เดียวกัน)
   * Gate อ่าน spec จาก `origin/main` ในเครื่อง ถ้าเพิ่ง Merge spec ที่ระบุ Library ให้ `git fetch` ก่อน
   * ถ้าไม่มี `python3` หรือหา main ไม่เจอ Gate จะปล่อยผ่าน ด่านจริงคือ CI (`change-guard.yml`) ซึ่ง Fail ในกรณีเดียวกัน ยกเว้นการแก้ Test ที่ผ่านได้เมื่อกรอก `CR:` ใน PR description

---

## 14. 📂 โครงสร้างไดเรกทอรี

```text
.
├── intent/                     # 📂 ต้นฉบับของงานแต่ละชิ้น (แก้ผ่าน PR)
│   ├── _template/              # Template ของ intent.md, spec.md และ plans/
│   └── 012-split-payment/      # ตัวอย่าง: <NNN>-<slug>
│       ├── intent.md           # ทำไมต้องทำ + ผลลัพธ์
│       ├── spec.md             # ต้องเป็นแบบไหน + Acceptance Criteria + Design
│       └── plans/              # เฉพาะ Task ที่ต้องมี plan.md เช่น 42-split-endpoint.md
├── docs/                       # 📂 เอกสารระดับโปรเจกต์ (แก้ผ่าน PR)
│   ├── product/                # ไม่บังคับ
│   ├── writeups/               # Handover & Post-mortem
│   ├── ROLES.md                # 👥 Role ในโปรเจกต์และหน้าที่
│   └── LINKS.md                # 🔗 สารบัญของที่อยู่นอก Repo
├── .agents/skills/             # 🧠 Skill ของทีม: intent-writer, spec-writer
├── .claude/                    # ⚙️ Claude Code: settings, hooks (always-pause), agents (spec-reviewer, verifier), rules
├── .local/                     # 🔒 ของแต่ละเครื่อง ไม่ commit (profile.md)
├── .github/                    # 🤖 Issue forms (Parent, Task, Bug, Chore), PR template, CI, scripts (Guard ที่ CI, lefthook และ Hook ใช้ร่วมกัน)
├── AGENTS.md                   # 📜 กฎของ AI Agent (CLAUDE.md คือ symlink)
├── REVIEW.md                   # 🔍 ขั้นตอน Review PR (AI และคน)
├── tokens.json                 # 🎨 Design Tokens
└── apps/                       # 💻 Source code (ติดตั้งตอนตั้งต้นโปรเจกต์)
```
