# 🔗 External Resources Index (LINKS.md)

> สารบัญของเอกสารและทรัพยากรที่ **อยู่นอก Repo** เช่น NAS, Google Drive, Figma, Cloud Storage, ระบบของลูกค้า และเอกสารกระดาษ
> ไฟล์นี้บอกว่าของอยู่ที่ไหน ใครดูแล และใครเข้าถึงได้ ไม่ได้เก็บตัวเอกสาร
> เอกสารใน `intent/` และ `docs/` ให้อ้างถึงด้วย ID (เช่น `LNK-001`) แทนการแปะ URL ตรง เมื่อย้ายที่เก็บจะได้แก้ที่ไฟล์นี้ที่เดียว

---

## 📏 กฎการใช้งาน

1. **ห้ามใส่ Secret**: ห้ามใส่ Password, Token, API Key, Pre-signed URL หรือลิงก์ที่มี Token ฝังอยู่ ถ้าเป็น Credential ให้ระบุแค่ **ชื่อ Item ใน Password Vault** (หมวด 6)
2. **ID ถาวร**: `LNK-XXX` เรียงต่อกันทั้งไฟล์ และห้ามนำ ID ที่เคยใช้มาใช้ซ้ำ ถ้าทรัพยากรเลิกใช้ ให้เปลี่ยนสถานะเป็น `ARCHIVED` แต่ไม่ลบแถว เพราะอาจมีเอกสารอื่นอ้างถึงอยู่
3. **Location เป็นค่ากลาง**: ใส่ Path ในรูปแบบที่ไม่ขึ้นกับเครื่อง (ดูตาราง Location Format) Path ที่ Mount ในเครื่องแต่ละคนให้เก็บใน `.local/profile.md` ส่วน Path Mapping
4. **ระดับความลับ**: `Public` | `Internal` | `Confidential` | `Restricted`
5. **อัปเดตผ่าน PR**: Owner ของไฟล์คือ PM ทุกคนเสนอเพิ่มแถวได้

### Location Format

| ระบบที่เก็บ | รูปแบบ | ตัวอย่าง |
| :--- | :--- | :--- |
| NAS / SMB | `smb://<host>/<share>/<path>` | `smb://nas01/projects/<project>/01-contract/` |
| Google Drive / SharePoint / OneDrive | URL ของ Folder หรือ File (ต้องใช้สิทธิ์เข้าถึง ไม่ใช้ลิงก์แบบ "ทุกคนที่มีลิงก์") | `https://drive.google.com/drive/folders/<id>` |
| Cloud Storage | `s3://`, `gs://` หรือ `az://` ตามด้วย bucket/prefix | `s3://<bucket>/<prefix>/` |
| Design Tool | URL ของไฟล์ | `https://www.figma.com/design/<id>` |
| Password Vault | `<vault>:<collection>/<item>` | `bitwarden:<project>/staging-db` |
| เอกสารกระดาษ / Offline | สถานที่ + ผู้ถือ | `ตู้เอกสารห้อง 3 แฟ้ม A-12 (PM)` |

---

## 📚 สารบัญ

1. [Contract & Commercial](#1-contract--commercial)
2. [Design](#2-design)
3. [Client-provided Materials](#3-client-provided-materials)
4. [Meetings & Decisions](#4-meetings--decisions)
5. [Environments & Operations](#5-environments--operations)
6. [Credentials (ชื่อ Item ใน Vault เท่านั้น)](#6-credentials-ชื่อ-item-ใน-vault-เท่านั้น)
7. [Communication & Project Tools](#7-communication--project-tools)

คอลัมน์ของทุกตาราง: **ID · เอกสาร/ทรัพยากร · ระบบที่เก็บ · Location · Owner · ใครเข้าถึงได้ · ความลับ · สถานะ · อัปเดตล่าสุด**

---

## 1. Contract & Commercial

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-001 | TOR ที่เซ็นแล้ว / สัญญาจ้าง (ผลของ Phase 1 ใน intent ให้อ้างเลขเอกสารและเวอร์ชัน) | [NAS] | `[smb://...]` | `al` | AL, PM, Tech Lead | Confidential | ACTIVE | [YYYY-MM-DD] |
| LNK-002 | ใบเสนอราคา / Quotation และเอกสาร CR ที่เซ็นแล้ว | [NAS] | `[smb://...]` | `al` | AL, PM | Confidential | ACTIVE | [YYYY-MM-DD] |
| LNK-010 | SOP ของ Phase 1 (Pre-production: Lead ถึง TOR) และ Phase 3 (Post-production: UAT, ตรวจรับ, Go-Live, MA, ตกลง CR) (AGENTS.md หมวด 5) | [Repo / Drive / NAS] | `[...]` | `pm` | ทีมทั้งหมด | Internal | ACTIVE | [YYYY-MM-DD] |

## 2. Design

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-003 | Figma หลักของโปรเจกต์ | Figma | `[https://www.figma.com/design/...]` | `ux` | ทีมทั้งหมด | Internal | ACTIVE | [YYYY-MM-DD] |

## 3. Client-provided Materials

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-004 | [เช่น เอกสารระบบเดิม / ตัวอย่างข้อมูล] | [NAS / Drive] | `[...]` | `al` | [...] | Confidential | ACTIVE | [YYYY-MM-DD] |

## 4. Meetings & Decisions

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-005 | บันทึกการประชุม (MoM) | [Drive] | `[...]` | `pm` | ทีมทั้งหมด | Internal | ACTIVE | [YYYY-MM-DD] |

## 5. Environments & Operations

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-006 | Staging URL | Web | `[https://staging...]` | `devops` | ทีมทั้งหมด | Internal | ACTIVE | [YYYY-MM-DD] |
| LNK-011 | Jenkins Pipeline: ด่านตรวจหลัง Merge และขั้นอนุมัติขึ้น Production environment (README หมวด 9) | Jenkins | `[https://jenkins.../job/...]` | `tech-lead` | Tech Lead, DevOps | Internal | ACTIVE | [YYYY-MM-DD] |

## 6. Credentials (ชื่อ Item ใน Vault เท่านั้น)

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-007 | Staging Database | [Vault] | `[vault:collection/item]` | `devops` | Dev, DevOps | Restricted | ACTIVE | [YYYY-MM-DD] |

## 7. Communication & Project Tools

| ID | เอกสาร/ทรัพยากร | ระบบที่เก็บ | Location | Owner | ใครเข้าถึงได้ | ความลับ | สถานะ | อัปเดตล่าสุด |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| LNK-008 | ช่องทางคุยกับลูกค้า | [Slack / Line / Teams] | `[...]` | `pm` | [...] | Internal | ACTIVE | [YYYY-MM-DD] |
| LNK-009 | GitHub Project: Parent issue, Task, Bug, Chore, Sprint, Risk และ Size (คัดลอกจาก Project ต้นแบบของบริษัท) | GitHub Projects | `[https://github.com/orgs/<org>/projects/<n>]` | `pm` | ทีมทั้งหมด | Internal | ACTIVE | [YYYY-MM-DD] |
