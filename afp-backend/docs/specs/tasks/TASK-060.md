# TASK-060: Chép chuyến được chia sẻ
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (15/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-054 (blocks) — `SharedTripAccess`, `SharedTripMapper`, `SharedItineraryReader`, `TripDirectory` · `trip-api.md` §2 (tạo chuyến) · `community-api.md` v0.1.1 §2.9 (`COMMUNITY_COPY_NO_ITINERARY`, PR này)
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-054, TASK-055, TASK-057, TASK-061, TASK-062, TASK-064) · `SharedTripMapper.java` (TASK-054, TASK-057, TASK-059, TASK-062); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-060`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Người xem chép phần lịch mình được xem thành chuyến mới của mình, với ngày đi và ngân sách mới.

**In-scope:**
- `POST /community/shared-trips/{sharedTripId}/copies` (§2.9).
- `ItineraryCopier` (module `itinerary`); bảng `community_trip_copy`; `copiedTripId` trong `SharedTripMapper`.

**Out-of-scope:**
- Nhờ AI chỉnh chuyến được chia sẻ (AC-KP-64.3).
- Chép gợi ý chưa xếp giờ, lưu trú, ăn uống, ghi chú, thành viên, chi tiêu (ngoài phần người xem thấy, R-08.7).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-64 (chép) · R-08.5, R-08.7 · RD-31 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-55 | v2.0 §3.I |
| NFR | NFR-BE-17, NFR-BE-18 |  |
| Contract | `community-api.md` v0.1.1 §2.9, §3.4 (`copiedTripId`), §4 · `trip-api.md` §2 · `itinerary-api.md` §3 (`sourceOptionKind` chỉ `valid`, `alternative`) |  |
| Design (consumer) | RD-10, RD-31 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 15/20 |  |

## 3. Yêu cầu chức năng
- **FR-T060-1 — Kiểm.** `Idempotency-Key` bắt buộc. Không xem được ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`. Chuyến của mình ⇒ `422 COMMUNITY_COPY_OWN_TRIP`. Đã chép (dòng `community_trip_copy` còn) ⇒ `200 { tripId, isNew: false }`, bỏ qua body. Chuyến không còn lịch ⇒ `409 COMMUNITY_COPY_NO_ITINERARY`.
- **FR-T060-2 — Tạo chuyến.** `startDate`, `budgetVnd` bắt buộc; `travelerCount` vắng ⇒ của chuyến gốc. `TripService.create`: điểm đến theo thứ tự gốc, `endDate = startDate + dayCount − 1`; field khác vắng như tạo chuyến không có chúng. Lỗi hợp lệ trả nguyên lỗi `trip-api.md` §2.
- **FR-T060-3 — Chép lịch.** `ItineraryCopier.copy(newTripId, startDate, days)` nhận đúng dữ liệu của `SharedTrip.itinerary` (đọc qua `SharedItineraryReader`): ngày thứ i → `startDate + i − 1`, cùng điểm đến, cờ liên tỉnh; hoạt động cùng nơi, giờ, `is_pinned = false`, `is_manually_edited = false`. Gợi ý chưa xếp giờ, lưu trú, ăn uống = mảng rỗng. `version = 1`, `source_option_kind = valid`, `source_option_id = sharedTripId`. Chặng tính lại bằng `ItineraryLegRecalculator`.
- **FR-T060-4 — Ghi nhận.** Cùng giao dịch: chèn `community_trip_copy`. Chuyến mới `private`. `201 { tripId, isNew: true }`. `SharedTripMapper` điền `copiedTripId` cho người gọi.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-10, RD-31. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** không áp.
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `POST /api/app/v1/community/shared-trips/{sharedTripId}/copies` | `Idempotency-Key` · `startDate` `YYYY-MM-DD` ✔ · `budgetVnd` int ✔ · `travelerCount` int? | `201`/`200 { tripId, isNew }` |


## 5b. Data model & Migration
**Module sở hữu:** `community`. `V28__community_trip_copy.sql`. Không đổi bảng `itinerary` (giữ `ck_itinerary_source_option_kind`).

| Bảng | Cột | Ràng buộc |
|---|---|---|
| `community_trip_copy` | `account_id` → `account(id) ON DELETE CASCADE` · `shared_trip_id` → `community_shared_trip(id) ON DELETE CASCADE` · `trip_id` → `trip(id) ON DELETE CASCADE` · `created_at timestamptz NOT NULL` | `PK (account_id, shared_trip_id)` · `UNIQUE (trip_id)` |
- Nguồn bản chép lưu ở `community_trip_copy`, không lộ qua `itinerary-api.md` (lịch chép đọc như lịch tự tạo, `sourceOptionKind = valid`).
- Xoá chuyến gốc ⇒ xoá bản ghi chép, giữ chuyến đã chép. Xoá chuyến đã chép ⇒ chép lại được.

## 6. Quy tắc nghiệp vụ & Biên
- Hai `POST` song song khác key: `PK (account_id, shared_trip_id)` chặn trùng; request thua rollback chuyến vừa tạo, đọc lại và trả `200`.
- Đã chép trước đó, nay nguồn mất lịch ⇒ vẫn `200` chuyến đã chép.
- Chuyến chép không có gợi ý lưu trú ⇒ chi phí lưu trú `unknown`, `isIncomplete = true` theo quy tắc chi phí hiện có.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không xem được |
| `COMMUNITY_COPY_NO_ITINERARY` | 409 | Chuyến này chưa có lịch trình để chép. | This trip has no itinerary to copy. | Nguồn không còn lịch, chép mới |
| `COMMUNITY_COPY_OWN_TRIP` | 422 | Đây là chuyến của bạn. | This is your own trip. | Chuyến của mình |
| `TRIP_VALIDATION_FAILED` | 422 | (chung) | (chung) | Ngày, ngân sách sai (`trip-api.md` §2.2); `details.fieldErrors` mang mã trường, ví dụ `startDate: TRIP_START_DATE_IN_PAST` |
| `COMMON_IDEMPOTENCY_*` | (chung) | (chung) | (chung) | POST có `Idempotency-Key` |

## 8. NFR liên quan
- p95 ≤ 3 giây với chuyến 5 ngày (tính lại chặng như sửa tay, TASK-033).
- NFR-BE-17: không chép phần ngoài `SharedTrip.itinerary`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chép chuyến được chia sẻ với ngày đi, ngân sách hợp lệ THE SYSTEM SHALL tạo chuyến riêng tư mới cùng điểm đến, số ngày, hoạt động, giờ, ngày 1 bằng `startDate`.
- [ ] WHEN người dùng chép THE SYSTEM SHALL không chép gợi ý chưa xếp giờ, lưu trú, ăn uống và trả lịch mới có `sourceOptionKind = valid`.
- [ ] WHEN người dùng chép lại chuyến đã chép THE SYSTEM SHALL trả `200` chuyến đã chép, không tạo chuyến mới.
- [ ] WHEN chuyến nguồn không còn lịch trình và người dùng chưa chép THE SYSTEM SHALL trả `409 COMMUNITY_COPY_NO_ITINERARY`.
- [ ] WHEN người dùng chép chuyến của mình THE SYSTEM SHALL trả `422 COMMUNITY_COPY_OWN_TRIP`.
- [ ] WHEN `startDate` trước hôm nay THE SYSTEM SHALL trả `422 TRIP_VALIDATION_FAILED` có `fieldErrors.startDate = TRIP_START_DATE_IN_PAST` và không tạo chuyến.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `TripCopyIT` | B chép `…c0001`, `startDate` mai, `budgetVnd` 8 000 000 | `201 isNew = true`; chuyến B cùng điểm đến, số ngày, giờ; ngày 1 = `startDate`; chặng có giá trị; chia sẻ `private` |
| TC-02 | Integration `TripCopyIT` | `GET /trips/{new}/itinerary` sau TC-01 | `sourceOptionKind = valid`; `unscheduledSuggestions`, `lodgingOptions`, mọi `diningOptions` rỗng |
| TC-03 | Integration `TripCopyIT` | Chép lại với key khác | `200 isNew = false`, cùng `tripId` |
| TC-04 | Integration `TripCopyIT` | `…c0003` (bỏ lịch) chưa chép; chép rồi nguồn bỏ lịch, chép lại | `409 COMMUNITY_COPY_NO_ITINERARY`; `200 isNew = false` |
| TC-05 | Integration `TripCopyIT` | Chép chuyến của mình; chuyến `link` chưa mở link | `422 COMMUNITY_COPY_OWN_TRIP`; `404` |
| TC-06 | Integration `TripCopyIT` | `startDate` hôm qua; `budgetVnd` thiếu | Cả hai `422 TRIP_VALIDATION_FAILED`; `fieldErrors` lần lượt có `startDate: TRIP_START_DATE_IN_PAST` và lỗi `budgetVnd`; không có chuyến mới |
| TC-07 | Integration `TripCopyIT` | Xoá tài khoản B đã chép chuyến | Chuyến đã chép và dòng `community_trip_copy` của B không còn; chuyến gốc của A giữ nguyên |
| TC-08 | Integration `TripCopyIT` | `travelerCount` vắng | Lấy của chuyến gốc |
| TC-09 | Integration `TripCopyIT` | `GET /shared-trips/{id}` sau khi chép | `copiedTripId` = chuyến đã chép |
| TC-10 | Integration `TripCopyIT` | A xoá chuyến gốc; B xoá chuyến đã chép rồi chép lại (nguồn khác) | Chuyến B còn; `201 isNew = true` |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- ⏳ `travelerCount` vắng ⇒ lấy của chuyến gốc: contract §2.9 không nói; tạm chọn vì chuyến gốc có sẵn số người hợp lệ (đường khác: bắt buộc gửi, vắng ⇒ `422`). Đổi thì bổ sung contract.
- Sở thích, phương tiện, giờ đi, giờ về của chuyến mới để mặc định: suy luận, contract không nói.

## 12. Files to Create/Modify
- src/main/resources/db/migration/V28__community_trip_copy.sql — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryCopier.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/TripCopyController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/TripCopyRequest.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/TripCopyService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — sửa
- src/main/java/com/aitravelplanner/community/persistence/TripCopyRepository.java — tạo mới
- src/test/java/com/aitravelplanner/community/TripCopyIT.java — tạo mới
