# TASK-027: Đánh dấu hoạt động cố định
**Complexity**: S · **Nhóm việc**: Hoàn thiện · **Estimate**: ~3h · **Session**: 1 Claude Code session
**Chain**: CH-025-manual-edit (3/3) — TASK-025 (1/3) lưu sửa tay · TASK-026 (2/3) gợi ý chưa xếp giờ · TASK-027 đánh dấu cố định (phiếu này)
**Dependencies**: TASK-025 (blocks) — dùng mã lỗi `ITINERARY_*`, hằng `ApiPaths.ITINERARY_TRIP_ACTIVITY`, `ItineraryEntity` tăng `version`, `ItineraryActivityEntity` đặt cờ cố định, hàm dựng `Itinerary` mở cho package; cùng sửa `ItineraryController.java`
**Parallel**: yes — đã kiểm bằng task-collision.sh 05/12/2026 với nhóm "Hoàn thiện": không trùng file. Với TASK-026 (nhóm "Must còn lại"): §12 rời nhau, chạy song song được sau khi TASK-025 merge.

> Viết 05/12/2026, cùng chain CH-025 Bình duyệt ngày 05/12/2026. Phiếu này giao cho người làm ngoài phiên chính, chạy ở worktree riêng sau khi TASK-025 merge; chỉ đụng các file ở §12.

## 1. Mục đích & Phạm vi
Người dùng bật hoặc tắt "Cố định" trên một hoạt động của lịch trình đã lưu. Hoạt động cố định được giữ nguyên ngày, giờ, địa điểm khi tạo lại lịch trình (TASK-023 đã đọc cờ này). Đánh dấu cố định không tính là sửa tay.

**In-scope:**
- `PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}` (`itinerary-api.md` §2.9).

**Out-of-scope:**
- Đặt `isPinned` trong lần lưu sửa tay `PUT …/activities` — TASK-025.
- Giữ hoạt động cố định khi tạo lại — TASK-023, TASK-024 (đã xong).
- Công tắc "Cố định" trên App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-29 (AC-F29.1, F29.2) | Could · Hoàn thiện |
| BRD | FR-ATP-35 · BRULE-ATP-12 | |
| PRD hệ | FR-BE-41 (AC-BE-41.1 → 41.4) | |
| NFR | NFR-GD1-06 (không ghi đè khi sửa từ hai thiết bị) · NFR-GD1-03 | |
| ADR | — | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.4 §2.9, §3.4, §3.9, §4.1 · `account-api.md` §4.1 (`COMMON_VALIDATION_FAILED`) · `registry.md` dòng `PATCH …/activities/{activityId}` | Không đổi contract |
| Rule | `03-structure.md` luật lớp 4, 5, 6 · `04-conventions.md` | |
| Design (consumer) | `afp-design/app/pages/activity-edit.md` (công tắc "Cố định"), `itinerary.md` (`ActivityRow` cố định) | afp-app |
| TEST_PLAN | Integration "Module + lưu trữ" · gần SP-02 | |
| Chain | TASK-025 (1/3) lưu sửa tay · TASK-026 (2/3) gợi ý chưa xếp giờ · TASK-027 (3/3) — phiếu này | Phiếu này cần TASK-025 (blocks) |

## 3. Yêu cầu chức năng
- **FR-T027-1 — Endpoint và thứ tự kiểm.** Body thiếu `version` hoặc `isPinned`, hoặc sai kiểu ⇒ `422 COMMON_VALIDATION_FAILED` (kiểm ở biên). Trong một giao dịch: khoá chuyến đi (`lockForPlanning`; không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`) → chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND` → `activityId` không phải hoạt động của lịch trình này (kể cả không phải UUID) ⇒ `404 ITINERARY_ACTIVITY_NOT_FOUND` → `version` khác `Itinerary.version` ⇒ `409 ITINERARY_VERSION_CONFLICT` với `details.currentVersion` → ghi.
- **FR-T027-2 — Ghi cờ.** Đặt `isPinned` của hoạt động theo request; `isManuallyEdited`, ngày, giờ, địa điểm giữ nguyên. `version` + 1, `updatedAt` = bây giờ, kể cả khi cờ đã đúng giá trị request. Không đổi hoạt động nào khác.
- **FR-T027-3 — Kết quả.** Response `200` `Itinerary` (§3.9) dựng bằng cùng hàm của `GET …/itinerary` (`ItineraryService`, mở cho package ở TASK-025).

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App (`activity-edit` công tắc "Cố định"):
- **Loading:** công tắc chờ phản hồi.
- **Empty:** không áp dụng.
- **Error:** `409` ⇒ ST-CONFLICT "Tải lại"; `404` ⇒ tải lại lịch trình.
- **Offline:** App không gửi; gửi lại với cùng `version` sau khi đã lưu ⇒ `409`.

## 5. Giao diện tích hợp & Dữ liệu
**`PATCH /api/app/v1/itinerary/trips/{tripId}/itinerary/activities/{activityId}`** (§2.9). Header `Authorization: Bearer` (bắt buộc). Không có `Idempotency-Key`. `Content-Type: application/json`.

Request:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` App đang giữ |
| `isPinned` | boolean | ✔ | |

Response `200`: `{ success: true, data: Itinerary }` — `ItineraryResponse` hiện có: `tripId`, `version` (cũ + 1), `sourceOptionKind`, `timezone`, `mismatch`, `days[]` (`activities[]` có `id`, `date`, `startTime`, `endTime`, `place`, `isPinned`, `isManuallyEdited`, `warnings[]`; `legs[]`; `diningOptions[]`), `unscheduledSuggestions[]`, `lodgingOptions[]`, `costEstimate`, `selectedAt`, `updatedAt`.

Mã trong code (từ TASK-025, chỉ dùng, không sửa): `ApiPaths.ITINERARY_TRIP_ACTIVITY`, `ErrorCode.ITINERARY_ACTIVITY_NOT_FOUND`, `ITINERARY_VERSION_CONFLICT`, hàm tăng `version` của `ItineraryEntity`, hàm đặt cờ cố định của `ItineraryActivityEntity`, hàm dựng `Itinerary` của `ItineraryService`. Phiếu này tạo `ItineraryPinService` (giao dịch FR-T027-1, 2) và `PinRequest` (DTO, `@NotNull` hai field).

## 5b. Data model & Migration
n/a — không đổi schema. Cột `itinerary_activity.is_pinned` (V8) có sẵn, module `itinerary` sở hữu. Tìm hoạt động bằng các repository sẵn có của `itinerary` (hoạt động theo `id`, ngày theo `itinerary_id`).

## 6. Quy tắc nghiệp vụ & Biên
- Đánh dấu cố định không phải sửa tay: `isManuallyEdited` không đổi (AC-BE-41.1). Hoạt động bỏ ghim mà chưa sửa tay ⇒ lần tạo lại sau không giữ (TASK-023 FR-T023-1).
- Kiểm `activityId` trước `version`: hoạt động không còn (đã xoá ở thiết bị khác) ⇒ `404`, App tải lại.
- Hai lần `PATCH` đồng thời xếp hàng nhờ khoá dòng chuyến đi; lần sau ⇒ `409`. Lỗi ⇒ rollback.
- Lưu thành công luôn tăng `version`, kể cả cờ không đổi.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Lỗi App gửi sai cấu trúc |
| `TRIP_NOT_FOUND` | 404 | Theo `trip-api.md` §4 | | Về danh sách chuyến đi |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Về chuyến đi |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 | Không tìm thấy hoạt động. | Activity not found. | Tải lại lịch trình |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | ST-CONFLICT "Tải lại" |

## 8. NFR liên quan
- NFR-GD1-06: `version` + khoá dòng chuyến đi.
- NFR-GD1-03: kiểm chủ chuyến đi trước mọi đọc/ghi.

## 9. Acceptance Criteria (EARS)
- **AC-T027-1** — WHEN `PATCH isPinned = true` với `version` đúng trên hoạt động chưa cố định THE SYSTEM SHALL trả `200`, `isPinned = true`, `version` cũ + 1, `isManuallyEdited` không đổi (AC-BE-41.1).
- **AC-T027-2** — WHEN `PATCH isPinned = false` trên hoạt động cố định THE SYSTEM SHALL trả `isPinned = false` (AC-BE-41.2).
- **AC-T027-3** — WHEN `version` cũ THE SYSTEM SHALL trả `409 ITINERARY_VERSION_CONFLICT` có `details.currentVersion`, không ghi; WHEN thiếu `version` hoặc `isPinned` THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED` (AC-BE-41.3).
- **AC-T027-4** — WHEN `activityId` không thuộc lịch trình THE SYSTEM SHALL trả `404 ITINERARY_ACTIVITY_NOT_FOUND`; WHEN chuyến đi chưa có lịch trình THE SYSTEM SHALL trả `404 ITINERARY_NOT_FOUND` (AC-BE-41.4).
- **AC-T027-5** — WHEN ghim một hoạt động THE SYSTEM SHALL giữ nguyên mọi hoạt động khác và ngày, giờ, địa điểm của chính nó.

## 10. Test Cases
**Integration — `ItineraryPinIT`** (Testcontainers PostGIS; lịch trình dựng bằng `ItineraryTestSupport` hiện có, không sửa file đó; request `PATCH` dựng trong lớp test):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | Ghim hoạt động A (`isPinned = false`, `isManuallyEdited = false`), `version` đúng ⇒ `GET` | `200`, A `isPinned = true`, `isManuallyEdited = false`, `version` + 1; `GET` như vậy | T027-1 |
| TC-2 | Bỏ ghim A vừa ghim | `200`, `isPinned = false`, `version` + 1 | T027-2 |
| TC-3 | Ghim A khi A đã ghim | `200`, `version` + 1, cờ vẫn `true` | T027-1 |
| TC-4 | `version` cũ · hai `PATCH` liên tiếp cùng `version` | `409`, `details.currentVersion` đúng, A không đổi · lần hai `409` | T027-3 |
| TC-5 | Thiếu `isPinned` · thiếu `version` | `422 COMMON_VALIDATION_FAILED` | T027-3 |
| TC-6 | `activityId` ngẫu nhiên · id hoạt động của chuyến đi khác · `activityId` không phải UUID | `404 ITINERARY_ACTIVITY_NOT_FOUND` | T027-4 |
| TC-7 | Chuyến đi chưa chọn phương án · chuyến đi của người khác | `404 ITINERARY_NOT_FOUND` · `404 TRIP_NOT_FOUND` | T027-4 |
| TC-8 | Ghim A trong lịch trình có A, B | B y nguyên (`id`, giờ, cờ); A giữ ngày, giờ, địa điểm | T027-5 |

Hồi quy: `ItineraryEditIT`, `ItineraryQueryIT`, `ItinerarySelectionIT`, `RegeneratePlanJobIT` xanh.

## 11. Giả định & Câu hỏi mở
- 🟡 **A-T027-1** — `Content-Type: application/json`. §2.9 không ghi `application/merge-patch+json` (khác `trip-api.md` §2.5) và body không theo ngữ nghĩa merge-patch (hai field đều bắt buộc).
- 🟡 **A-T027-2** — Kiểm `activityId` trước `version` (§6).
- `registry.md` hai dòng `PUT …/activities`, `PATCH …/activities/{activityId}` đổi trạng thái ở PR spec riêng sau khi chain merge.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/PinRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPinService.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryPinIT.java` — tạo mới
- `docs/progress/journal/2026-12-06-task-027-pin-activity.md` — tạo mới
