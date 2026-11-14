# TASK-004: Hồ sơ du lịch — `GET` / `PUT /account/me/travel-profile`
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-003 (blocks) — cần bảng `account`, guard `ACCOUNT_NOT_REGISTERED`, `@CurrentAccount`
**Parallel**: no — sửa `ErrorCode`, `ApiPaths`, `TestData` của TASK-002/003

## 1. Mục đích & Phạm vi
Người dùng đọc và lưu hồ sơ du lịch (mọi trường tuỳ chọn). Hồ sơ là nguồn giá trị hiệu lực cho bước phân tích yêu cầu (FR-BE-20) khi chuyến đi bỏ trống. Không phụ thuộc ADR-E06.

**In-scope:**
- Migration `V4__travel_profile.sql` (một dòng mỗi tài khoản, FK `ON DELETE CASCADE`).
- `GET /api/app/v1/account/me/travel-profile` (§2.7): chưa từng lưu ⇒ mọi trường `null`, `updatedAt = null`.
- `PUT /api/app/v1/account/me/travel-profile` (§2.8): thay toàn bộ, field vắng hoặc `null` = trống.
- Bộ kiểm hồ sơ là hàm thuần, trả **mọi** lỗi trường cùng lúc (`422 ACCOUNT_PROFILE_INVALID` + `fieldErrors`).
- Enum dùng chung GĐ1 (§3.3): `Interest`, `TravelStyle`, `TransportMode` trong `common.domain` để module `trip` dùng lại.

**Out-of-scope:**
- Dùng hồ sơ để tính giá trị hiệu lực (FR-BE-20) → task Luồng AI.
- Giới hạn tần suất (OQ-16).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-07 · FL-02 | |
| BRD | FR-ATP-04, 05 · BRULE-ATP-27, 32 | |
| PRD hệ | FR-BE-07 (AC-BE-07.1 → 07.6) · R-03 | |
| ADR | ADR-E02 (Accepted) | Không phụ thuộc ADR-E06 |
| Contract | `account-api.md` v0.2 §2.7, §2.8, §3.2, §3.3, §3.4, §4.2, §5 | |
| Design (consumer) | `afp-design/app/pages/profile-travel.md` | Xem §11 về `preferredTransport` |

## 3. Yêu cầu chức năng
- **FR-T004-1** — `GET` trả `TravelProfile` của tài khoản trong token; chưa có dòng ⇒ 6 trường đều `null`.
- **FR-T004-2** — `PUT` ghi đè toàn bộ hồ sơ bằng body; trả hồ sơ đã lưu kèm `updatedAt`.
- **FR-T004-3** — Body có lỗi ⇒ không ghi gì, trả mọi lỗi trường trong một response.
- **FR-T004-4** — Mã tài khoản lấy từ `@CurrentAccount` (R-03); không có đường đọc hồ sơ người khác.

## 4. Giao diện & Trạng thái
n/a — App cần phân biệt: `200` hồ sơ (có thể toàn `null`) · `422` lỗi tại trường · `403 ACCOUNT_NOT_REGISTERED` · `401 AUTH_*`.

## 5. Giao diện tích hợp & Dữ liệu
**`TravelProfile`** (§3.2) — request `PUT` không có `updatedAt`:

| Field | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| `age` | integer | ✔ | ⏳ 18–120 (CQ-AC-05, đường 1) |
| `interests` | `Interest[]` | ✔ | Khi có: 1–8 phần tử, giá trị §3.3; `[]` không hợp lệ |
| `travelStyle` | `TravelStyle` | ✔ | `budget` · `balanced` · `comfort` |
| `usualBudgetVnd` | integer | ✔ | > 0 |
| `preferredTransport` | `TransportMode` | ✔ | Một giá trị §3.3 |
| `updatedAt` | ISO UTC | ✔ | Chỉ trong response |

`Interest`: `food` · `nature` · `beach` · `culture_history` · `shopping` · `entertainment` · `photography` · `relaxation`.
`TransportMode`: `plane` · `train` · `coach` · `private_car` · `walking` · `motorbike` · `taxi_ride_hailing`.

Mock (§5): `PUT` với `usualBudgetVnd = 0` ⇒ `422 ACCOUNT_PROFILE_INVALID` + `ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE` — hành vi thật, không cần nhánh mock riêng.

## 5b. Data model & Migration
`V4__travel_profile.sql`:

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `account_id` | `uuid` | PK, FK → `account.id` `ON DELETE CASCADE` |
| `age` | `integer` | NULL |
| `interests` | `varchar(32)[]` | NULL; CHECK `cardinality ≥ 1` khi có |
| `travel_style` | `varchar(16)` | NULL |
| `usual_budget_vnd` | `bigint` | NULL; CHECK `> 0` khi có |
| `preferred_transport` | `varchar(32)` | NULL |
| `updated_at` | `timestamptz` | NOT NULL |

Khoảng tuổi và danh sách enum chỉ kiểm ở code (khoảng tuổi còn ⏳, đổi không cần migration).

## 6. Quy tắc nghiệp vụ & Biên
- Thứ tự: token (TASK-002) → có tài khoản (TASK-003) → bộ kiểm → ghi.
- Enum nhận dạng chuỗi để báo đúng `ACCOUNT_PROFILE_ENUM_INVALID` tại trường (Jackson parse enum lỗi sẽ thành `400`, không đúng contract). Sai kiểu JSON (vd `age: "abc"`) ⇒ `400 COMMON_BAD_REQUEST`.
- `interests` trùng giá trị ⇒ giữ lần xuất hiện đầu, bỏ phần trùng (⏳ §11); kiểm 1–8 sau khi bỏ trùng.
- Đường dẫn lỗi trong mảng: `interests[1]`.
- Hai `PUT` đồng thời cho cùng tài khoản ⇒ lần sau thắng; không lỗi 500 (bắt vi phạm PK khi cùng chèn, thử lại một lần).
- Không log nội dung hồ sơ (`age` là PII theo design).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `ACCOUNT_PROFILE_INVALID` | 422 | Hồ sơ có trường chưa hợp lệ. | Some profile fields are invalid. | Kèm `fieldErrors`, không ghi |
| `ACCOUNT_PROFILE_AGE_OUT_OF_RANGE` | 422 (fieldError) | Tuổi chưa hợp lệ. | Invalid age. | |
| `ACCOUNT_PROFILE_BUDGET_NOT_POSITIVE` | 422 (fieldError) | Ngân sách phải lớn hơn 0. | Budget must be greater than 0. | |
| `ACCOUNT_PROFILE_ENUM_INVALID` | 422 (fieldError) | Giá trị không có trong danh sách. | Value is not in the allowed list. | |
| `ACCOUNT_PROFILE_LIST_EMPTY` | 422 (fieldError) | Danh sách trống — để trống thì bỏ chọn tất cả. | Empty list — send null to clear. | |
| `COMMON_BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. | Malformed request. | JSON hỏng, sai kiểu |
| `ACCOUNT_NOT_REGISTERED` · `AUTH_*` | 403 · 401 | (TASK-002/003) | | |

## 8. NFR liên quan
- NFR-ATP-10: p95 < 2 giây — một truy vấn theo khoá chính.
- NFR-GD1-03 / R-03: chỉ đọc/ghi hồ sơ của chính mình.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tài khoản chưa từng lưu hồ sơ gọi `GET` THE SYSTEM SHALL trả `200` với 6 trường `null` (AC-BE-07.1).
- [ ] WHEN `PUT` hồ sơ hợp lệ THE SYSTEM SHALL trả `200` hồ sơ đã lưu có `updatedAt`, và `GET` sau đó trả đúng các giá trị đó (AC-BE-07.2).
- [ ] WHEN `PUT` vắng một trường hoặc gửi `null` THE SYSTEM SHALL lưu trường đó thành `null` (AC-BE-07.3).
- [ ] WHEN `usualBudgetVnd ≤ 0`, `interests = []` hoặc giá trị enum ngoài danh sách THE SYSTEM SHALL trả `422 ACCOUNT_PROFILE_INVALID` với fieldError tương ứng và không đổi hồ sơ đã lưu (AC-BE-07.4).
- [ ] WHEN `age` ngoài 18–120 THE SYSTEM SHALL trả fieldError `ACCOUNT_PROFILE_AGE_OUT_OF_RANGE` (AC-BE-07.5).
- [ ] WHEN body có nhiều trường sai THE SYSTEM SHALL trả mọi lỗi trong cùng một response.
- [ ] WHEN người dùng A đã lưu hồ sơ và người dùng B gọi `GET` THE SYSTEM SHALL trả hồ sơ của B, không lộ dữ liệu của A (R-03).
- [ ] WHEN `PUT` hồ sơ THE SYSTEM SHALL không đổi bản ghi `account` (AC-BE-07.6, phần kiểm được trước khi có module trip).
- [ ] WHEN token hợp lệ nhưng chưa có tài khoản ATP THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED`.

## 10. Test Cases (≥3)
- [ ] Write test: `TravelProfileValidatorTest` (unit) — hồ sơ toàn `null` hợp lệ; từng lỗi đúng mã và đường dẫn (`usualBudgetVnd`, `interests`, `interests[1]`, `travelStyle`, `preferredTransport`, `age`); biên tuổi 17/18/120/121; nhiều lỗi cùng lúc; bỏ trùng `interests`.
- [ ] Write test: `TravelProfileIT` — `GET` trống; `PUT` rồi `GET` khớp; `PUT` thiếu trường ⇒ trường đó `null`; `PUT` sai ⇒ 422 và hồ sơ cũ còn nguyên; R-03 giữa `user-a` và `user-b`; `mock:google-new` ⇒ 403; không token ⇒ 401; JSON sai kiểu ⇒ 400; `account.updated_at` không đổi.

**Map TEST_PLAN:** (c) "Người dùng A không đọc được dữ liệu của B".

## 11. Giả định & Câu hỏi mở
- **CQ-AC-05** (khoảng tuổi) còn mở — dùng đường 1 của contract (18–120), hằng số trong bộ kiểm, đổi không cần migration.
- **`interests` trùng:** contract ghi "không trùng" nhưng không có mã lỗi riêng. Không tự chế mã (rule 09) ⇒ bỏ phần trùng. ⏳ Đề xuất bổ sung vào contract ở bump kế: hoặc giữ cách bỏ trùng, hoặc thêm `ACCOUNT_PROFILE_LIST_DUPLICATE`.
- **`preferredTransport`:** design `profile-travel.md` ghi "chọn nhiều — tạm, DQ-05", contract §3.2 ghi **một giá trị**. Contract thắng design ở API ⇒ code theo một giá trị; báo Mobile TL để màn hồ sơ khớp contract.
- Enum §3.3 đặt ở `com.aitravelplanner.common.domain` (package mới, ghi vào rule 03 cùng PR với TASK-002/003).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V4__travel_profile.sql` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (thêm 5 mã `ACCOUNT_PROFILE_*` — §4.2)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa (thêm `ACCOUNT_TRAVEL_PROFILE`)
- `src/main/java/com/aitravelplanner/common/domain/Interest.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/domain/TravelStyle.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/domain/TransportMode.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/domain/TravelProfile.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/TravelProfileValidator.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/application/TravelProfileService.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/TravelProfileEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/persistence/TravelProfileRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/TravelProfileController.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/TravelProfileRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/account/api/dto/TravelProfileResponse.java` — tạo mới
- `docs/progress/journal/2026-11-05-task-004-travel-profile.md` — tạo mới
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa (dọn `travel_profile`)
- `src/test/java/com/aitravelplanner/account/application/TravelProfileValidatorTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/account/api/TravelProfileIT.java` — tạo mới
