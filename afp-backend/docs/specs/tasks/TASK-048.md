# TASK-048: Xem chuyến được chia sẻ và quyền xem chung
**Complexity**: M · **Nhóm việc**: Hoàn thiện · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-046-community (3/8) — xem danh sách ở TASK-047
**Dependencies**: TASK-047 (blocks) — bảng `community_shared_trip`, `community_link_access` · TASK-046 (blocks) — `CommunityAccess` (chặn, `ProfileSummary`) · `community-api.md` v0.1 (đã merge)
**Parallel**: no — đã kiểm bằng `task-collision.sh` 17/12: chỉ đụng trong chain; TASK-049 → TASK-053 dùng `SharedTripAccess`, `SharedTripMapper` của phiếu này

> Viết 17/12/2026, tách từ bản đầu của TASK-047 theo yêu cầu của Bình.

## 1. Mục đích & Phạm vi
Người xem mở chuyến được chia sẻ theo id, theo link, hoặc từ trang cá nhân người đăng; nội dung đọc từ lịch trình **hiện tại** (R-08.2). Phiếu dựng một kiểm tra quyền dùng chung (`SharedTripAccess`) và bộ dựng `SharedTrip`, `SharedTripSummary` cho các phiếu sau.

**In-scope** (`community-api.md` v0.1 §2 "Quyền trên chuyến được chia sẻ", §2.6, §3.4, §3.5):
- `GET /community/shared-trips/{sharedTripId}` · `GET /community/shared-trips/by-link/{linkToken}` · `GET /community/profiles/{accountId}/shared-trips`.
- `SharedTripAccess` (một hàm + điều kiện SQL dùng lại), `SharedTripMapper`.
- Đọc chuyến, lịch của người khác qua service của module sở hữu: `TripDirectory` (trip), `SharedItineraryReader` (itinerary).
- `ItineraryChangedEvent`: lịch đổi ⇒ `content_updated_at` của dòng chia sẻ đổi theo.

**Out-of-scope:** số đếm thích, bình luận, lưu, `isLiked`, `isSaved`, `copiedTripId` thật — phiếu này trả `0`, `false`, `null`; TASK-050, TASK-051, TASK-052 điền. Bảng tin (TASK-049).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| RD PRD v0.7 | FR-KP-64 (xem), FR-KP-70 (chuyến trên trang người khác), FR-CD-48 · R-08.2, R-08.4, R-08.7, R-12.1 · AC-CD-48.4 | |
| CR | CR-007 §5 điểm 2, 3 | Bài khớp lịch hiện tại; ẩn ngày, chi phí |
| Contract | `community-api.md` v0.1 §2 (quy tắc xem chung), §2.6, §3.4, §3.5, §4 · `itinerary-api.md` §3 · `place-api.md` §3.1 | |
| Design (consumer) | RD-10, RD-08 | |
| Chain | CH-046-community 3/8 | |

## 3. Yêu cầu chức năng
- **FR-T048-1 — Quyền xem.** `SharedTripAccess.canView(viewer, row)` đúng khi: viewer là chủ; hoặc `level = public`; hoặc `level = link` và có dòng `community_link_access (sharedTripId, viewer)` với `link_token` bằng token hiện tại. Thêm điều kiện: không chặn hai chiều với chủ (`CommunityAccess`). Cùng điều kiện có dạng SQL (`SharedTripAccess.visibleSql`) để các danh sách lọc trong câu truy vấn. Không quyền ⇒ `404` theo mã của endpoint gọi.
- **FR-T048-2 — Mở bằng link.** `by-link/{token}`: tìm dòng có `link_token = token` và `level ≠ private`; không có ⇒ `404 COMMUNITY_SHARED_TRIP_NOT_FOUND`. Chủ chặn người gọi hoặc ngược lại ⇒ `404`. Có ⇒ upsert `community_link_access (sharedTripId, viewer, token, now)` rồi trả `SharedTrip`. Sau đó gọi theo id được cho tới khi link đổi hoặc chuyến về `private`.
- **FR-T048-3 — Dựng `SharedTrip`.** Chuyến qua `TripDirectory.find(tripId)` (điểm đến theo thứ tự, ngày, số người); lịch qua `SharedItineraryReader.read(tripId)` (cùng phép tính chi phí, cảnh báo như `GET /itinerary`, không kiểm chủ). `dayCount`, `activityCount`, `stopCountsByType` (theo `Place.type`, nhiều trước, bằng nhau theo tên kiểu). `showDates = false` ⇒ `startDate`, `endDate`, `SharedDay.date`, `SharedActivity.date` là `null`. `showCost = false` ⇒ `costEstimate = null`, mọi `place.price = null`; bật ⇒ `costEstimate = { totalVnd, isIncomplete }`. Chuyến không còn lịch ⇒ `itinerary = null`, `dayCount` theo ngày của chuyến, `activityCount = 0`. `author` qua `CommunityAccess.summaries`. `isMine`, `level` (người khác chỉ thấy `link`, `public`). Không trả ghi chú, việc cần làm, thành viên, từng khoản chi, `version`, chặng, gợi ý lưu trú, ăn uống (R-08.7, chỉ field §3.4).
- **FR-T048-4 — Chuyến trên trang cá nhân.** `profiles/{accountId}/shared-trips`: `SharedTripSummary` `public` của người đó (người gọi là chính họ ⇒ thêm `link`), `content_updated_at DESC`. Người đó không có, chặn hai chiều ⇒ `404 COMMUNITY_PROFILE_NOT_FOUND`; hồ sơ `private` và người gọi không phải chủ ⇒ `403 COMMUNITY_PROFILE_PRIVATE`.
- **FR-T048-5 — Lịch đổi thì bài đổi theo.** Module `itinerary` phát `ItineraryChangedEvent(tripId, at)` sau khi chọn phương án, lưu sửa tay, ghim, tính lại chặng; `community` nghe trong cùng giao dịch (`@EventListener`) và đặt `content_updated_at = at` cho dòng chia sẻ của chuyến (nếu có). `SharedTrip.updatedAt = max(updated_at chia sẻ, updatedAt lịch)`.

## 4. Giao diện & Trạng thái
Không có màn ở Backend. App RD-10 (chuyến được chia sẻ), RD-08 (danh sách chuyến trên trang người khác). Mở link hỏng ⇒ `404`, App báo "Không tìm thấy chuyến đi được chia sẻ."

## 5. Giao diện tích hợp & Dữ liệu
| Endpoint | Request | Response |
|---|---|---|
| `GET /api/app/v1/community/shared-trips/{sharedTripId}` | — | `200 SharedTrip` |
| `GET /api/app/v1/community/shared-trips/by-link/{linkToken}` | — | `200 SharedTrip` |
| `GET /api/app/v1/community/profiles/{accountId}/shared-trips` | `limit` 1–50, `offset` ≥0 | `200 { items: SharedTripSummary[], pagination }` |

`SharedTrip` (§3.4): `id` · `author: ProfileSummary` · `isMine` · `level` · `caption?` · `destinations: { id, name }[]` · `dayCount` · `activityCount` · `travelerCount?` · `startDate?` · `endDate?` · `costEstimate?: { totalVnd, isIncomplete }` · `itinerary?: { timezone, days: SharedDay[] }` · `stopCountsByType: { type, count }[]` · `likeCount` · `commentCount` · `saveCount` · `isLiked` · `isSaved` · `copiedTripId?` · `publishedAt?` · `updatedAt`. `SharedDay` = `{ dayIndex, date?, destinationId, isIntercityTravelDay, activities: SharedActivity[] }`; `SharedActivity` = `{ date?, startTime, endTime, place: Place }`. `SharedTripSummary` (§3.5) = bỏ `itinerary`.

## 5b. Data model & Migration
n/a — dùng bảng của TASK-047; không thêm bảng, không thêm cột. Module `trip`, `itinerary` thêm lớp đọc công khai (không đổi bảng).

## 6. Quy tắc nghiệp vụ & Biên
- Không chụp bản sao: mọi field lịch, ngày, chi phí đọc lúc gọi.
- Danh sách dựng theo lô: một lần `TripDirectory.findAll(ids)`, một lần `SharedItineraryReader.readAll(ids)` cho cả trang (không N+1).
- Chuyển `public` → `link`: người chưa mở bằng link hiện tại mất quyền ngay (không có dòng quyền khớp token).
- Log chỉ id.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Khi nào |
|---|---|---|---|---|
| `COMMUNITY_SHARED_TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi được chia sẻ. | Shared trip not found. | Không có, link đổi, `private`, chặn |
| `COMMUNITY_PROFILE_NOT_FOUND` | 404 | Không tìm thấy người dùng. | User not found. | FR-T048-4 |
| `COMMUNITY_PROFILE_PRIVATE` | 403 | Tài khoản này đang riêng tư. | This account is private. | FR-T048-4 |
| `COMMON_VALIDATION_FAILED` | 422 | (chung) | | Phân trang |

## 8. NFR liên quan
- p95 `GET /shared-trips/{id}` ≤ 500 ms trên staging.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người xem mở `by-link` bằng link hiện tại THE SYSTEM SHALL trả chuyến và cho xem theo id tới khi link đổi.
- [ ] WHEN chủ đổi link hoặc về `private` THE SYSTEM SHALL trả `404` cho cả link cũ và id với người xem theo link.
- [ ] WHEN `showDates = false` THE SYSTEM SHALL trả mọi ngày là `null`; WHEN `showCost = false` THE SYSTEM SHALL trả `costEstimate` và mọi `place.price` là `null`.
- [ ] WHEN chủ chuyến sửa lịch THE SYSTEM SHALL trả lịch mới ở lần đọc kế tiếp và tăng `updatedAt`.
- [ ] WHEN chủ chuyến và người xem chặn nhau THE SYSTEM SHALL trả `404`.
- [ ] THE SYSTEM SHALL không trả ghi chú, thành viên, từng khoản chi, `version` cho người không phải chủ.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Integration `SharedTripViewIT` | B mở `by-link` token hiện tại, rồi theo id; A `link-rotation`; B gọi lại cả hai | `200`, `200`; `404 COMMUNITY_SHARED_TRIP_NOT_FOUND` cả hai |
| TC-02 | Integration `SharedTripViewIT` | B mở theo id chuyến `link` chưa mở link | `404` |
| TC-03 | Integration `SharedTripViewIT` | `…c0001` (bật cả hai) rồi chủ tắt cả hai | trước có ngày, `costEstimate.totalVnd`; sau mọi `date`, `startDate`, `costEstimate`, `place.price` là `null`; JSON không có `version` |
| TC-04 | Integration `SharedTripViewIT` | `…c0003` (bỏ lịch) | `200`, `itinerary = null`, `activityCount = 0` |
| TC-05 | Integration `SharedTripViewIT` | Chủ sửa tay lịch qua `PUT /trips/{id}/itinerary/activities` rồi B đọc | B thấy giờ mới; `updatedAt` tăng; `content_updated_at` của dòng chia sẻ đổi |
| TC-06 | Integration `SharedTripViewIT` | A chặn B; B mở chuyến `public` của A | `404` |
| TC-07 | Integration `SharedTripViewIT` | `profiles/{A}/shared-trips` bởi B (hồ sơ A `public`, A có `public`, `link`, `private`); bởi A | B thấy 1; A thấy 2 |
| TC-08 | Integration `SharedTripViewIT` | `profiles/{A}/shared-trips` khi hồ sơ A `private`, gọi bởi B | `403 COMMUNITY_PROFILE_PRIVATE` |
| TC-09 | Unit `SharedTripAccessTest` | Bảng: chủ · `public` · `link` có quyền token hiện tại · quyền token cũ · không quyền · chặn hai chiều | Đúng từng ô |

## 11. Giả định & Câu hỏi mở
- ⏳ quyết-định-tạm — cập nhật `content_updated_at` khi lịch đổi: (a) **tạm áp** `ItineraryChangedEvent` từ module `itinerary`; (b) chỉ tính lần đổi chia sẻ, `updatedAt` lấy max khi đọc, bảng tin không đưa bài vừa sửa lịch lên đầu. (a) chạm ba service ghi của `itinerary` nhưng đúng R-08.2 và CQ-CM-02.
- `stopCountsByType` sắp bằng nhau theo tên kiểu: suy luận để thứ tự ổn định.

## 12. Files to Create/Modify
- src/main/java/com/aitravelplanner/trip/application/TripDirectory.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryChangedEvent.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/SharedItineraryReader.java — tạo mới
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java — sửa (phát sự kiện khi chọn phương án)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java — sửa (phát sự kiện)
- src/main/java/com/aitravelplanner/itinerary/application/ItineraryPinService.java — sửa (phát sự kiện)
- src/main/java/com/aitravelplanner/common/api/ApiPaths.java — sửa
- src/main/java/com/aitravelplanner/common/api/ErrorCode.java — sửa
- src/main/java/com/aitravelplanner/community/api/SharedTripController.java — tạo mới
- src/main/java/com/aitravelplanner/community/api/dto/SharedTripResponse.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripAccess.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripMapper.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/SharedTripQueryService.java — tạo mới
- src/main/java/com/aitravelplanner/community/application/ItineraryChangeListener.java — tạo mới
- src/main/java/com/aitravelplanner/community/persistence/SharedTripRepository.java — sửa
- src/test/java/com/aitravelplanner/community/SharedTripViewIT.java — tạo mới
- src/test/java/com/aitravelplanner/community/SharedTripAccessTest.java — tạo mới

Tham khảo (không chép thẳng): `SocialAccessPolicy` nhánh `social-clean` 87484e5; lỗi cần tránh: đọc thẳng `ItineraryRepository` từ module khác (CR-007 §3).
