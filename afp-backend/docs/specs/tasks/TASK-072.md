# TASK-072: `PUT …/activities` nhận `isManuallyEdited` tuỳ chọn cho Hoàn tác
**Complexity**: XS · **Nhóm việc**: RD · **Estimate**: ~2h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-071 (file) — cùng thêm test vào `ItineraryOptimizationIT.java`, cùng PR travel-backend #111 · `itinerary-api.md` v0.11 §2.8, §2.10 (contract) — cùng PR spec với CR-010
**Parallel**: no — trùng `ItineraryOptimizationIT.java` và journal với TASK-071; làm nối tiếp trong cùng PR

> Viết 21/12/2026, tách từ TASK-071 sau review (Bình chốt 21/12/2026). Code đã có trong travel-backend PR #111; các commit mang nhãn `TASK-071` vì làm trước khi tách phiếu, giữ nguyên lịch sử.

## 1. Mục đích & Phạm vi
Hoàn tác sau khi áp dụng tối ưu (RD-65h) trả cả giờ lẫn cờ "đã sửa tay", để hoạt động không bị giữ ở lần tạo lại hay tối ưu sau.

**In-scope:** field tuỳ chọn `isManuallyEdited` ở `PUT …/activities`; quy tắc payload của App ở contract.

**Out-of-scope:** lưu lịch sử hoàn tác phía Backend; `POST …/optimizations` (TASK-071); màn App (phiếu App RD-65).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | FL-37 · FL-19 (một phần) · F-GD1-28, 30 | Hoàn tác của RD-65; cờ dùng khi tạo lại |
| BRD | FR-ATP-42 · FR-ATP-32 (một phần) · BRULE-ATP-15 | |
| PRD | AC-F30.1 | Hoạt động đã sửa tay giữ nguyên khi tạo lại |
| CR | CR-010 | DECISIONS 21/12/2026 |
| Contract | `itinerary-api.md` v0.11 §2.8, §2.10 | Additive |
| Design (consumer) | `afp-design/app/pages/rd-65-toi-uu-lich-trinh.md` | RD-65h |

## 3. Yêu cầu chức năng
- **FR-T072-1 — Cờ gửi lên.** Hoạt động có sẵn gửi `isManuallyEdited` ⇒ lưu đúng giá trị đó, kể cả khi chỉ cờ thay đổi. Vắng ⇒ tự tính như trước: đổi ngày, giờ hoặc địa điểm ⇒ `true`, còn lại giữ giá trị cũ.
- **FR-T072-2 — Hoạt động mới.** `id = null` ⇒ bỏ qua field, luôn là sửa tay.
- **FR-T072-3 — Sai kiểu.** Không phải `true`, `false` hoặc `null` ⇒ `400 COMMON_BAD_REQUEST`, không lưu gì.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App gửi theo luồng:

| Luồng | `isManuallyEdited` | `version` |
|---|---|---|
| Sửa lịch thường | Không gửi | `Itinerary.version` đang giữ |
| Áp dụng tối ưu | Không gửi | `baseVersion` |
| Hoàn tác | Giá trị trước khi áp dụng | Giá trị trả về từ lần Áp dụng |

## 5. Giao diện tích hợp & Dữ liệu
`PUT …/itinerary/activities`: thêm `…activities[].isManuallyEdited` (boolean, tuỳ chọn) theo `itinerary-api.md` §2.8. Response không đổi.

## 5b. Data model & Migration
n/a — cột `is_manually_edited` đã có.

## 6. Quy tắc nghiệp vụ & Biên
- Backend không phân biệt được Hoàn tác với sửa thường vì cả hai đều đổi giờ. App gửi `false` lúc sửa thường ⇒ mất dấu sửa tay, trái AC-F30.1; vì vậy App phải bỏ field ngoài luồng Hoàn tác.
- Áp dụng trả `version` 6, thiết bị khác lưu thành 7 ⇒ Hoàn tác vẫn gửi 6 và nhận `409`. Gửi ảnh chụp cũ với 7 sẽ ghi đè sửa đổi của thiết bị kia.

## 7. Xử lý lỗi
| error_code | HTTP | Khi nào | Hành động App |
|---|---|---|---|
| `COMMON_BAD_REQUEST` | 400 | `isManuallyEdited` sai kiểu | Lỗi lập trình phía App: màn lỗi chung MASTER §6 |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch đã bị sửa sau khi áp dụng | Tải lịch mới, kết thúc Hoàn tác, không gửi lại |

Lỗi khác của `PUT …/activities` giữ như §2.8. Không thêm mã lỗi.

## 8. NFR liên quan
- NFR-BE-10: `version` cũ trả `409`, không ghi đè.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN `PUT …/activities` gửi giờ cũ kèm `isManuallyEdited = false` sau khi áp dụng THE SYSTEM SHALL trả hoạt động về giờ cũ, `isManuallyEdited = false`, và không giữ nó khi tạo lại lịch trình.
- [ ] WHEN `PUT …/activities` vắng `isManuallyEdited` và hoạt động đổi giờ THE SYSTEM SHALL đặt `isManuallyEdited = true`.
- [ ] WHEN `isManuallyEdited` sai kiểu THE SYSTEM SHALL trả `400 COMMON_BAD_REQUEST` và không lưu gì.
- [ ] (App — nghiệm thu ở phiếu App RD-65) WHEN App sửa lịch thường hoặc Áp dụng THE SYSTEM SHALL không gửi `isManuallyEdited`, kể cả khi dựng body từ `GET`.
- [ ] (App — nghiệm thu ở phiếu App RD-65) WHEN người dùng bấm Hoàn tác THE SYSTEM SHALL gửi giờ và `isManuallyEdited` trước khi áp dụng, kèm `version` trả về từ lần Áp dụng.
- [ ] (App — nghiệm thu ở phiếu App RD-65) WHEN Hoàn tác nhận `409` THE SYSTEM SHALL tải lịch trình mới và kết thúc Hoàn tác, không gửi lại.

## 10. Test Cases
Giữ số TC-12, TC-13 từ TASK-071 vì tên test trong code đã dùng.

| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-12a | Unit `ActivityEditsTest` | Gửi `false` cùng giờ cũ; vắng cờ; chỉ đổi cờ; gửi đúng giá trị đang có | Lưu `false`; vẫn `true`; được lưu; không cập nhật |
| TC-12b | Unit `ActivityEditsTest` | Hoạt động mới gửi `false` | Bỏ qua cờ, tạo như thường (luôn là sửa tay) |
| TC-12c | Integration `ItineraryOptimizationIT` | Áp dụng → Hoàn tác kèm cờ cũ | Giờ và cờ như trước; không còn trong danh sách giữ khi tạo lại |
| TC-12d | Integration `ItineraryOptimizationIT` | Áp dụng → Hoàn tác vắng cờ | Vẫn bị giữ khi tạo lại |
| TC-13 | Integration `ItineraryOptimizationIT` | `isManuallyEdited` là `"abc"`, `"false"`, `0`, `{}` | `400 COMMON_BAD_REQUEST`, không lưu gì |

Eval: không gọi AI — không cần eval case (rule 07).
**Map TEST_PLAN:** SP-07

## 11. Giả định & Câu hỏi mở
Không có.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/common/api/json/StrictBoolean.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — sửa (thêm `isManuallyEdited`)
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — sửa (giá trị gửi lên thắng giá trị tự tính)
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityEditsTest.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryOptimizationIT.java` — sửa (TC-12, TC-13; file do TASK-071 tạo)
- `docs/progress/journal/2026-12-21-task-071-toi-uu-lich-trinh.md` — sửa
