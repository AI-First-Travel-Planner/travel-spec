---
version: v0.1
status: signed
provider: afp-backend
consumers: [afp-app]
---
# expense-api.md

> Contract cho **chi tiêu của chuyến**: ghi, sửa, xoá khoản chi, tổng theo ngày và theo nhóm, so với ngân sách chi tiêu. Chỉ ghi lại, không chuyển tiền.
> Phiếu: [CR-029](../cr/CR-029-chi-tieu-chuyen-di.md). Quy ước chung: [`_conventions.md`](./_conventions.md) v0.1. Vai trò: [`collab-api.md`](./collab-api.md) §1.2.

## 1. Phạm vi

| FR (RD) | Tên | Endpoint |
|---|---|---|
| FR-CD-54 | Chi tiêu | §2.1 → §2.5 |

- **Xem:** mọi thành viên có tài khoản. **Ghi, sửa, xoá:** Trưởng nhóm và Người sửa, kể cả khoản do người khác ghi (CQ-D17). Người xem nhận `403 TRIP_NOT_EDITOR`.
- **Ngân sách chi tiêu** là `spendingBudgetVnd` của chuyến ([`trip-api.md`](./trip-api.md) §2.5), riêng với `budgetVnd` là ngân sách để tạo lịch (CQ-D14). Vượt ngân sách không chặn ghi khoản chi.

### 1.1 Khác nháp RD

| Nháp RD | v0.1 | Lý do |
|---|---|---|
| `paidBy`, `split`, `settlement`, `payments` | Chưa có | Chia tiền làm phiếu sau, khi "đi cùng nhau" đã lên `main`. Thêm field, không đổi field cũ |
| `receiptUrl`, `receiptMediaId` | Chưa có | Cần loại ảnh `receipt` ở dịch vụ ảnh |
| `GET /expense/wallet` | Chưa có | Số tiền của tôi trong Ví cần phần chia. Khi làm, mỗi chuyến trong Ví có `spendingBudgetVnd` |
| `createdBy` luôn có | `null` khi người ghi đã xoá tài khoản | App hiện "Người dùng đã xoá" |

## 2. Endpoint

Tiền tố: `/api/app/v1/expense/trips/{tripId}`. Mọi endpoint cần `Authorization: Bearer`. Không phải thành viên: `404 TRIP_NOT_FOUND`.

### 2.1 `GET …/summary` — tổng chi và ngân sách

- **Response `200`:** `ExpenseSummary` (§3.1).

```json
{ "success": true, "data": {
  "tripId": "01900000-0000-7000-8000-0000000b0001", "totalSpentVnd": 2150000, "expenseCount": 6,
  "budget": { "spendingBudgetVnd": 5000000, "usedPercent": 43, "remainingVnd": 2850000, "threshold": "none" },
  "byDay": [ { "date": "2027-01-10", "spentVnd": 1200000 }, { "date": "2027-01-11", "spentVnd": 950000 } ],
  "byCategory": [ { "category": "food", "spentVnd": 1500000 }, { "category": "transport", "spentVnd": 650000 } ]
} }
```

### 2.2 `GET …/expenses` — danh sách khoản chi

| Query | Kiểu | Ràng buộc |
|---|---|---|
| `date` | `YYYY-MM-DD` | Lọc theo ngày chi |
| `category` | enum §3.3 | Lọc theo nhóm |
| `activityId` | UUIDv7 | Lọc khoản gắn hoạt động; hoạt động không còn trong lịch ⇒ rỗng |
| `limit`, `offset` | integer | 1–100 (mặc định 50), ≥ 0 |

- **Response `200`:** `Expense[]` (§3.2) kèm `pagination`, ngày mới nhất trước, cùng ngày thì ghi sau hiện trước.
- **Lỗi:** `422 EXPENSE_QUERY_INVALID` (fieldErrors tại tham số sai).

### 2.3 `POST …/expenses` — ghi khoản chi

- **Header:** `Idempotency-Key` bắt buộc.

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `amountVnd` | integer | ✔ | 1 → 10.000.000.000 (CQ-D16) |
| `category` | enum §3.3 | ✔ | |
| `description` | string \| null | — | ≤ 100 ký tự; trống ⇒ lưu tên nhóm |
| `date` | `YYYY-MM-DD` \| null | — | Trống ⇒ hôm nay theo `Asia/Ho_Chi_Minh` |
| `activityId` | UUIDv7 \| null | — | Hoạt động đang có trong lịch của chuyến |

```json
{ "amountVnd": 450000, "category": "food", "description": "Bữa tối", "date": "2027-01-10", "activityId": null }
```

- **Response `201`:** `ExpenseSaved` (§3.4). Gửi lại cùng key trả lại kết quả cũ, không ghi hai lần.
- **Lỗi:** `403 TRIP_NOT_EDITOR` · `422 EXPENSE_VALIDATION_FAILED` (fieldErrors) · `422 EXPENSE_ACTIVITY_INVALID` · `COMMON_IDEMPOTENCY_*`.

### 2.4 `PATCH …/expenses/{expenseId}` — sửa khoản chi

- **Content-Type:** `application/merge-patch+json`. `version` bắt buộc, cùng field nào của §2.3 muốn đổi. `description`, `date` gửi `null` ⇒ về mặc định; `activityId` gửi `null` ⇒ bỏ gắn. Đổi `category` mà không gửi `description`: mô tả đang là tên nhóm cũ thì đổi theo.
- **Response `200`:** `ExpenseSaved`, `version` tăng 1.
- **Lỗi:** như §2.3, thêm `404 EXPENSE_NOT_FOUND` · `409 EXPENSE_VERSION_CONFLICT` (`details.currentExpense`).

### 2.5 `DELETE …/expenses/{expenseId}` — xoá khoản chi

- **Response `200`:** `{ "id", "deletedAt", "summary": ExpenseSummary }`. Xoá hẳn. Gọi lại ⇒ `404`, App coi là đã xoá.
- **Lỗi:** `403 TRIP_NOT_EDITOR` · `404 EXPENSE_NOT_FOUND`.

## 3. Mô hình dữ liệu

### 3.1 `ExpenseSummary`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `tripId` | UUIDv7 | — | |
| `totalSpentVnd`, `expenseCount` | integer | — | Chưa ghi khoản nào ⇒ 0 |
| `budget` | object | ✔ | `null` khi chưa đặt ngân sách chi tiêu, không hiện 0 |
| `budget.usedPercent` | integer | — | Làm tròn xuống, có thể trên 100 |
| `budget.remainingVnd` | integer | — | Có thể âm |
| `budget.threshold` | enum | — | `none` · `reached_80` (từ 80% đến dưới 100%) · `exceeded_100` (từ 100%) |
| `byDay` | `{ date, spentVnd }[]` | — | Ngày có chi, tăng dần |
| `byCategory` | `{ category, spentVnd }[]` | — | Nhóm có chi, nhiều tiền trước |

### 3.2 `Expense`

| Field | Kiểu | Null | Ghi chú |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `amountVnd` | integer | — | |
| `category` | enum | — | §3.3 |
| `description` | string | — | Dữ liệu riêng của nhóm, không log |
| `date` | `YYYY-MM-DD` | — | |
| `activityId` | UUIDv7 | ✔ | Không gắn, hoặc hoạt động không còn trong lịch |
| `createdBy` | `{ accountId, displayName }` | ✔ | Người ghi đã xoá tài khoản ⇒ `null` |
| `createdAt` | ISO UTC | — | |
| `version` | integer | — | ≥ 1 |

### 3.3 `category`

`food` Ăn uống · `transport` Đi lại · `lodging` Chỗ ở · `tickets` Vé · `shopping` Mua sắm · `other` Khác (CQ-D15).

### 3.4 `ExpenseSaved`

`{ "expense": Expense, "summary": ExpenseSummary, "budgetAlert": { "crossed": "reached_80" | "exceeded_100" | null } }`. `crossed` khác `null` chỉ khi lần ghi này làm tổng chi vừa chạm ngưỡng cao hơn trước, để App báo đúng một lần.

## 4. Mã lỗi

| Code | HTTP | messageVi | messageEn |
|---|---|---|---|
| `EXPENSE_NOT_FOUND` | 404 | Không tìm thấy khoản chi này. | Expense not found. |
| `EXPENSE_VERSION_CONFLICT` | 409 | Khoản chi vừa được người khác sửa. | The expense was changed by someone else. |
| `EXPENSE_VALIDATION_FAILED` | 422 (fieldErrors) | Khoản chi chưa hợp lệ. | The expense is invalid. |
| `EXPENSE_QUERY_INVALID` | 422 (fieldErrors) | Bộ lọc chưa hợp lệ. | Invalid filter. |
| `EXPENSE_ACTIVITY_INVALID` | 422 | Hoạt động này không còn trong lịch. | This activity is no longer in the itinerary. |

## 5. Mock

Không có dịch vụ ngoài, chạy như thật ở mọi môi trường.

## 6. Changelog

| Phiên bản | Ngày | Thay đổi | CASC-E |
|---|---|---|---|
| v0.1 | 31/12/2026 | Khởi tạo: tổng hợp, danh sách, ghi, sửa, xoá khoản chi (CR-029, TASK-219). Bình chọn 31/12/2026; Sang đồng ý 31/12/2026 (Bình báo lại) | CASC-E-066 |
