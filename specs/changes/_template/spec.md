# Spec: [ชื่องาน]

> คัดลอกโฟลเดอร์นี้เป็น `specs/changes/<เลข Intent issue>-<slug>/` แล้วกรอก (AGENTS.md หมวด 5.2)
> Part A คือสิ่งที่ตกลงกันว่าจะทำ ส่วน Part B คือวิธีทำ การยอมรับคือ PR Approval ไม่ต้องเซ็นชื่อในไฟล์

* **Intent issue**: #[N]
* **Status**: `ACCEPTED` | `BASELINED` | `DONE` | `CANCELLED`
* **Baseline**: [เติมเมื่อ `BASELINED`: YYYY-MM-DD · `LNK-XXX` ของเอกสารที่ตกลงกับลูกค้าตาม SOP]
* **Requirements Owner (Part A)**: [ชื่อ PM / BA]
* **Design Owner (Part B)**: [ชื่อ Dev]

---

# Part A: Requirements

## 1. 🎯 Summary & Business Value

* **User Story**:
  > As a [ประเภทของผู้ใช้งาน เช่น สมาชิกทั่วไป / Admin ร้านค้า]
  > I want to [สิ่งที่ต้องการทำในระบบ]
  > So that [คุณค่าทางธุรกิจหรือประโยชน์ที่ได้รับ]

* **Problem**: [ปัญหาเดิมจาก Intent issue และทำไมงานนี้จึงจำเป็น]

## 2. 👥 User Roles & Access Control (RBAC)

| Role | สิทธิ์ในงานนี้ | หมายเหตุ |
| :--- | :--- | :--- |
| **Guest (Unauthenticated)** | ไม่อนุญาตให้เข้าถึง / Redirect ไปหน้า Login | |
| **Member** | สร้างและดูรายการของตัวเองได้เท่านั้น | |
| **Admin / Manager** | ดู, อนุมัติ และ Export รายการทั้งหมดได้ | |

## 3. 🎨 User Flow & UX References

* **Design**: `LNK-XXX` (Figma / Wireframe ใน `specs/LINKS.md`)
* **Key Screen Progression**:
  1. หน้าแสดงรายการสินค้า / ตะกร้า
  2. หน้าต่างยืนยันการทำรายการ (Modal)
  3. หน้ารับแจ้งผลลัพธ์สำเร็จ (Success Page)

## 4. 📋 Acceptance Criteria (Given-When-Then)

> AC คือเกณฑ์ของ Test (ตาราง Proof ใน Plan issue), การตรวจรับกับลูกค้า และการแยก **Bug** (ระบบไม่ทำตาม AC) ออกจาก **Change** (ต้องการสิ่งที่ AC ไม่ได้ระบุ ให้เปิด Intent issue ใหม่)

### Scenario 1: [Happy Path เช่น การทำรายการสำเร็จ]
* **Given** [สถานะเริ่มต้น เช่น ผู้ใช้ Login อยู่และมียอดในตะกร้า 500 บาท]
* **When** [การกระทำ เช่น กดปุ่ม 'ชำระเงิน' และสแกน QR สำเร็จ]
* **Then** [ผลลัพธ์ เช่น บันทึกสถานะเป็น PAID และส่งอีเมลยืนยัน]
* **And** [ผลลัพธ์ต่อเนื่อง เช่น หักสต็อกสินค้า 1 ชิ้น]

### Scenario 2: [Error Path เช่น วงเงินไม่พอ]
* **Given** [ผู้ใช้เลือกชำระด้วยบัตรเครดิตที่วงเงินไม่พอ]
* **When** [กดส่งรายการชำระเงิน]
* **Then** [แสดงข้อความ 'การชำระเงินล้มเหลว: วงเงินไม่เพียงพอ']
* **And** [สถานะออเดอร์คงเดิมที่ 'UNPAID' และไม่หักสต็อก]

### Scenario 3: [Edge Case / Timeout / Concurrency]
* **Given** [ผู้ใช้เปิดหน้าชำระเงินค้างไว้เกิน 15 นาที]
* **When** [สแกนชำระเงินหลัง QR Code หมดอายุ]
* **Then** [ระบบไม่อนุมัติรายการ และแจ้งให้สร้าง QR ใหม่]

## 5. 🚫 Out-of-Scope

1. ไม่รองรับการชำระเงินด้วยสกุลเงินต่างประเทศ (รองรับเฉพาะ THB)
2. ไม่รองรับการผ่อนชำระ (Installment) ในระยะนี้

## 6. ❓ Open Questions

> คำถามจาก Intent issue ต้องถูกตอบที่นี่ หรือระบุชัดว่าเลื่อนไปงานไหน ก่อน Merge

* [คำถาม] → [คำตอบ / เลื่อนไป Intent #M]

---

# Part B: Design

> **ต้องมี** เมื่องานเพิ่ม Database Table, Endpoint, Library, External Integration หรือแก้ Auth (AGENTS.md หมวด 3 ข้อห้ามข้อ 1)
> ถ้าไม่มีสิ่งเหล่านี้ ให้เขียน `N/A: <เหตุผล>` แทนทั้ง Part แล้วลงรายละเอียดใน Plan issue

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
| Scenario 1 | Integration | API + DB + Payment mock |
| Scenario 2 | Unit + Integration | Error mapping และสถานะคงเดิม |
| Scenario 3 | Integration | QR หมดอายุ (Time mock) |

## 12. ⚠️ Areas of Concern

> สิ่งที่ขัดกับกฎใน `AGENTS.md`, Library ที่ยังไม่อยู่ใน Tech Stack, ความเสี่ยงด้าน Security หรือ Requirement ที่ยังกำกวม ต้องแก้หรือได้คำตอบจากเจ้าของเรื่องก่อน Merge

* [ประเด็น] → [ผู้ตัดสิน / ผลการตัดสิน]

---

## Change Log

| วันที่ | Intent issue | สิ่งที่เปลี่ยน |
| :--- | :--- | :--- |
| YYYY-MM-DD | #[N] | สร้าง Spec |

## ✅ Acceptance Checklist

> การยอมรับคือ PR Approval: PM รับ Part A และ Tech Lead รับ Part B

- [ ] User Story และ Problem ชัดเจน และตรงกับ Intent issue
- [ ] AC ครอบคลุม Happy Path, Validation Error และ Edge Case ทุกข้อทดสอบได้
- [ ] RBAC ครบทุก Role ที่ปรากฏใน Story และ AC
- [ ] Out-of-Scope ชัดเจน และ Open Questions ตอบครบหรือระบุว่าเลื่อนไปไหน
- [ ] Part B: Schema มี Index และ Rollback, API มี Validation และ Error code ครบ หรือเป็น `N/A` พร้อมเหตุผล
- [ ] Areas of Concern ได้รับการตัดสินแล้วทุกข้อ
