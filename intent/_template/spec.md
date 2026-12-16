# Spec NNN: [ชื่องาน]

> อยู่คู่กับ `intent.md` ในโฟลเดอร์เดียวกัน ร่างด้วย Skill `spec-writer` หลัง intent ถูก Merge (AGENTS.md หมวด 5)
> spec ตอบว่า **ต้องเป็นแบบไหนจึงถือว่าเสร็จ** เป็นต้นฉบับของ Requirement, Design และ Acceptance Criteria Issue อ้างหัวข้อในไฟล์นี้แทนการคัดลอก
> การยอมรับคือการ Merge PR โดย AL อนุมัติ Part A และ Lead อนุมัติ Part B ผู้อนุมัติต้องไม่ใช่ผู้เขียน

* **Intent**: [`intent.md`](intent.md)
* **Parent issue**: #[n]
* **ผู้เขียน**: [คนที่รัน Session Design]

---

# Part A: Requirements

## 1. 🎯 Summary & Business Value

* **User Story**:
  > As a [ประเภทของผู้ใช้งาน เช่น สมาชิกทั่วไป / Admin ร้านค้า]
  > I want to [สิ่งที่ต้องการทำในระบบ]
  > So that [คุณค่าทางธุรกิจหรือประโยชน์ที่ได้รับ]

* **Problem**: [สรุปจากหัวข้อ Problem ใน `intent.md` 1–2 ประโยค ห้ามคัดลอกทั้งหมด]

## 2. 👥 User Roles & Access Control (RBAC)

| Role | สิทธิ์ในงานนี้ | หมายเหตุ |
| :--- | :--- | :--- |
| **Guest (Unauthenticated)** | ไม่อนุญาตให้เข้าถึง / Redirect ไปหน้า Login | |
| **Member** | สร้างและดูรายการของตัวเองได้เท่านั้น | |
| **Admin / Manager** | ดู, อนุมัติ และ Export รายการทั้งหมดได้ | |

## 3. 🎨 User Flow & UX References

* **Design**: `LNK-XXX` (Figma / Wireframe ใน `docs/LINKS.md`)
* **Key Screen Progression**:
  1. หน้าแสดงรายการสินค้า / ตะกร้า
  2. หน้าต่างยืนยันการทำรายการ (Modal)
  3. หน้ารับแจ้งผลลัพธ์สำเร็จ (Success Page)

## 4. 📋 Acceptance Criteria (Given-When-Then)

> AC คือเกณฑ์ของ Test, การตรวจรับกับลูกค้า และการแยก **Bug** (ระบบทำงานไม่ตรง AC) ออกจาก **CR** (ต้องการให้ต่างจาก AC)
> ID ของ AC (`AC-1`, `AC-2`, ...) เป็นเลขถาวรที่ Issue, Test และแผนอ้างถึง ห้ามเรียงเลขใหม่ AC ที่เลิกใช้ให้ขีดฆ่าและเขียนเหตุผลไว้

### AC-1: [Happy Path เช่น การทำรายการสำเร็จ]
* **Given** [สถานะเริ่มต้น เช่น ผู้ใช้ Login อยู่และมียอดในตะกร้า 500 บาท]
* **When** [การกระทำ เช่น กดปุ่ม 'ชำระเงิน' และสแกน QR สำเร็จ]
* **Then** [ผลลัพธ์ เช่น บันทึกสถานะเป็น PAID และส่งอีเมลยืนยัน]
* **And** [ผลลัพธ์ต่อเนื่อง เช่น หักสต็อกสินค้า 1 ชิ้น]

### AC-2: [Error Path เช่น วงเงินไม่พอ]
* **Given** [ผู้ใช้เลือกชำระด้วยบัตรเครดิตที่วงเงินไม่พอ]
* **When** [กดส่งรายการชำระเงิน]
* **Then** [แสดงข้อความ 'การชำระเงินล้มเหลว: วงเงินไม่เพียงพอ']
* **And** [สถานะออเดอร์คงเดิมที่ 'UNPAID' และไม่หักสต็อก]

### AC-3: [Edge Case / Timeout / Concurrency]
* **Given** [ผู้ใช้เปิดหน้าชำระเงินค้างไว้เกิน 15 นาที]
* **When** [สแกนชำระเงินหลัง QR Code หมดอายุ]
* **Then** [ระบบไม่อนุมัติรายการ และแจ้งให้สร้าง QR ใหม่]

## 5. 🚫 Out-of-Scope

1. ไม่รองรับการชำระเงินด้วยสกุลเงินต่างประเทศ (รองรับเฉพาะ THB)
2. ไม่รองรับการผ่อนชำระ (Installment) ในระยะนี้

## 6. 📌 Decisions

> การตัดสินจาก `intent.md` และที่ตกลงเพิ่มระหว่างเขียน spec ทุก Business rule ใน AC ที่ intent ไม่ได้ระบุ ต้องมีแถวที่นี่
> ข้อตกลงใน Comment ของ Issue หรือ PR ยังไม่นับจนกว่าจะบันทึกที่นี่ เรื่องที่ยังไม่ได้ตัดสินให้ย้ายไป Out-of-Scope ห้ามมีคำถามค้าง (CI ตรวจคำที่บอกว่ายังไม่ได้ตัดสิน)

| เรื่อง | การตัดสิน | ผู้ตัดสิน | วันที่ | หลักฐาน |
| :--- | :--- | :--- | :--- | :--- |
| [เช่น ปัดเศษเงินอย่างไร] | [ปัดลงที่ 2 ตำแหน่ง] | [ชื่อ / ตำแหน่ง] | [YYYY-MM-DD] | [`LNK-XXX` หรือเลขเอกสาร] |

---

# Part B: Design

> **ต้องมี** เมื่องานแตะหมวดของ Risk High (DB schema/Migration, API contract ระหว่าง Front กับ Back, Auth/สิทธิ์, เงินหรือ Payment, ข้อมูลส่วนบุคคล, การเชื่อมต่อระบบของลูกค้า) หรือเพิ่ม Library (AGENTS.md หมวด 3 ข้อห้ามข้อ 1 และหมวด 5.4)
> ถ้าไม่มีสิ่งเหล่านี้ ให้เขียน `N/A: <เหตุผล>` แทนทั้ง Part แล้วลงรายละเอียดในแผนของแต่ละ Task

## 7. 🏗️ Architecture Overview

[งานนี้ประกอบเข้ากับระบบเดิมอย่างไร มี Component ไหนเกี่ยวข้อง]

```mermaid
sequenceDiagram
    autonumber
    actor User as ผู้ใช้งาน
    participant UI as Frontend UI
    participant API as Backend API
    participant DB as Database
    participant Ext as 3rd-Party Payment

    User->>UI: กดส่งคำขอทำรายการ
    UI->>API: POST /api/v1/orders (Payload + Token)
    API->>API: Validate Payload (Schema)
    API->>DB: Insert Order (Status: PENDING)
    API->>Ext: ขอสร้าง QR / Payment Session
    Ext-->>API: QR Code Data
    API-->>UI: 201 Created (QR Payload)
    UI-->>User: แสดง QR Code
```

## 8. 🗄️ Data Model & Migration

```sql
-- Migration: 20260820_create_orders_table.sql
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_amount DECIMAL(12, 2) NOT NULL CHECK (total_amount > 0),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
CREATE INDEX idx_orders_user_id ON orders(user_id);
```

* **Up**: [คำสั่ง Migration]
* **Down / Rollback**: `DROP TABLE IF EXISTS orders CASCADE;`

## 9. 🌐 API Contracts

### `POST /api/v1/orders`
* **Authentication**: Required (`Bearer JWT`)
* **Request Body**: `{ "cart_items": [{ "product_id": "prod_123", "quantity": 2 }], "payment_method": "PROMPTPAY_QR" }`
* **Validation**: `cart_items` 1–50 รายการ, `quantity` 1–99, `payment_method` ∈ `['PROMPTPAY_QR', 'CREDIT_CARD']`
* **201 Created**: `{ "success": true, "data": { "order_id": "...", "status": "PENDING", "qr_data": "..." } }`
* **Errors**: `400` Payload ไม่ผ่าน Validation · `401` Token หายหรือหมดอายุ · `422` สินค้าหมดสต็อก

## 10. 🔒 Security & Performance

1. **Idempotency**: ใช้ `Idempotency-Key` Header ป้องกัน Double Submit
2. **Rate Limiting**: สร้างออเดอร์ไม่เกิน 5 ครั้งต่อนาทีต่อ User
3. **Audit Logging**: บันทึกทุกการเปลี่ยน State ของออเดอร์

## 11. 🧪 Test Strategy

| AC | ระดับ Test | ขอบเขต |
| :--- | :--- | :--- |
| AC-1 | Integration | API + DB + Payment mock |
| AC-2 | Unit + Integration | Error mapping และสถานะคงเดิม |
| AC-3 | Integration | QR หมดอายุ (Time mock) |

## 12. ⚠️ Areas of Concern

> สิ่งที่ขัดกับกฎใน `AGENTS.md`, Policy ที่ขัดกันเอง, Library ที่ยังไม่อยู่ใน Tech Stack และความเสี่ยงด้าน Security ทุกข้อต้องได้ผลการตัดสินจากเจ้าของเรื่องก่อน Merge
> เขียนชื่อ Library เป็น `code` ตรงตามชื่อที่ติดตั้ง เพราะ Hook และ CI ใช้ชื่อใน spec ที่ Merge แล้วเป็นการอนุมัติ

* [ประเด็น] → [ผู้ตัดสิน / ผลการตัดสิน]
* Library ใหม่ `[ชื่อ Package]` เพื่อ [เหตุผล] → [Tech Lead / ผลการตัดสิน]

---

## Change Log

> เพิ่มแถวทุกครั้งที่แก้ spec หลัง Merge ครั้งแรก ถ้าเป็น CR ให้ใส่เลขเอกสาร CR และเวอร์ชัน ถ้าไม่ใช่ให้ระบุว่าเป็น Rework

| วันที่ | ที่มา (CR เลขที่ / เวอร์ชัน หรือ Rework) | สิ่งที่เปลี่ยน | PR |
| :--- | :--- | :--- | :--- |
| YYYY-MM-DD | สร้าง Spec | - | #[n] |

## ✅ Acceptance Checklist

> AL ตรวจ Part A และ Lead ตรวจ Part B ก่อน Approve PR

- [ ] User Story และ Problem ตรงกับ `intent.md`
- [ ] AC มี ID ถาวร ครอบคลุม Happy path, Validation error และ Edge case และทดสอบได้ทุกข้อ
- [ ] RBAC ครบทุก Role ที่ปรากฏใน Story และ AC
- [ ] Out-of-Scope ชัดเจน, Decisions มีผู้ตัดสิน วันที่ และหลักฐานทุกแถว และไม่มีคำถามค้าง
- [ ] Part B: Schema มี Index และ Rollback, API มี Validation และ Error code ครบ หรือเป็น `N/A` พร้อมเหตุผล
- [ ] Areas of Concern ได้รับการตัดสินแล้วทุกข้อ
