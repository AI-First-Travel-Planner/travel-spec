# TASK-051: Chép chuyến được chia sẻ thành chuyến của mình
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (6/8) — xem danh sách ở TASK-047
**Dependencies**: TASK-048 (blocks) — `SharedTripAccess`, `SharedTripMapper`, `TripDirectory`, `SharedItineraryReader` · `community-api.md` v0.1 (đã merge) · `trip-api.md` §2 (kiểm hợp lệ tạo chuyến)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain (`ApiPaths.java`, `ErrorCode.java`, `SharedTripMapper.java`)

> Viết 17/12/2026, tách từ bản đầu của TASK-047 theo yêu cầu của Bình.

## 1. Mục đích & Phạm vi
Người xem chép nguyên lịch một chuyến được chia sẻ thành chuyến mới của mình, với ngày đi và ngân sách mới (App hỏi trước khi gọi).

**In-scope** (`community-api.md` v0.1 §2.9):
- `POST /community/shared-trips/{sharedTripId}/copies`.
- `ItineraryCopier` (module `itinerary`): chép ngày, hoạt động, gợi ý; tính lại chặng.
- Điền `copiedTripId` trong `SharedTripMapper`.

**Out-of-scope:** nhờ AI chỉnh chuyến được chia sẻ (AC-KP-64.3) · chép ghi chú, việc cần làm, thành viên, chi tiêu (không thuộc lịch, R-08.7).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-64 (chép) · R-08.5, R-08.7 · RD-10, RD-31 | |
| CR | CR-007 §5 (chép chuyến hỏi ngày và ngân sách mới) | |
| Contract | `community-api.md` v0.1 §2 (quyền), §2.9, §3.4 (`copiedTripId`), §3.13, §4 · `trip-api.md` §2 · `itinerary-api.md` §3 | |
| Design (consumer) | RD-10 (nút Chép, "Mở chuyến đã chép"), RD-31 (hỏi ngày, ngân sách) | |
| Chain | CH-046-community 6/8 | |

## 3. Yêu cầu chức năng
- **FR-T051-1 — Kiểm.** `Idempotency-Key` bắt buộc. Không xem được (`SharedTripAccess`) ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`. Chuyến của mình ⇒ `422 COMMUNITY_COPY_OWN_TRIP`. Đã chép (dòng `community_trip_copy` của người gọi còn) ⇒ `200 { tripId, isNew: false }`, bỏ qua body.
- **FR-T051-2 — Tạo chuyến.** `startDate` (`YYYY-MM-DD`) và `budgetVnd` bắt buộc, `travelerCount` không bắt buộc (vắng ⇒ của chuyến gốc). Gọi `TripService.create` với điểm đến theo thứ tự gốc, `startDate`, `endDate = startDate + dayCount − 1`, `budgetVnd`, `travelerCount`; các field khác vắng như tạo chuyến không có chúng. Lỗi hợp lệ trả nguyên lỗi của `trip-api.md` §2 (`422 TRIP_VALIDATION_FAILED` + `fieldErrors`, `TRIP_START_DATE_IN_PAST`).
- **FR-T051-3 — Chép lịch.** `ItineraryCopier.copy(sourceTripId, newTripId, startDate, sharedTripId)` trong cùng giao dịch: ngày thứ i → `startDate + i − 1`, cùng điểm đến, cùng cờ ngày liên tỉnh; hoạt động cùng nơi, cùng giờ, `is_pinned = false`, `is_manually_edited = false`; chép gợi ý chưa xếp giờ, lưu trú, ăn uống; `version = 1`, `source_option_kind = 'copy'`, `source_option_id = sharedTripId`; chặng tính lại bằng `ItineraryLegRecalculator` cho mọi ngày. Chi phí tính khi đọc như mọi lịch.
- **FR-T051-4 — Ghi nhận.** Chèn `community_trip_copy (account_id, shared_trip_id, trip_id)`. Chuyến mới `private` (không có dòng chia sẻ). `201 { tripId, isNew: true }`. `SharedTripMapper` điền `copiedTripId` cho người gọi.

## 4. Giao diện & Trạng thái
App RD-10: đã chép ⇒ nút "Mở chuyến đã chép" theo `copiedTripId`; `showDates = true` ⇒ App điền sẵn ngày gốc nếu chưa qua.

## 5. Giao diện tích hợp & Dữ liệu
| Endpoint | Request | Response |
|---|---|---|
| `POST /api/app/v1/community/shared-trips/{sharedTripId}/copies` | `Idempotency-Key` · `startDate` `YYYY-MM-DD` ✔ · `budgetVnd` int ✔ · `travelerCount` int? | `201`/`200 { tripId, isNew }` |

## 5b. Data model & Migration
`V23__community_trip_copy.sql` (số theo `main` lúc làm), hai phần:
- Module `community`: bảng `community_trip_copy` — `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `trip_id` → `trip(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` · `PK (account_id, shared_trip_id)` · `UNIQUE (trip_id)`.
- Module `itinerary`: nới `ck_itinerary_source_option_kind` thêm `'copy'` (`DROP CONSTRAINT` + `ADD CONSTRAINT … CHECK (source_option_kind IN ('valid','alternative','copy'))`).
- Xoá chuyến gốc ⇒ xoá bản ghi chép, giữ chuyến đã chép. Xoá chuyến đã chép ⇒ xoá bản ghi, chép lại được.

## 6. Quy tắc nghiệp vụ & Biên
- Hai `POST` song song khác key cùng người: `PK (account_id, shared_trip_id)` chặn bản trùng; request thua rollback chuyến vừa tạo, đọc lại và trả `200` với chuyến đã chép.
- Cùng `Idempotency-Key` ⇒ response cũ (`@Idempotent`).
- Chỉ chép lịch: không mang ghi chú, việc cần làm, thành viên, chi tiêu của chủ (R-08.7).
- Nơi trong lịch gốc đã ngừng dùng: vẫn chép; cảnh báo theo quy tắc đọc lịch hiện có.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không xem được; xem §11 |
| `COMMUNITY_COPY_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | |
| `TRIP_VALIDATION_FAILED`, `TRIP_START_DATE_IN_PAST` | 422 | (theo `trip-api.md`) | | FR-T051-2 |
| `COMMON_IDEMPOTENCY_*` | (chung) | | | |

## 8. NFR liên quan
- Chép và tính lại chặng trong một request; p95 ≤ 3 giây với chuyến 5 ngày (chặng dùng nhà cung cấp tuyến như sửa tay, TASK-033).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chép một chuyến được chia sẻ với ngày đi và ngân sách hợp lệ THE SYSTEM SHALL tạo chuyến riêng tư mới cùng điểm đến, số ngày, hoạt động và giờ, ngày 1 bằng `startDate`.
- [ ] WHEN người dùng chép lại chuyến đã chép THE SYSTEM SHALL trả `200` chuyến đã chép và không tạo chuyến mới.
- [ ] WHEN người dùng chép chuyến của mình THE SYSTEM SHALL trả `422 COMMUNITY_COPY_OWN_TRIP`.
- [ ] WHEN `startDate` trước hôm nay THE SYSTEM SHALL trả lỗi như tạo chuyến và không tạo chuyến.
- [ ] WHEN chủ xoá chuyến gốc THE SYSTEM SHALL giữ chuyến người khác đã chép.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripCopyIT` | B chép `…c0001` `startDate` = mai, `budgetVnd` 8 000 000 | `201 isNew = true`; chuyến của B cùng điểm đến, số ngày, giờ hoạt động; ngày 1 = `startDate`; chặng có giá trị; `GET /share` chuyến mới `private` |
| TC-02 | Integration `TripCopyIT` | Chép lại với key khác | `200 isNew = false`, cùng `tripId` |
| TC-03 | Integration `TripCopyIT` | Chép chuyến của mình; chuyến `link` chưa mở link | `422 COMMUNITY_COPY_OWN_TRIP`; `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` |
| TC-04 | Integration `TripCopyIT` | `startDate` hôm qua; `budgetVnd` thiếu | `422 TRIP_START_DATE_IN_PAST`; `422 TRIP_VALIDATION_FAILED` (`budgetVnd`); không có chuyến mới |
| TC-05 | Integration `TripCopyIT` | `travelerCount` vắng | Chuyến mới có `travelerCount` của chuyến gốc |
| TC-06 | Integration `TripCopyIT` | `GET /shared-trips/{id}` sau khi chép | `copiedTripId` = chuyến đã chép |
| TC-07 | Integration `TripCopyIT` | A xoá chuyến gốc | Chuyến của B còn; bản ghi chép không còn |
| TC-08 | Integration `TripCopyIT` | B xoá chuyến đã chép rồi chép lại | `201 isNew = true` |
| TC-09 | Integration `FlywayMigrationVersionsTest` | Chạy migration từ đầu | Xanh |

## 11. Giả định & Câu hỏi mở
- ⏳ quyết-định-tạm — chép chuyến không còn lịch (`itinerary = null`): contract không có mã riêng. Tạm trả `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`; App ẩn nút Chép khi `itinerary = null`. Đường khác: thêm mã mới ở `community-api.md` v0.1.1 (CASC-E).
- `source_option_kind = 'copy'` không ra response của `itinerary-api.md` (kiểm lúc làm; nếu ra thì dừng, hỏi vì đổi contract).
- Sở thích, phương tiện, giờ đi, giờ về của chuyến mới để mặc định: suy luận, contract không nói.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V23__community_trip_copy.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryCopier.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/TripCopyController.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripCopyService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa (`copiedTripId`)
- src/main/java/com/aitravelplanner/community/persistence/TripCopyRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/TripCopyIT.java — tạo mới
