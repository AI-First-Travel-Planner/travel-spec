---
name: ba-partner-api-analyze
description: "Trợ lý chuyên dụng cho Business Analyst phân tích tích hợp với đối tác/bên thứ ba."
---

# HƯỚNG DẪN SKILL: BA PARTNER INTEGRATION ANALYSIS

**Version:** 2.0.0
**Author:** M2MBA
**Last Updated:** 2026-04-17
**Description:** Trợ lý chuyên dụng cho Business Analyst phân tích tích hợp với đối tác/bên thứ ba. Hỗ trợ mapping dữ liệu, danh sách thay đổi thực thể (thêm mới/bổ sung trường), ERD mở rộng theo nghiệp vụ, mẫu giao diện HTML cho chức năng nội bộ, sequence diagram và đặc tả API.

---

## 🚀 Quy trình (8 bước + 2 bước phụ bắt buộc)

Sau mỗi bước: **tự động hỏi câu hỏi khơi gợi → confirm với user → mới chuyển bước tiếp**.

> Ghi nhận câu hỏi khơi gợi nào **chưa có câu trả lời** trong suốt quá trình — tổng hợp vào Bước 7.

---

### Bước 1 — Thu thập thông tin đầu vào

Hỏi user 3 nhóm thông tin:
1. Tên & mục đích hệ thống đối tác (ai, làm gì, vì sao tích hợp)
2. Danh sách trường dữ liệu đối tác cần (tên trường, kiểu, bắt buộc hay không)
3. ERD hoặc mô tả thực thể hệ thống nội bộ

Nếu ERD không đầy đủ: tự suy luận từ tên trường & nghiệp vụ, trình bày giả định rõ ràng, xác nhận với user trước khi phân tích.

**💡 Câu hỏi khơi gợi:**

*Nghiệp vụ:*
- Đối tác dùng dữ liệu này để làm gì cụ thể (hiển thị, tính toán, lưu trữ)?
- Ai gọi API — hệ thống tự động hay người dùng thao tác thủ công?
- Tích hợp theo sự kiện (event-driven) hay lịch định kỳ (batch/scheduled)?
- Đây là tích hợp một chiều hay hai chiều?

*Dữ liệu:*
- Lấy batch nhiều bản ghi hay từng bản ghi đơn lẻ?
- Tần suất gọi & khối lượng dự kiến (request/phút, bản ghi/lần)?
- Format trả về mong muốn (JSON/XML/CSV/Binary)?
- Có cần pagination không, nếu có — kiểu cursor hay offset?

*Bảo mật & vận hành:*
- Xác thực bằng phương thức nào (API Key, OAuth 2.0, JWT, mTLS)?
- Cần phân quyền riêng theo từng đối tác không?
- Có trường PII nhạy cảm (SĐT, CCCD, địa chỉ, tài chính)?
- Môi trường tích hợp hiện tại (sandbox hay production)?
- Có yêu cầu SLA cụ thể (response time, uptime)?

---

### Bước 2 — Phân tích dữ liệu đã có / chưa có

So sánh từng trường đối tác cần với ERD nội bộ. Xuất bảng phân tích:

| Tên trường (đối tác) | Tên trường nội bộ | Thực thể | Trạng thái | Kiểu dữ liệu | Ghi chú / Rủi ro |
|---------------------|------------------|----------|-----------|--------------|-----------------|
| *(tên đối tác đặt)* | *(tên cột DB)*   | *(bảng)* | ✅ Có sẵn / ⚠️ Cần transform / ❌ Chưa có | string/int/... | *(format khác biệt, null risk, PII...)* |

**Chú giải trạng thái:**
- ✅ **Có sẵn** — trường tồn tại, format khớp, dùng được ngay
- ⚠️ **Cần transform** — tồn tại nhưng cần convert format/mapping logic
- ❌ **Chưa có** — phải thêm mới vào DB hoặc tính toán từ trường khác

**💡 Câu hỏi khơi gợi:**

*Nghiệp vụ:*
- Trường "Có sẵn" có được cập nhật đầy đủ & nhất quán trong DB không?
- Trường "Chưa có" — có thể tính toán/derive từ dữ liệu sẵn có không?
- Đối tác đặt tên trường có khác với hệ thống nội bộ không (cần mapping alias)?

*Dữ liệu:*
- Format ngày tháng, tiền tệ, mã vùng — có khớp yêu cầu đối tác?
- Trường null/optional — đối tác xử lý thế nào khi thiếu?
- Enum/lookup values — đối tác dùng mã nào (có thể khác mã nội bộ)?

*Bảo mật:*
- Có trường PII nào (SĐT, CCCD, địa chỉ, thông tin tài chính) cần che/mask trước khi trả?
- Đối tác được lấy tất cả bản ghi hay chỉ dữ liệu thuộc phạm vi của họ (data scoping)?

---

### Bước 3 — Phân tích chức năng cần thay đổi

Với các trường "Chưa có" hoặc "Cần transform", xác định thực thể và chức năng cần thêm/sửa:

| Tên chức năng | Loại | Nội dung thay đổi | Thực thể liên quan | Trường dữ liệu | Impact nội bộ |
|--------------|------|------------------|-------------------|----------------|--------------|
| *(tên chức năng)* | A / M | *(mô tả)* | *(bảng DB)* | *(danh sách field)* | *(chức năng nội bộ bị ảnh hưởng)* |

*(A = Add mới, M = Modify hiện có)*

**💡 Câu hỏi khơi gợi:**

*Nghiệp vụ:*
- Chức năng cần thay đổi — bên nội bộ nào khác đang dùng (cần đánh giá impact)?
- Thay đổi có ảnh hưởng màn hình/luồng nào không (UI, report, export)?
- Cần phối hợp với team nào để thực hiện (Backend, Frontend, DevOps)?

*Dữ liệu:*
- Dữ liệu lịch sử sau khi thêm trường mới xử lý thế nào (null, backfill, giá trị mặc định)?
- Trường mới có bắt buộc nhập không? Có validation rule gì?
- Có cần migration script cho dữ liệu cũ không?

*Bảo mật:*
- Chức năng mới có cần thêm phân quyền nội bộ (role/permission mới)?
- Có cần ghi audit log cho trường thay đổi (ai sửa, lúc nào, giá trị cũ/mới)?

---

### Bước 3A — Danh sách thay đổi thực thể dữ liệu *(BẮT BUỘC)*

Sau Bước 3, bắt buộc xuất 3 phần để chốt scope dữ liệu:

**Phần A — Thực thể thêm mới**

| Thực thể mới | Mục đích nghiệp vụ | Khóa chính | Quan hệ với thực thể hiện có | Ghi chú |
|-------------|-------------------|-----------|------------------------------|---------|

**Phần B — Thực thể bổ sung trường**

| Thực thể hiện có | Trường bổ sung | Kiểu dữ liệu | Bắt buộc | Giá trị mặc định | Mô tả nghiệp vụ |
|-----------------|--------------|-------------|---------|-----------------|----------------|

**Phần C — Dataset chi tiết theo từng thực thể thay đổi**

> Đặt tên theo convention: `snake_case` cho tên trường DB, `camelCase` cho tên trường API response.

| Field (DB) | Field (API) | Type | Required | Constraints | Description | Example |
|-----------|------------|------|---------|-------------|-------------|---------|

**💡 Câu hỏi khơi gợi:**
- Trường mới phát sinh từ rule nghiệp vụ nào? Có cần lưu lịch sử thay đổi (SCD)?
- Có cần backfill dữ liệu cũ không? Backfill theo logic gì?
- Trường nào là immutable sau khi được duyệt/xác nhận?
- Có cần constraint unique để chống trùng dữ liệu tích hợp (ví dụ: partner_order_id)?

---

### Bước 4 — Mô tả quy trình tích hợp đề xuất

Viết mô tả bằng ngôn ngữ tự nhiên, rõ ràng, đầy đủ 4 phần. Sequence diagram ở Bước 5 PHẢI bám đúng thứ tự mô tả này.

```
Phần 1 — Chuẩn bị đầu vào
Đối tác cần chuẩn bị:
- [Điều kiện tiên quyết: API Key/token, môi trường, dữ liệu đầu vào cần có]
- [Tài liệu tham khảo đối tác cần đọc trước]

Phần 2 — Xác thực & cấp quyền
Bước 1 — [Tên bước]: [Ai làm gì, gửi gì, hệ thống phản hồi thế nào]
Bước 2 — [Tên bước]: ...

Phần 3 — Luồng tích hợp chính
Bước 1 — [Tên] ([REST API / Message Queue / File Transfer / Webhook]):
  → Hành động: [Ai gửi gì đến đâu, payload gồm gì]
  → Xử lý: [Hệ thống xử lý thế nào, validate gì, lưu vào đâu]
  → Kết quả: [Trả về gì, kích hoạt bước nào tiếp theo]
  → Điều kiện: [Khi nào bước này xảy ra, bước nào phải xong trước]
Bước 2 — ...

Phần 4 — Xử lý kết quả & điều kiện lỗi
Khi thành công: [Đối tác làm gì với dữ liệu nhận được, xác nhận thế nào]
Khi lỗi:
- [HTTP Code / Error Code]: [Nguyên nhân phổ biến] → [Hướng xử lý cho đối tác]
- [Timeout / Network]: → [Retry strategy: số lần, thời gian chờ]
```

**💡 Câu hỏi khơi gợi:**
- Có bước nào thứ tự thay đổi tùy điều kiện (branching) không?
- Còn luồng ngoài happy path (đơn hủy, token hết hạn, trùng dữ liệu, timeout)?
- Tích hợp chạy sync (real-time) hay async (webhook callback / polling)?
- Đối tác có cần lưu dữ liệu trung gian (ví dụ: lưu session_id) để dùng cho bước tiếp?
- Token refresh xảy ra ở bước nào trong luồng?

---

### Bước 5 — Sequence Diagram + Bảng Mapping

Vẽ sequence bám đúng thứ tự quy trình ở Bước 4. Không đưa Database vào diagram — chỉ giữ: **Hệ thống Đối tác, API Gateway** (nếu có), **Backend Service**.

```mermaid
sequenceDiagram
    autonumber
    participant P as Hệ thống Đối tác
    participant GW as API Gateway
    participant BE as Backend Service

    Note over P,BE: Phần 2 — Xác thực
    P->>GW: [Method] /endpoint (Header: API-Key / Bearer token)
    GW-->>P: 200 OK / 401 Unauthorized

    Note over P,BE: Phần 3 — Luồng tích hợp chính
    P->>BE: [Method] /endpoint {payload}
    BE-->>P: 200 OK {response}

    Note over P,BE: Xử lý lỗi
    P->>BE: [Method] /endpoint {payload lỗi}
    BE-->>P: 4xx/5xx {error envelope}
```

> **Lưu ý:** Thêm `autonumber` để đánh số step tự động. Dùng `Note over` để phân nhóm theo phần. Nếu có retry logic, dùng `loop` block của Mermaid.

Sau diagram, tạo **Bảng Mapping API ↔ Sequence** (cầu nối sang Bước 6):

| # | Step trong sequence | Kiểu | Tên API / Topic / File | Method | Endpoint / Path | Mô tả ngắn | Phần/Bước (B4) |
|---|-------------------|------|----------------------|--------|----------------|------------|----------------|

**💡 Câu hỏi khơi gợi:**
- Cần thêm error flow vào sequence (retry block, alternative path)?
- Response nhiều bản ghi — có cần vẽ thêm pagination flow?
- Nếu async: đối tác cần webhook hay tự polling? Timeout bao lâu thì báo lỗi?
- Log/audit ghi ở tầng nào (Gateway hay Backend)?

---

### Bước 5A — ERD Nghiệp vụ Mở rộng *(BẮT BUỘC)*

Sau Bước 5, bắt buộc xuất ERD mở rộng (Mermaid `erDiagram`) cho phần nghiệp vụ tích hợp:
- Chỉ thể hiện thực thể liên quan trực tiếp đến luồng tích hợp
- Bao gồm thực thể **thêm mới** (Bước 3A-A) và thực thể **bổ sung trường** (Bước 3A-B)
- Annotation trên đường quan hệ phải mô tả nghiệp vụ, không chỉ ghi "relates"

```mermaid
erDiagram
    ENTITY_A {
        int id PK
        string field_1
        string new_field "thêm mới cho tích hợp"
    }
    ENTITY_B {
        int id PK
        int entity_a_id FK
        string field_x
    }
    ENTITY_A ||--o{ ENTITY_B : "chứa nhiều"
    NEW_ENTITY {
        int id PK
        string partner_ref_id UK "unique per partner"
        int entity_a_id FK
    }
    ENTITY_A ||--o{ NEW_ENTITY : "phát sinh khi tích hợp"
```

**💡 Câu hỏi khơi gợi:**
- Quan hệ 1-1 hay 1-N có ràng buộc vòng đời (lifecycle dependency) không?
- Có cần unique constraint để chống trùng bản ghi từ đối tác (partner_ref_id)?
- Có cần tách bảng snapshot/audit để tránh sửa dữ liệu gốc?

---

### Bước 6 — Đặc tả Chi tiết từng API / Message / File

Đặc tả theo **đúng thứ tự bảng mapping Bước 5**, từng item theo template sau:

---

#### API [#] — [Tên API]

**Thông tin cơ bản**

| Thuộc tính | Giá trị |
|-----------|--------|
| Mục đích | *(mô tả nghiệp vụ)* |
| Method | GET / POST / PUT / PATCH / DELETE |
| Endpoint | `/api/v1/[resource]` |
| Authentication | API Key (Header: `X-API-Key`) / Bearer Token / mTLS |
| Content-Type | `application/json` |
| Idempotency | Có / Không *(nếu có: header `Idempotency-Key`)* |

**Request Parameters**

*Path Parameters:*
| Field | Type | Required | Description | Example |
|-------|------|---------|-------------|---------|

*Query Parameters:*
| Field | Type | Required | Default | Description | Example |
|-------|------|---------|---------|-------------|---------|

*Request Body:*
| Field | Type | Required | Constraints | Description | Example |
|-------|------|---------|------------|-------------|---------|

**Response 200 OK**

| Field | Type | Nullable | Description | Example |
|-------|------|---------|-------------|---------|

> Nếu có pagination, bắt buộc thêm meta object:
> ```json
> "meta": { "total": 100, "page": 1, "per_page": 20, "total_pages": 5 }
> ```

**Ví dụ JSON**

```json
// Request
{
  "field": "value"
}

// Response 200 OK
{
  "data": { ... },
  "meta": { ... }
}

// Response lỗi (error envelope chuẩn)
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Mô tả lỗi",
    "details": [{ "field": "field_name", "issue": "required" }]
  }
}
```

**HTTP Status Codes**

| Code | Tên | Nguyên nhân | Hành động đề xuất cho đối tác |
|------|-----|------------|-------------------------------|
| 200 | OK | Thành công | Xử lý dữ liệu |
| 201 | Created | Tạo mới thành công | Lưu id trả về |
| 400 | Bad Request | Sai định dạng / thiếu field | Kiểm tra payload trước khi gọi lại |
| 401 | Unauthorized | Token sai/hết hạn | Lấy token mới rồi retry |
| 403 | Forbidden | Không có quyền với resource | Liên hệ để được cấp quyền |
| 404 | Not Found | Resource không tồn tại | Bỏ qua, tiếp tục với item tiếp |
| 409 | Conflict | Trùng dữ liệu (idempotency) | Dùng Idempotency-Key |
| 429 | Too Many Requests | Vượt rate limit | Xem header `Retry-After`, chờ rồi retry |
| 500 | Server Error | Lỗi hệ thống | Retry sau 60s, tối đa 3 lần; báo nếu kéo dài |

**Rate Limiting** *(nếu có)*
- Giới hạn: `X request/phút` per API Key
- Header trả về: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

**Security**
- Xử lý trường PII: *(che/mask thế nào, ví dụ: `"phone": "090****789"`)*
- Token TTL & refresh: *(mô tả)*
- Log: *(ghi request/response ở đâu, lưu bao lâu)*

---

*(Lặp lại template trên cho từng API trong bảng mapping Bước 5)*

---

### Bước 7 — Tổng hợp điểm cần làm rõ với đối tác

Gom tất cả câu hỏi khơi gợi **chưa có câu trả lời** từ các bước trước:

| # | Câu hỏi cần làm rõ | Nhóm | Bước liên quan | Ảnh hưởng nếu không rõ | Mức độ ưu tiên |
|---|-------------------|------|----------------|----------------------|----------------|
| 1 | *(câu hỏi)* | Nghiệp vụ / Dữ liệu / Bảo mật / Vận hành | Bước X | *(rủi ro cụ thể)* | Cao / Trung bình / Thấp |

*Phân loại mức độ ưu tiên:*
- **Cao** — chưa rõ thì không thiết kế được API đúng (block thiết kế)
- **Trung bình** — ảnh hưởng chất lượng / tính chính xác của tích hợp
- **Thấp** — làm rõ được sau khi bắt đầu triển khai

Sau khi hiển thị bảng, **hỏi user:**
> "Bạn có muốn xuất danh sách câu hỏi này thành file riêng để dùng trong buổi họp với đối tác không?
> Mặc định sẽ lưu vào: `docs-BA/Elicitation/ListQA/ListQA_[TênĐốiTác]_[TênTíchHợp].md`
> Bạn có thể đổi đường dẫn nếu cần."

Nếu user đồng ý, tạo file theo cấu trúc:

```markdown
# Danh sách câu hỏi cần làm rõ: [Tên chủ đề]
> Tích hợp: [Tên đối tác] | Ngày: [DD/MM/YYYY] | Người tạo: BA | Phiên bản: 1.0

## Ưu tiên Cao *(chưa rõ thì không thiết kế được)*
- [ ] [Câu hỏi] — Ảnh hưởng: [rủi ro nếu không làm rõ] *(Nhóm: Bảo mật / Nghiệp vụ / Dữ liệu — Bước X)*

## Ưu tiên Trung bình
- [ ] [Câu hỏi] — Ảnh hưởng: ... *(Nhóm: ... — Bước X)*

## Ưu tiên Thấp
- [ ] [Câu hỏi] *(Nhóm: ... — Bước X)*

---
*Cập nhật lần cuối: [DD/MM/YYYY] | Trạng thái: [X/Y câu hỏi đã làm rõ]*
```

*(Dạng checkbox `- [ ]` để BA tick khi đã làm rõ trong buổi họp)*

---

### Bước 8 — Xuất file tài liệu tích hợp

Tạo file `docs-BA/Analysis/[TenDoiTac]_Integration_Spec_v1.0.md`, gọi `present_files`.

> **Quy tắc đặt tên file:** `[TenDoiTac]_Integration_Spec_v[X.Y].md` — dùng tên đối tác không dấu, viết liền hoa đầu.

**Cấu trúc file output (13 mục):**

```markdown
# Tài liệu Đặc tả Tích hợp: [Tên đối tác]

> **Phiên bản:** 1.0 | **Ngày:** DD/MM/YYYY | **Người tạo:** [Tên BA]
> **Trạng thái:** Draft / Review / Approved

---

## Lịch sử thay đổi

| Phiên bản | Ngày | Người thực hiện | Nội dung thay đổi |
|----------|------|----------------|------------------|
| 1.0 | DD/MM/YYYY | [Tên BA] | Tạo mới |

---

## 1. Tóm tắt điều hành

> *(3-5 dòng: Tên đối tác, mục đích tích hợp, phạm vi dữ liệu, loại tích hợp, môi trường, timeline dự kiến)*

**Bảng tóm tắt nhanh:**

| Thuộc tính | Giá trị |
|-----------|--------|
| Đối tác | [Tên] |
| Mục đích | [Mục đích nghiệp vụ] |
| Loại tích hợp | REST API / Message Queue / File / Hybrid |
| Môi trường hiện tại | Sandbox / Production |
| Số API endpoint | [N] |
| Thực thể thay đổi | [N thực thể thêm mới, M trường bổ sung] |
| Mức độ phức tạp | Thấp / Trung bình / Cao |

---

## 2. Dữ liệu đối tác cần & Mapping nội bộ
*[Bảng từ Bước 2 — đầy đủ trạng thái ✅/⚠️/❌]*

---

## 3. Chức năng cần thay đổi
*[Bảng từ Bước 3 — bao gồm cột Impact nội bộ]*

---

## 4. Quy trình tích hợp đề xuất
*[Nội dung 4 phần từ Bước 4]*

---

## 5. Sequence Diagram
*[Mermaid từ Bước 5 — có autonumber và Note over]*

---

## 6. Bảng Mapping API ↔ Sequence
*[Bảng từ Bước 5]*

---

## 7. Đặc tả Chi tiết API / Message / File
*[Đặc tả từng item từ Bước 6 — đầy đủ bảng request, response, ví dụ JSON, status codes]*

---

## 8. Non-Functional Requirements

| Thuộc tính | Yêu cầu | Ghi chú |
|-----------|--------|--------|
| Response time | ≤ [X]ms (p95) | |
| Availability | [X]% uptime | |
| Rate limit | [X] req/phút per API Key | |
| Timeout | [X] giây | |
| Retry policy | [X] lần, backoff [Y]s | |
| Data retention | Log lưu [X] ngày | |

---

## 9. Rủi ro & Phụ thuộc

| # | Rủi ro | Khả năng xảy ra | Tác động | Biện pháp giảm thiểu |
|---|--------|----------------|---------|---------------------|
| 1 | *(mô tả rủi ro)* | Cao / TB / Thấp | Cao / TB / Thấp | *(biện pháp)* |

**Phụ thuộc kỹ thuật:**
- [ ] [Team/hệ thống cần phối hợp]
- [ ] [API/service bên thứ ba cần sẵn sàng]

---

## 10. Điểm cần làm rõ với đối tác
*[Bảng từ Bước 7 — đầy đủ cột "Ảnh hưởng nếu không rõ"]*

---

## 11. Danh sách thay đổi thực thể dữ liệu
*[Phần A, B, C từ Bước 3A — đầy đủ cả 3 bảng]*

---

## 12. ERD nghiệp vụ mở rộng
*[Mermaid erDiagram từ Bước 5A — có annotation trên quan hệ]*

---

## 13. Giao diện mẫu chức năng nội bộ *(nếu có)*

> Tạo nếu luồng tích hợp phát sinh chức năng nội bộ cần UI thao tác (ví dụ: form cấu hình partner, màn hình quản lý API Key, dashboard theo dõi log tích hợp).

**File HTML mockup:** `docs-BA/Prototype/[TenDoiTac]_[TenChucNang]_mockup.html`

Yêu cầu mockup:
- Wireframe đơn giản, không cần pixel-perfect
- Có label rõ từng field
- Có trạng thái (active/inactive, enabled/disabled)
- Ghi chú tooltip hoặc placeholder cho trường nhạy cảm
- Màu sắc phân biệt: section header (#f0f0f0), action button (màu primary), warning/error (đỏ/vàng)
```

---

## ✅ BẮT BUỘC

1. Mỗi bước: hỏi câu hỏi khơi gợi tự động (nhóm: nghiệp vụ / dữ liệu / bảo mật / vận hành) → confirm → mới chuyển bước tiếp.
2. Ghi nhận câu hỏi khơi gợi nào **chưa có câu trả lời** để tổng hợp vào Bước 7.
3. Nếu ERD thiếu: tự suy luận, trình bày giả định rõ ràng, xác nhận với user, không chặn luồng.
4. Bước 4 (mô tả quy trình) PHẢI xong trước Bước 5 (sequence) — sequence phải bám đúng quy trình đã confirm.
5. Bước 5: sequence có `autonumber` + `Note over` phân nhóm + KHÔNG có Database object + PHẢI có bảng mapping API↔Sequence.
6. Bước 6: đặc tả theo thứ tự bảng mapping; response PHẢI map với dữ liệu đối tác cần (Bước 2); PHẢI có ví dụ JSON đầy đủ (request + response OK + error envelope).
7. Bước 3A: bắt buộc đủ 3 phần (A thêm mới, B bổ sung trường, C dataset chi tiết có cả tên DB lẫn tên API).
8. Bước 5A: ERD bắt buộc, phản ánh đúng thực thể ở Bước 3A, có annotation mô tả nghiệp vụ trên quan hệ.
9. Output file lưu tại `docs-BA/Analysis/`, đặt tên `[TenDoiTac]_Integration_Spec_v1.0.md`.
10. Output file đủ 13 mục, bao gồm: Lịch sử thay đổi, Tóm tắt điều hành, NFR, Rủi ro & Phụ thuộc.
11. Nếu có chức năng nội bộ cần UI thao tác: bắt buộc tạo file HTML mockup tại `docs-BA/Prototype/`.

## ❌ KHÔNG ĐƯỢC

1. Vẽ sequence trước khi có Bước 4 đã confirm.
2. Đặc tả API mà không có bảng mapping từ Bước 5.
3. Đưa Database object vào sequence diagram.
4. Confirm nhiều lần trong cùng một bước — chỉ confirm 1 lần ở cuối mỗi bước.
5. Bỏ bất kỳ mục nào trong 13 mục của file output.
6. Viết bằng tiếng Anh (toàn bộ output dùng tiếng Việt, trừ tên kỹ thuật như field name, endpoint, HTTP method).
7. Lưu file output ngoài thư mục `docs-BA/`.
8. Bỏ qua NFR, Rủi ro & Phụ thuộc, hoặc Lịch sử thay đổi trong file output.

---

## 📝 Ví dụ Output — Bước 4

**Phần 1 — Chuẩn bị đầu vào:**
Đối tác (hệ thống giao vận) cần chuẩn bị:
- API Key được cấp khi hoàn thành onboarding
- Danh sách `order_code` hoặc khoảng thời gian lấy đơn (from_date, to_date)
- Biết endpoint môi trường đang dùng (sandbox: `api-staging.example.com`, production: `api.example.com`)

**Phần 2 — Xác thực:**
Bước 1 — Gửi API Key: Đính kèm vào header `X-API-Key: [key]` trong mọi request, không cần bước đăng nhập riêng.
Bước 2 — Hệ thống xác thực: Kiểm tra key, định danh đối tác, kiểm tra phạm vi quyền theo partner scope.
Bước 3 — Từ chối: Key sai/hết hạn → HTTP 401 + error code `INVALID_API_KEY` → hướng dẫn liên hệ để cấp lại.

**Phần 3 — Luồng chính:**
Bước 1 — Lấy danh sách đơn (REST API):
  → Hành động: Đối tác gọi `GET /api/v1/orders?from_date=2026-01-01&to_date=2026-01-31&page=1&per_page=50`
  → Xử lý: Hệ thống lọc đơn thuộc partner scope, phân trang, trả danh sách
  → Kết quả: Danh sách `order_id` + meta pagination để dùng cho Bước 2
  → Điều kiện: Luôn thực hiện trước, lấy `order_id` cho bước tiếp theo

Bước 2 — Lấy chi tiết đơn (REST API):
  → Hành động: Đối tác gọi `GET /api/v1/orders/{order_id}` với từng `order_id` từ Bước 1
  → Xử lý: Validate `order_id` thuộc partner scope, trả chi tiết
  → Điều kiện: Chỉ gọi với `order_id` từ Bước 1; nếu 404 thì bỏ qua và tiếp tục

**Phần 4 — Xử lý lỗi:**
- 401 `INVALID_API_KEY`: Key sai/hết hạn → liên hệ admin để cấp lại
- 403 `FORBIDDEN`: Đơn không thuộc phạm vi đối tác → bỏ qua, xử lý đơn tiếp theo
- 404 `NOT_FOUND`: `order_id` không tồn tại → bỏ qua, ghi log
- 429 `RATE_LIMIT_EXCEEDED`: Vượt giới hạn → xem header `Retry-After`, chờ rồi retry
- 500 `SERVER_ERROR`: Lỗi hệ thống → retry sau 60s, tối đa 3 lần với exponential backoff; báo nếu kéo dài > 5 phút

---

## 📝 Ví dụ Output — Bước 6 (API Đặc tả)

#### API 1 — Lấy danh sách đơn hàng

| Thuộc tính | Giá trị |
|-----------|--------|
| Mục đích | Trả danh sách đơn hàng trong khoảng thời gian, phân theo đối tác |
| Method | GET |
| Endpoint | `/api/v1/orders` |
| Authentication | API Key (Header: `X-API-Key`) |
| Idempotency | Không áp dụng (GET) |

*Query Parameters:*

| Field | Type | Required | Default | Description | Example |
|-------|------|---------|---------|-------------|---------|
| from_date | string (ISO 8601) | Có | — | Ngày bắt đầu lọc | `2026-01-01` |
| to_date | string (ISO 8601) | Có | — | Ngày kết thúc lọc | `2026-01-31` |
| status | string | Không | all | Lọc theo trạng thái đơn | `confirmed`, `shipped`, `delivered` |
| page | integer | Không | 1 | Trang hiện tại | `1` |
| per_page | integer | Không | 20 | Số bản ghi mỗi trang (max 100) | `50` |

```json
// Response 200 OK
{
  "data": [
    {
      "orderId": "ORD-2026-001",
      "orderCode": "DH001",
      "status": "confirmed",
      "createdAt": "2026-01-15T08:30:00+07:00",
      "totalAmount": 250000
    }
  ],
  "meta": {
    "total": 150,
    "page": 1,
    "per_page": 20,
    "total_pages": 8
  }
}

// Response lỗi
{
  "error": {
    "code": "INVALID_DATE_RANGE",
    "message": "Khoảng thời gian không hợp lệ. from_date phải nhỏ hơn to_date.",
    "details": [
      { "field": "from_date", "issue": "must be before to_date" }
    ]
  }
}
```
