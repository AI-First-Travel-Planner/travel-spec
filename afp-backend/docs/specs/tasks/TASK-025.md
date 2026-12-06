# TASK-025: Lưu chỉnh sửa thủ công lịch trình
**Complexity**: M · **Nhóm việc**: Must còn lại · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-025-manual-edit (1/3) — TASK-025 lưu sửa tay (phiếu này) · TASK-026 (2/3) đưa gợi ý chưa xếp giờ vào lịch · TASK-027 (3/3) đánh dấu cố định
**Dependencies**: TASK-016 (file, đã xong) — `ItineraryService`, `ItineraryController`, bảng `itinerary_*` · TASK-008 (data, đã xong) — `PlaceService.placesById` cho dữ liệu điểm đến
**Parallel**: yes — đã kiểm bằng task-collision.sh 05/12/2026 với nhóm "Must còn lại": `ApiPaths.java` trùng TASK-017, TASK-019 và `ErrorCode.java` trùng TASK-019, cả hai phiếu đã merge nên không còn chạy cùng lúc; 5 file còn lại trùng TASK-026, phiếu cùng chain đi sau (blocks). TASK-027 (nhóm "Hoàn thiện") cũng sửa `ItineraryController.java`, đi sau (blocks).

> Viết 05/12/2026. FR-BE-38, 39, 41 ước 12–14 giờ, 3 endpoint-thao tác, 9 FR-T, vượt trần một phiếu. Bình duyệt tách chain CH-025 ngày 05/12/2026: phiếu này làm toàn bộ `PUT …/activities` với địa điểm từ dữ liệu điểm đến; TASK-026 thêm nguồn "gợi ý chưa xếp giờ"; TASK-027 làm `PATCH` ghim. Khác phương án tách đã trình: hoạt động mới (`id = null`) và `ITINERARY_PLACE_NOT_ALLOWED` chuyển từ TASK-026 sang phiếu này, vì đổi địa điểm của hoạt động có sẵn đã cần kiểm địa điểm, và để `PUT` không có nửa hành vi giữa hai lần merge.

## 1. Mục đích & Phạm vi
Người dùng sửa lịch trình đã lưu: đổi giờ, chuyển ngày, đổi địa điểm, xoá, thêm hoạt động từ dữ liệu điểm đến. Một lần lưu gửi đủ danh sách hoạt động của mọi ngày kèm `version`. Máy chủ chặn giờ sai, báo xung đột khi lịch trình đã bị sửa ở thiết bị khác, còn chồng giờ hay ngoài giờ mở cửa thì chỉ cảnh báo. Hoạt động nào người dùng không đổi thì giữ nguyên.

**In-scope:**
- `PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities` (`itinerary-api.md` §2.8).
- Kiểm request: định dạng giờ, tập ngày, `id` lạ, `id` lặp, giờ bắt đầu/kết thúc, địa điểm được phép (dữ liệu các điểm đến của chuyến đi).
- Áp thay đổi: sửa, chuyển ngày, xoá, thêm mới; đặt `isManuallyEdited`; `isPinned` tuỳ chọn.
- `version` + 1, trả `Itinerary` với cảnh báo và chi phí tính lại.
- Nền dùng chung cho cả chain: mã lỗi `ITINERARY_*` của §4.1, hằng đường dẫn của §2.8 và §2.9, hàm tăng `version` của lịch trình, hàm đổi cờ cố định của hoạt động.

**Out-of-scope:**
- Địa điểm từ "gợi ý chưa xếp giờ" và bỏ khỏi danh sách đó — TASK-026.
- `PATCH …/activities/{activityId}` — TASK-027.
- Lấy lại chặng nội thành qua INT-03 (AC-BE-39.5): lịch trình chưa có chặng nội thành (FR-BE-29 chưa làm), xem §11.
- Màn sửa lịch trình trên App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.1 → F28.4, F28.6 → F28.9) · F-GD1-29 (AC-F29.3) | Must · Must còn lại |
| BRD | FR-ATP-30 · BRULE-ATP-01, 35 · AC-ATP-30, 32 | |
| PRD hệ | FR-BE-38 (AC-BE-38.1 → 38.7) · FR-BE-39 (AC-BE-39.1, 39.2, 39.4, 39.6 — phần dữ liệu điểm đến) | AC-BE-39.3 ở TASK-026; 39.5 ⏳ §11 |
| NFR | NFR-GD1-06 (không ghi đè khi sửa từ hai thiết bị) · NFR-GD1-03 (chỉ dữ liệu của mình) | |
| ADR | ADR-E02 Decision 2 (PostgreSQL, Flyway) | Không quyết định kiến trúc mới |
| Contract | `itinerary-api.md` v0.4 §2.8, §3.4, §3.9, §4.1 · `account-api.md` §3.4 (`fieldErrors`), §4.1 (`COMMON_VALIDATION_FAILED`) · `registry.md` dòng `PUT …/activities` | Không đổi contract |
| Rule | `03-structure.md` luật lớp 2, 4, 5, 6 · `04-conventions.md` (envelope, mã lỗi) | |
| Design (consumer) | `afp-design/app/pages/itinerary-edit.md`, `activity-edit.md`, `activity-add.md` | afp-app |
| TEST_PLAN | (b) Unit (bộ kiểm sửa tay) · Integration "Module + lưu trữ" · gần SP-02 | |
| Chain | TASK-025 (1/3) lưu sửa tay — phiếu này · TASK-026 (2/3) gợi ý chưa xếp giờ · TASK-027 (3/3) ghim | 026, 027 cần phiếu này xong (blocks) |

## 3. Yêu cầu chức năng
- **FR-T025-1 — Endpoint và thứ tự kiểm.** Body sai kiểu hoặc thiếu `version`, `days`, `days[].date`, `days[].activities`, `activities[].placeId`, `startTime`, `endTime` ⇒ `422 COMMON_VALIDATION_FAILED` (kiểm ở biên). Trong một giao dịch: khoá chuyến đi (`lockForPlanning`; không có hoặc của người khác ⇒ `404 TRIP_NOT_FOUND`) → chưa có lịch trình ⇒ `404 ITINERARY_NOT_FOUND` → `version` khác `Itinerary.version` hiện tại ⇒ `409 ITINERARY_VERSION_CONFLICT` với `details.currentVersion` → kiểm nội dung (FR-T025-2, 3) ⇒ `422 ITINERARY_VALIDATION_FAILED` → ghi.
- **FR-T025-2 — Kiểm nội dung, gom mọi lỗi.** Hàm thuần `ActivityEdits` kiểm toàn bộ request và trả đủ `fieldErrors` (không dừng ở lỗi đầu):
  - `days[].date` phải đúng tập ngày của lịch trình, mỗi ngày một lần; thiếu, thừa, trùng hoặc sai định dạng ⇒ `ITINERARY_DAYS_MISMATCH` tại `days`.
  - `startTime`, `endTime` phải đúng `HH:mm` (00:00 → 23:59, hai chữ số) ⇒ sai: `ITINERARY_TIME_FORMAT_INVALID` tại trường đó.
  - `startTime` sau `endTime` ⇒ `ITINERARY_ACTIVITY_TIME_INVALID` tại `…startTime`. Bằng nhau: cùng mã (⏳ CQ-IT-02, §6).
  - `id` khác `null` mà không thuộc lịch trình này ⇒ `ITINERARY_ACTIVITY_NOT_FOUND` tại `…id`; một `id` xuất hiện hai lần ⇒ `ITINERARY_ACTIVITY_DUPLICATED` tại lần thứ hai.
  - Có lỗi ⇒ không ghi gì. Đường dẫn trường theo dạng `days[0].activities[2].endTime` (`FieldErrorItem`).
- **FR-T025-3 — Địa điểm được phép.** Hoạt động mới (`id = null`) hoặc hoạt động có sẵn đổi `placeId` ⇒ `placeId` phải nằm trong dữ liệu địa điểm của các điểm đến **hiện tại** của chuyến đi (`PlaceService.placesById`), sai ⇒ `ITINERARY_PLACE_NOT_ALLOWED` tại `…placeId`. Hoạt động có sẵn giữ nguyên `placeId` không bị kiểm lại (chuyến đi đổi điểm đến sau khi chọn phương án vẫn lưu được).
- **FR-T025-4 — Áp thay đổi.** Request là danh sách đầy đủ:
  - Hoạt động có sẵn: cập nhật ngày, giờ, địa điểm theo request. Đổi ngày, `startTime`, `endTime` hoặc `placeId` ⇒ `isManuallyEdited = true`; đã `true` thì giữ `true`. Không đổi gì trong bốn trường đó ⇒ `isManuallyEdited` giữ nguyên.
  - `isPinned` có trong request ⇒ đặt theo request, không tính là sửa tay; vắng ⇒ giữ giá trị cũ. Hoạt động cố định vẫn sửa, chuyển ngày, xoá được (AC-F29.3).
  - Hoạt động mới: `id` UUIDv7 mới, `isManuallyEdited = true`, `isPinned` = giá trị request hoặc `false`.
  - Hoạt động của lịch trình vắng khỏi request ⇒ xoá.
- **FR-T025-5 — Kết quả.** Lưu xong ⇒ `version` + 1, `updatedAt` = bây giờ; response `200` `Itinerary` (§3.9) dựng bằng cùng đường đọc của `GET …/itinerary`, nên cảnh báo (`time_overlap`, `outside_opening_hours`, `opening_hours_unknown`) và `costEstimate` tính lại theo lịch mới. Không đổi gì khác: ngày, điểm đến của ngày, chặng liên tỉnh, ăn uống, lưu trú, "gợi ý chưa xếp giờ", `sourceOptionKind`, `selectedAt`, cờ lệch của chuyến đi.
- **FR-T025-6 — Nền dùng chung cho chain.** `ErrorCode` thêm 8 mã `ITINERARY_*` theo §4.1 (`ITINERARY_ACTIVITY_NOT_FOUND` mang HTTP 404 cho TASK-027, đồng thời dùng làm mã trong `fieldErrors`). `ApiPaths` thêm hằng cho §2.8 và §2.9. `ItineraryEntity` thêm hàm tăng `version` + đặt `updatedAt`; `ItineraryActivityEntity` thêm hàm sửa, hàm đặt cờ cố định, hàm tạo hoạt động mới. Hàm dựng `Itinerary` của `ItineraryService` mở cho các service cùng package.

## 4. Giao diện & Trạng thái
Không có màn ở máy chủ. App (`itinerary-edit`, `activity-edit`, `activity-add`):
- **Loading:** App giữ chế độ sửa trong lúc chờ `PUT`.
- **Empty:** ngày không có hoạt động được phép (`activities: []`).
- **Error:** `422` ⇒ App hiện lỗi tại trường theo `fieldErrors[].field`; `409` ⇒ ST-CONFLICT "Tải lại" (`itinerary-edit.md` dòng 37).
- **Offline:** App không gửi; `PUT` gửi lại với cùng `version` sau khi đã lưu ⇒ `409`, App `GET` lại để so.

## 5. Giao diện tích hợp & Dữ liệu
**`PUT /api/app/v1/itinerary/trips/{tripId}/itinerary/activities`** (§2.8). Header `Authorization: Bearer` (bắt buộc). Không có `Idempotency-Key`. `Content-Type: application/json`.

Request:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `version` | integer | ✔ | `Itinerary.version` App đang giữ |
| `days[]` | array | ✔ | Đúng tập ngày của lịch trình, mỗi `date` một lần |
| `days[].date` | `YYYY-MM-DD` | ✔ | |
| `days[].activities[]` | array | ✔ | Có thể rỗng |
| `…activities[].id` | UUIDv7 \| null | ✔ | Có sẵn: id cũ · mới: `null` |
| `…activities[].placeId` | UUIDv7 | ✔ | FR-T025-3 |
| `…activities[].startTime` | `HH:mm` | ✔ | Giờ địa phương |
| `…activities[].endTime` | `HH:mm` | ✔ | |
| `…activities[].isPinned` | boolean | — | Vắng = giữ giá trị cũ (mới: `false`) |

DTO nhận `startTime`, `endTime`, `date` dạng chuỗi để trả đúng mã của FR-T025-2 thay vì lỗi parse chung.

Response `200`: `{ success: true, data: Itinerary }` — `ItineraryResponse` hiện có (§3.9): `tripId`, `version` (cũ + 1), `sourceOptionKind`, `timezone`, `mismatch`, `days[]` (`date`, `dayIndex`, `destinationId`, `isIntercityTravelDay`, `activities[]` theo `startTime` tăng dần với `id`, `date`, `startTime`, `endTime`, `place`, `isPinned`, `isManuallyEdited`, `warnings[]`; `legs[]`; `diningOptions[]`), `unscheduledSuggestions[]`, `lodgingOptions[]`, `costEstimate`, `selectedAt`, `updatedAt`.

Lỗi `422 ITINERARY_VALIDATION_FAILED`: `error.details.fieldErrors[]` = `{ field, code, messageVi }` (`account-api.md` §3.4). Lỗi `409`: `error.details.currentVersion` (integer).

Mã trong code:
- `common/api/ApiPaths`: `ITINERARY_TRIP_ACTIVITIES = ITINERARY_TRIP_ITINERARY + "/activities"`, `ITINERARY_TRIP_ACTIVITY = ITINERARY_TRIP_ACTIVITIES + "/{activityId}"` (TASK-027 dùng).
- `itinerary/domain/ActivityEdits` — hàm thuần: vào (hoạt động hiện có, tập ngày lịch trình, tập `placeId` được phép, request đã map); ra `Invalid(List<FieldErrorItem>)` hoặc `Plan(sửa, thêm, xoá)`.
- `itinerary/application/ItineraryEditService` — giao dịch của FR-T025-1, gọi `ActivityEdits`, ghi, dựng response.

## 5b. Data model & Migration
n/a — không đổi schema. Module `itinerary` sở hữu `itinerary`, `itinerary_day`, `itinerary_activity`, `itinerary_leg` (V8). Ràng buộc có sẵn: `ck_itinerary_activity_time CHECK (end_time > start_time)` — lý do tạm chặn giờ bắt đầu bằng giờ kết thúc (§6). Xoá hoạt động ⇒ chặng trỏ tới hoạt động đó xoá theo (`ON DELETE CASCADE`); hiện chưa có chặng nội thành nên không mất dữ liệu nào. Dữ liệu địa điểm đọc qua `PlaceService` (rule 03 luật 4).

## 6. Quy tắc nghiệp vụ & Biên
- Cảnh báo không chặn: chồng giờ, ngoài giờ mở cửa đã biết hoặc ngày đóng cửa, thiếu giờ mở cửa (AC-F28.2, F28.3). Tính lúc đọc bằng `ActivityWarnings` có sẵn, không lưu.
- **⏳ quyết-định-tạm CQ-IT-02** (chủ dự án quyết). Đường (a), áp tạm: giờ bắt đầu bằng giờ kết thúc ⇒ `ITINERARY_ACTIVITY_TIME_INVALID`, vì CSDL đã có `CHECK (end_time > start_time)`; không đổi contract. Đường (b): cho lưu ⇒ cần migration bỏ/đổi CHECK, làm phiếu riêng.
- **⏳ CQ-IT-03**: thứ tự hoạt động trong ngày = thứ tự `startTime` (đọc theo `startTime`, `endTime`); thứ tự phần tử trong mảng request không được lưu.
- Kiểm `version` trước nội dung: request dựng trên bản cũ thì lỗi nội dung không còn ý nghĩa, App phải tải lại.
- Lưu thành công luôn tăng `version`, kể cả khi request không đổi gì.
- Hai lần lưu đồng thời trên cùng chuyến đi xếp hàng nhờ khoá dòng chuyến đi; lần sau thấy `version` mới ⇒ `409`. Lỗi ở bất kỳ bước nào ⇒ rollback toàn bộ, lịch trình như trước.
- Cùng một địa điểm xuất hiện nhiều lần trong lịch trình: không chặn (contract không cấm).
- Hoạt động cố định chỉ ràng buộc AI khi tạo lại; người dùng sửa, xoá được (AC-F29.3, BRULE-ATP-12).

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | UX |
|---|---|---|---|---|
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Lỗi App gửi sai cấu trúc |
| `TRIP_NOT_FOUND` | 404 | Theo `trip-api.md` §4 | | Về danh sách chuyến đi |
| `ITINERARY_NOT_FOUND` | 404 | Chuyến đi chưa có lịch trình. | This trip has no itinerary yet. | Về chuyến đi |
| `ITINERARY_VERSION_CONFLICT` | 409 | Lịch trình vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The itinerary was changed on another device. Please reload. | ST-CONFLICT, nút "Tải lại" |
| `ITINERARY_VALIDATION_FAILED` | 422 | Chỉnh sửa chưa hợp lệ. | Invalid itinerary changes. | Lỗi tại trường theo `fieldErrors` |
| `ITINERARY_ACTIVITY_TIME_INVALID` | 422 (fieldError) | Giờ bắt đầu phải trước giờ kết thúc. | Start time must be before end time. | |
| `ITINERARY_TIME_FORMAT_INVALID` | 422 (fieldError) | Giờ không đúng định dạng. | Invalid time format. | |
| `ITINERARY_DAYS_MISMATCH` | 422 (fieldError) | Danh sách ngày không khớp lịch trình. | Days do not match the itinerary. | App tải lại |
| `ITINERARY_ACTIVITY_NOT_FOUND` | 404 / 422 (fieldError) | Không tìm thấy hoạt động. | Activity not found. | App tải lại |
| `ITINERARY_ACTIVITY_DUPLICATED` | 422 (fieldError) | Hoạt động bị lặp. | Duplicate activity. | |
| `ITINERARY_PLACE_NOT_ALLOWED` | 422 (fieldError) | Địa điểm không thuộc điểm đến của chuyến đi. | Place is not in this trip's destinations. | |

## 8. NFR liên quan
- NFR-GD1-06: không ghi đè âm thầm khi sửa từ hai thiết bị (`version` + khoá dòng chuyến đi).
- NFR-GD1-03: kiểm chủ chuyến đi trước mọi đọc/ghi (`lockForPlanning`).
- Coverage ≥85% cho `ActivityEdits` (bộ kiểm, `02-tech-stack.md`).
- Không log `placeId` kèm giờ của người dùng ngoài mức hiện có; log một dòng `itinerary edited tripId version`.

## 9. Acceptance Criteria (EARS)
- **AC-T025-1** — WHEN lưu đổi giờ một hoạt động rồi `GET …/itinerary` THE SYSTEM SHALL trả giờ mới và `version` cũ + 1 (AC-BE-38.1).
- **AC-T025-2** — WHEN lưu hoạt động chồng giờ, ngoài giờ mở cửa đã biết hoặc vào ngày đóng cửa THE SYSTEM SHALL trả `200` và cảnh báo `time_overlap` (kèm `relatedActivityId`) hoặc `outside_opening_hours` trên hoạt động đó (AC-BE-38.2, 38.3).
- **AC-T025-3** — WHEN `startTime` sau hoặc bằng `endTime` THE SYSTEM SHALL trả `422 ITINERARY_VALIDATION_FAILED` với fieldError `ITINERARY_ACTIVITY_TIME_INVALID` và không lưu phần nào (AC-BE-38.4; bằng nhau ⏳ CQ-IT-02).
- **AC-T025-4** — WHEN `version` khác bản hiện tại THE SYSTEM SHALL trả `409 ITINERARY_VERSION_CONFLICT` có `details.currentVersion` và không ghi đè (AC-BE-38.5).
- **AC-T025-5** — WHEN lưu sửa một hoạt động THE SYSTEM SHALL giữ nguyên mọi hoạt động khác, ngày, chặng liên tỉnh, gợi ý chưa xếp giờ, lưu trú, ăn uống (AC-BE-38.6).
- **AC-T025-6** — WHEN tập ngày sai, `id` lạ, `id` lặp hoặc giờ sai `HH:mm` THE SYSTEM SHALL trả `422` với fieldError tương ứng `ITINERARY_DAYS_MISMATCH`, `ITINERARY_ACTIVITY_NOT_FOUND`, `ITINERARY_ACTIVITY_DUPLICATED`, `ITINERARY_TIME_FORMAT_INVALID` (AC-BE-38.7).
- **AC-T025-7** — WHEN thêm hoạt động `id = null` có `placeId` thuộc dữ liệu điểm đến của chuyến đi THE SYSTEM SHALL lưu với `id` mới và `isManuallyEdited = true`; WHEN `placeId` ngoài dữ liệu đó THE SYSTEM SHALL trả fieldError `ITINERARY_PLACE_NOT_ALLOWED`, không lưu (AC-BE-39.1, 39.2).
- **AC-T025-8** — WHEN hoạt động có sẵn đổi ngày, giờ hoặc địa điểm THE SYSTEM SHALL đặt `isManuallyEdited = true`; WHEN request vắng `isPinned` THE SYSTEM SHALL giữ `isPinned` cũ; hoạt động cố định cũng sửa được (AC-BE-39.4).
- **AC-T025-9** — WHEN lưu xong THE SYSTEM SHALL trả `costEstimate` tính lại theo lịch mới, không đổi hoạt động nào khác (AC-BE-39.6).
- **AC-T025-10** — WHEN hoạt động của lịch trình vắng khỏi request THE SYSTEM SHALL xoá hoạt động đó.

## 10. Test Cases
**Unit — `ActivityEditsTest`** (hàm thuần, dữ liệu cố định):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-1 | Đổi giờ A 09:00–10:00 → 14:00–15:00; B gửi y nguyên | A sửa, `manuallyEdited = true`; B không có trong danh sách sửa | T025-1, T025-5 |
| TC-2 | B y nguyên, thêm `isPinned = true` | B đổi cờ ghim; `manuallyEdited` giữ `false` | T025-8 |
| TC-3 | A đang ghim, đổi giờ, request vắng `isPinned` | A sửa, `pinned` giữ `true`, `manuallyEdited = true` | T025-8 |
| TC-4 | Chuyển A sang ngày 2, cùng giờ | A đổi ngày, `manuallyEdited = true` | T025-8 |
| TC-5 | Request bỏ B | B trong danh sách xoá | T025-10 |
| TC-6 | `id = null`, `placeId` được phép, vắng `isPinned` | Một hoạt động mới, `manuallyEdited = true`, `pinned = false` | T025-7 |
| TC-7 | `startTime` 11:00, `endTime` 10:00 · bằng nhau 10:00–10:00 | `ITINERARY_ACTIVITY_TIME_INVALID` tại `days[0].activities[0].startTime` · cùng mã | T025-3 |
| TC-8 | `9:00` · `24:00` · `09:00:00` | `ITINERARY_TIME_FORMAT_INVALID` tại trường đó | T025-6 |
| TC-9 | Thiếu một ngày · thừa một ngày · trùng ngày · `date` sai định dạng | `ITINERARY_DAYS_MISMATCH` tại `days` | T025-6 |
| TC-10 | `id` không thuộc lịch trình · cùng `id` hai lần | `ITINERARY_ACTIVITY_NOT_FOUND` · `ITINERARY_ACTIVITY_DUPLICATED` tại lần thứ hai | T025-6 |
| TC-11 | Mới với `placeId` ngoài tập được phép · có sẵn đổi sang `placeId` ngoài tập · có sẵn giữ `placeId` ngoài tập | `ITINERARY_PLACE_NOT_ALLOWED` · `ITINERARY_PLACE_NOT_ALLOWED` · hợp lệ | T025-7 |
| TC-12 | Ba lỗi ở ba hoạt động khác nhau | `Invalid` có đủ 3 `fieldErrors`, không có `Plan` | T025-3, T025-6 |

**Integration — `ItineraryEditIT`** (Testcontainers PostGIS, lịch trình dựng bằng `ItineraryTestSupport`, Đà Nẵng mock `P01`, `P02`, `P04`):

| # | Tình huống | Kỳ vọng | AC |
|---|---|---|---|
| TC-13 | Đổi giờ một hoạt động, `version` đúng ⇒ `GET` | `200`, `version` + 1; `GET` thấy giờ mới | T025-1 |
| TC-14 | Đổi giờ để hai hoạt động giao nhau | `200`; hoạt động bắt đầu sau có `time_overlap` với `relatedActivityId` = hoạt động bắt đầu trước (`itinerary-api.md` §2.8; sửa 06/12/2026, bản trước ghi "cả hai trỏ nhau", trái contract) | T025-2 |
| TC-15 | Xếp hoạt động có giờ mở cửa đã biết ra ngoài giờ mở cửa | `200`, `outside_opening_hours` | T025-2 |
| TC-16 | Một hoạt động `startTime` sau `endTime`, hoạt động khác đổi giờ hợp lệ | `422` `ITINERARY_VALIDATION_FAILED`; `GET` y như trước, `version` không đổi | T025-3 |
| TC-17 | `version` cũ · hai `PUT` liên tiếp cùng `version` | `409`, `details.currentVersion` = bản hiện tại · lần hai `409`, không ghi đè | T025-4 |
| TC-18 | Sửa một hoạt động | Hoạt động khác giữ `id`, giờ, cờ; ngày, chặng, `unscheduledSuggestions`, `lodgingOptions` như trước | T025-5 |
| TC-19 | Thêm `id = null` với địa điểm có giá vé · `placeId` của điểm đến khác | `200`, hoạt động mới có `id`, `isManuallyEdited = true`, `costEstimate` tăng vé · `422` `ITINERARY_PLACE_NOT_ALLOWED` | T025-7, T025-9 |
| TC-20 | Bỏ một hoạt động khỏi request | `200`, `GET` không còn hoạt động đó | T025-10 |
| TC-21 | Chuyến đi của người khác · chưa có lịch trình · thiếu `version` | `404 TRIP_NOT_FOUND` · `404 ITINERARY_NOT_FOUND` · `422 COMMON_VALIDATION_FAILED` | T025-4 |

Hồi quy: `ItineraryQueryIT`, `ItinerarySelectionIT`, `RegeneratePlanJobIT` xanh. Gần SP-02 (lưu → mở lại được).

## 11. Giả định & Câu hỏi mở
- ⏳ **CQ-IT-02** — chủ dự án quyết. Tạm đường (a) theo CHECK có sẵn (§6). Chốt (b) ⇒ phiếu mới có migration, sửa TC-7, TC-16.
- ⏳ **CQ-IT-03** — thứ tự theo `startTime` như contract (§6).
- ⏳ **AC-BE-38.6 (phần chặng), AC-BE-39.5** — chưa có chặng nội thành (FR-BE-29 chưa làm, `itinerary-api.md` v0.3); chặng liên tỉnh gắn với ngày, không gắn hoạt động, nên không phải tính lại. Phiếu FR-BE-29 thêm bước lấy chặng liền kề sau khi lưu.
- 🟡 **A-T025-1** — Body thiếu trường bắt buộc hoặc sai kiểu (UUID, số) ⇒ `422 COMMON_VALIDATION_FAILED` / `400 COMMON_BAD_REQUEST` như các endpoint khác; §2.8 chỉ liệt kê lỗi nội dung.
- 🟡 **A-T025-2** — Kiểm địa điểm theo điểm đến **hiện tại** của chuyến đi, và chỉ cho hoạt động mới hoặc đổi địa điểm (FR-T025-3).
- Ghi chú TASK-023 (cảnh báo chồng giờ giữa hai hoạt động giữ lại): đã có khi đọc lịch trình vì `ActivityWarnings` tính trên mọi hoạt động; phiếu này không thêm gì.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/ItineraryController.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/api/dto/ActivitiesUpdateRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryService.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/domain/ActivityEdits.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryEntity.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityEntity.java` — sửa
- `src/test/java/com/aitravelplanner/itinerary/domain/ActivityEditsTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryEditIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/itinerary/api/ItineraryTestSupport.java` — sửa
- `docs/progress/journal/2026-12-05-task-025-manual-edit.md` — tạo mới
