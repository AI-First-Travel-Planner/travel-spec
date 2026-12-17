# TASK-054: Xem chuyến được chia sẻ và quyền xem chung
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (9/20) — danh sách đủ ở TASK-046 §2
**Dependencies**: TASK-052 (blocks) — `community_shared_trip`, `community_link_access` · TASK-050 (blocks) — quy tắc hồ sơ riêng tư · TASK-049 (blocks) — `ReportTarget`
**Parallel**: không song song trong chain — chung tệp `ApiPaths.java` (mọi phiếu chain) · `ErrorCode.java` (TASK-046, TASK-047, TASK-048, TASK-049, TASK-051, TASK-052, TASK-055, TASK-057, TASK-060, TASK-061, TASK-062, TASK-064) · `SharedTripMapper.java` (TASK-057, TASK-059, TASK-060, TASK-062) · `SharedTripRepository.java` (TASK-052, TASK-053) · `TripDirectory.java` (TASK-056); làm tuần tự theo số chain. Ngoài chain (phiếu đã merge): `ApiPaths.java` (TASK-035, TASK-044, TASK-045) · `ErrorCode.java` (TASK-035, TASK-044, TASK-045). Bằng chứng: `bash .claude/skills/_shared/task-collision.sh "Hoàn thiện" TASK-054`.

> Viết 17/12/2026 theo CR-007 §5, `community-api.md` v0.1.1 và PRD hệ v2.0 §3.I. Chain tách lại sau `/task-review` 17/12/2026 (mỗi phiếu ≤ 3 endpoint, ≤ 24 tệp, ≤ 2 màn). Code nhánh `backend/feat/social-clean` (87484e5) chỉ để tham khảo, không merge thẳng.

## 1. Mục đích & Phạm vi
Người có quyền xem chuyến được chia sẻ theo id, theo link, hoặc trên trang người đăng. Nội dung đọc từ lịch **hiện tại** (R-08.2), chỉ gồm phần contract công bố. Dựng `SharedTripAccess`, `SharedTripMapper` dùng cho mọi phiếu sau và resolver báo cáo `post`.

**In-scope:**
- `GET /community/shared-trips/{sharedTripId}` · `GET …/by-link/{linkToken}` · `GET /community/profiles/{accountId}/shared-trips` (§2.6).
- `SharedTripAccess` (hàm + điều kiện SQL), `SharedTripMapper`, `PostReportTarget`.
- Lớp đọc công khai: `TripDirectory` (trip), `SharedItineraryReader` (itinerary).

**Out-of-scope:**
- Số thích, bình luận, lưu, `isLiked`, `isSaved`, `copiedTripId`: trả `0`, `false`, `null`; TASK-057, 059, 060, 062 điền.
- "Nghỉ đêm", "Đã chi" của RD-10: v0.1 chưa có (`community-api.md` v0.1.1 §1.2).
- Đẩy bài lên bảng tin khi lịch đổi: không làm (CQ-CM-02 tạm theo lần đổi chia sẻ).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-64 (xem), FR-KP-70 (chuyến trên trang) · FR-CD-48 · R-08.2, R-08.4, R-08.7, R-12.1 · AC-CD-48.3, AC-CD-48.4 | Nguồn nghiệp vụ (CR-007 §5 điểm 1) |
| PRD hệ | FR-BE-52 | v2.0 §3.I |
| NFR | NFR-BE-02, NFR-BE-17 |  |
| Contract | `community-api.md` v0.1.1 §1.2, §2 (quyền trên chuyến được chia sẻ), §2.4 (`post`), §2.6, §3.4, §3.5, §4 · `itinerary-api.md` §3 · `place-api.md` §3.1 |  |
| Design (consumer) | RD-10, RD-08 | afp-design/app/pages |
| Module | `community` (rule 03, `architecture.md` §2; CR-007 §3, Bình chốt 17/12/2026) | Đọc tài khoản, chuyến, lịch, địa điểm qua service của module sở hữu (rule 03 luật 4) |
| ADR | Không có ADR mới | Không đổi stack, không thêm thư viện, không gọi dịch vụ ngoài |
| Chain | CH-046-community 9/20 |  |

## 3. Yêu cầu chức năng
- **FR-T054-1 — Quyền xem.** `SharedTripAccess.canView(viewer, row)`: chủ; hoặc `public`; hoặc `link` và có `community_link_access (sharedTripId, viewer)` với `link_token` bằng token hiện tại. Thêm: không chặn hai chiều với chủ. Cùng điều kiện ở dạng SQL (`visibleSql`) để danh sách lọc trong truy vấn. Không quyền ⇒ `404` theo mã endpoint gọi.
- **FR-T054-2 — Mở bằng link.** `by-link/{token}`: dòng có `link_token = token`, `level ≠ private`, không chặn hai chiều; không ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`. Có ⇒ upsert `community_link_access (sharedTripId, viewer, token, now)` rồi trả `SharedTrip`.
- **FR-T054-3 — Dựng `SharedTrip`.** Chuyến qua `TripDirectory.findAll(ids)`; lịch qua `SharedItineraryReader.readAll(tripIds)` (cùng phép tính chi phí như `GET /itinerary`, không kiểm chủ). Chỉ field §3.4: `itinerary.days[]` = `{ dayIndex, date, destinationId, isIntercityTravelDay, activities[{ date, startTime, endTime, place }] }`; không trả gợi ý chưa xếp giờ, lưu trú, ăn uống, chặng, ghi chú, thành viên, từng khoản chi, `version`. `showDates = false` ⇒ mọi ngày `null`; `showCost = false` ⇒ `costEstimate = null`, `place.price = null`; bật ⇒ `costEstimate = { totalVnd, isIncomplete }` (ước tính, AC-CD-48.3 nhánh chưa có số đã chi). Không còn lịch ⇒ `itinerary = null`, `activityCount = 0`. `stopCountsByType` theo `Place.type`, nhiều trước, bằng nhau theo tên kiểu. `updatedAt = max(updated_at chia sẻ, updatedAt lịch)`.
- **FR-T054-4 — Trang người đăng.** `profiles/{id}/shared-trips`: `SharedTripSummary` `public` của người đó (chính họ ⇒ thêm `link`), `content_updated_at DESC`. Không có, chặn hai chiều ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`; hồ sơ `private`, không phải chủ ⇒ `403 COMMUNITY_PROFILE_PRIVATE`.
- **FR-T054-5 — Báo cáo bài.** `PostReportTarget` đăng ký `targetType = post`: `targetId` = `sharedTripId` người gọi xem được, chủ = `owner_id`.

## 4. Giao diện & Trạng thái
Backend không có màn. Màn App dùng: RD-10, RD-08. Trạng thái consumer cần nhận:
- **loading:** App chờ response; Backend không có trạng thái trung gian (mọi endpoint đồng bộ).
- **empty:** trang người đăng chưa có chuyến ⇒ `items = []`; chuyến bỏ lịch ⇒ `itinerary = null`, App hiện "Chưa có hoạt động".
- **error:** mã lỗi §7; App hiện `messageVi`.
- **offline:** App không gọi, giữ dữ liệu đã tải; thao tác ghi gửi lại khi có mạng (PUT tự idempotent, POST kèm `Idempotency-Key`).

## 5. Giao diện tích hợp & Dữ liệu
Trích `community-api.md` v0.1.1. Mọi endpoint: Bearer; chưa đăng ký ⇒ `403 ACCOUNT_NOT_REGISTERED`; `401 AUTH_*`. Danh sách: `limit` 1–50 (mặc định 20), `offset` ≥ 0, sai ⇒ `422 COMMON_VALIDATION_FAILED`.

| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/shared-trips/{sharedTripId}` | — | `200 SharedTrip` |
| `GET /api/app/v1/community/shared-trips/by-link/{linkToken}` | — | `200 SharedTrip` |
| `GET /api/app/v1/community/profiles/{accountId}/shared-trips` | `limit`, `offset` | `200 { items: SharedTripSummary[], pagination }` |


`SharedTrip` (§3.4): `id` · `author: ProfileSummary` · `isMine` · `level` · `caption?` · `destinations: { id, name }[]` · `dayCount` · `activityCount` · `travelerCount?` · `startDate?` · `endDate?` · `costEstimate?` · `itinerary?` · `stopCountsByType` · `likeCount` · `commentCount` · `saveCount` · `isLiked` · `isSaved` · `copiedTripId?` · `publishedAt?` · `updatedAt`. `SharedTripSummary` (§3.5) = bỏ `itinerary`.

## 5b. Data model & Migration
n/a — dùng bảng TASK-052; không thêm bảng, cột. `trip`, `itinerary` thêm lớp đọc công khai, không đổi bảng.

## 6. Quy tắc nghiệp vụ & Biên
- Không chụp bản sao: lịch, ngày, chi phí đọc lúc gọi (R-08.2).
- Danh sách dựng theo lô (không N+1).
- Chuyển `public` → `link`: người chưa mở link hiện tại mất quyền ngay.
- Log chỉ id.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không có, link đổi, `private`, chặn |
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | FR-T054-4 |
| `COMMUNITY_PROFILE_PRIVATE` | 403 | Tài khoản này đang riêng tư. | This account is private. | FR-T054-4 |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | (chung) | Field sai, phân trang sai |

## 8. NFR liên quan
- p95 `GET /shared-trips/{id}` ≤ 500 ms trên staging.
- NFR-BE-17: không trả trường riêng tư.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người xem mở `by-link` bằng link hiện tại THE SYSTEM SHALL trả chuyến và cho xem theo id tới khi link đổi.
- [ ] WHEN chủ đổi link hoặc về `private` THE SYSTEM SHALL trả `404` cho cả link cũ và id với người xem theo link.
- [ ] WHEN người đăng tắt hiện ngày THE SYSTEM SHALL trả mọi ngày là `null`.
- [ ] WHEN người đăng tắt hiện chi phí THE SYSTEM SHALL trả `costEstimate` và mọi `place.price` là `null`.
- [ ] WHEN chủ chuyến sửa lịch THE SYSTEM SHALL trả lịch mới ở lần đọc kế tiếp của người xem.
- [ ] WHEN chủ chuyến và người xem chặn nhau THE SYSTEM SHALL trả `404`.
- [ ] WHEN người khác xem chuyến THE SYSTEM SHALL không trả ghi chú, thành viên, từng khoản chi, gợi ý lưu trú, gợi ý ăn uống, `version`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SharedTripViewIT` | B mở `by-link` token hiện tại, rồi theo id; A `link-rotation`; B gọi lại cả hai | `200`, `200`; `404` cả hai |
| TC-02 | Integration `SharedTripViewIT` | B mở theo id chuyến `link` chưa mở link | `404` |
| TC-03 | Integration `SharedTripViewIT` | `…c0001` bật cả hai công tắc, rồi chủ tắt cả hai | Trước có ngày, `costEstimate.totalVnd`; sau mọi `date`, `costEstimate`, `place.price` `null` |
| TC-04 | Integration `SharedTripViewIT` | JSON `SharedTrip` của người khác | Không có khoá `version`, `lodgingOptions`, `diningOptions`, `unscheduledSuggestions`, `legs` |
| TC-05 | Integration `SharedTripViewIT` | `…c0003` (bỏ lịch) | `200`, `itinerary = null`, `activityCount = 0` |
| TC-06 | Integration `SharedTripViewIT` | Chủ sửa tay lịch rồi B đọc | B thấy giờ mới; `updatedAt` tăng |
| TC-07 | Integration `SharedTripViewIT` | A chặn B; B mở chuyến `public` của A | `404` |
| TC-08 | Integration `SharedTripViewIT` | `profiles/{A}/shared-trips` bởi B (A `public`, có `public`, `link`, `private`); bởi A; A `private` bởi B | B thấy 1; A thấy 2; `403` |
| TC-09 | Integration `SharedTripViewIT` | B báo cáo bài `public` của A; A báo cáo bài của A | `201`; `422 COMMUNITY_REPORT_SELF` |
| TC-10 | Unit `SharedTripAccessTest` | Chủ · `public` · `link` có quyền token hiện tại · token cũ · không quyền · chặn hai chiều | Đúng từng ô |
**Map TEST_PLAN:** SP-05

## 11. Giả định & Câu hỏi mở
- CQ-CM-02: bảng tin xếp theo lần đổi chia sẻ (`content_updated_at`), không theo lần sửa lịch; đổi chính sách thì thêm phiếu riêng.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/trip/application/TripDirectory.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/SharedItineraryReader.java — tạo mới
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/SharedTripController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SharedTripSummaryResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripAccess.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripQueryService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/PostReportTarget.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — sửa
- src/test/java/com/aitravelplanner/community/SharedTripViewIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/SharedTripAccessTest.java — tạo mới

Lỗi review 17/12 cần tránh: đọc thẳng `ItineraryRepository` từ module khác (CR-007 §3).
