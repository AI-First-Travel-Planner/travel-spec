# TASK-007: Sửa chuyến đi
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-005 (blocks) — dùng bảng `trip`/`trip_destination` (V5), `TripValidator`, `TripEntity`, `TripResponse`, mã `TRIP_VERSION_CONFLICT`/`TRIP_*` · TASK-006 (file) — cùng sửa `TripController.java`, `TripService.java`, `TripEntity.java`; TASK-006 đã xong nên chỉ là thứ tự
**Parallel**: no — đụng `TripController.java`, `TripService.java`, `TripEntity.java`, `TripValidator.java`, `TripValidatorTest.java` với TASK-005/TASK-006 (đã kiểm bằng task-collision.sh, xem §11); cả hai đã xong nên trùng này chỉ là thứ tự, không chặn

## 1. Mục đích & Phạm vi
Người dùng sửa được thông tin chuyến đi đã lưu (ngày, điểm đến và thứ tự, ngân sách, thông tin tuỳ chọn) từ màn `trip-form` chế độ sửa, và App nhắc nhập số người trước khi tạo lịch trình qua cùng endpoint. Sửa cùng lúc từ hai thiết bị: bản sau dựa trên phiên bản cũ bị từ chối, App tải lại — không ghi đè âm thầm.

**In-scope:**
- `PATCH /api/app/v1/trip/trips/{tripId}` (`trip-api.md` v0.1 §2.5), `Content-Type: application/merge-patch+json`: `version` bắt buộc + field bất kỳ của `TripInput`; field vắng = giữ, field tuỳ chọn `null` = xoá, `destinationIds` thay cả mảng.
- Kiểm hợp lệ trên chuyến đi **sau khi sửa** bằng `TripValidator` có sẵn; ⏳ `TRIP_START_DATE_IN_PAST` chỉ kiểm khi request có `startDate` (CQ-TR-03).
- Khoá lạc quan `version` (architecture §4): lệch ⇒ `409 TRIP_VERSION_CONFLICT` + `details.currentVersion`; thành công ⇒ `200 Trip`, `version` + 1, `updatedAt` mới.
- Hàm tính lý do lệch lịch trình (`dates_changed`, `destinations_changed`, `destination_order_changed`) theo bảng hiệu ứng §2.5 — chỉ ghi vào chuyến đi khi đã có lịch trình (§11 Q1).

**Out-of-scope:**
- Huỷ lượt tạo phương án đang chạy / bỏ phương án chờ chọn (AC-BE-18.5) → chưa có module `planner`; nối sau (§11).
- Tính lại chi phí khi đọc lịch trình (AC-BE-18.4), dùng `travelerCount` khi tạo job (AC-BE-18.6) → module `itinerary`/`planner`.
- `hasItinerary`/`planning` lấy từ dữ liệu thật → module `itinerary`/`planner`. Trong task này `hasItinerary = false`, `planning = null` như TASK-005/006.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-27 (AC-F27.2, F27.4) · F-GD1-33 (AC-F33.2, F33.5) · F-GD1-28 (AC-F28.8, F28.9) · F-GD1-13 (AC-F13.1) · FL-15 | AC-F28.8 phần tính lại chi phí, AC-F13.1 phần tạo job thuộc `itinerary`/`planner` |
| BRD | BRULE-ATP-01, 24, 25, 26, 48 · R-03, R-05 | |
| PRD hệ | FR-BE-18 (AC-BE-18.1, 18.2, 18.3 phần tính lý do, 18.7 vế CQ-TR-03) | AC-BE-18.3 phần "đã có lịch trình", 18.4, 18.5, 18.6, 18.7 vế CQ-TR-04 chờ module `itinerary`/`planner` |
| NFR | NFR-GD1-06 (OQ-25) · NFR-ATP-10 · NFR-GD1-03 | |
| ADR | ADR-E02 (Accepted) | Không phụ thuộc E03/E04/E06 |
| Architecture | §4 Data model, dòng "Chuyến đi" (`trip.version` cho khoá lạc quan, lệch ⇒ 409) · §2 Module | Module `trip` (rule 03) |
| Contract | `trip-api.md` v0.1 §2.5, §3.2, §3.4, §4, §5 (dòng `PATCH`) · `account-api.md` v0.2 §4.1 | |
| Design (consumer) | `afp-design/app/pages/trip-form.md` (chế độ sửa, ST-CONFLICT, MSG-TRIP-MISMATCH-PREVIEW, MSG-TRIP-DISCARD-PLANS) · `trip-detail.md` | Consumer: afp-app |
| TEST_PLAN | (c) "Người dùng A không đọc được chuyến đi của B" (A không sửa được chuyến đi của B) | Không có SP-* riêng cho sửa chuyến đi; SP-02 phần mở lại dùng `GET` (TASK-006) |
| Chain | none | TASK-005 dựng schema + tạo/xem; TASK-006 danh sách/xoá; task `planner`/`itinerary` nối hiệu ứng huỷ lượt + `hasItinerary` |

## 3. Yêu cầu chức năng
- **FR-T007-1 — Đọc request merge-patch.** Body phải là một đối tượng JSON (`Content-Type: application/merge-patch+json`). `version` vắng hoặc `null` ⇒ `422 COMMON_VALIDATION_FAILED` (fieldError `version`). Từng field có mặt phải đúng kiểu JSON như `POST` (TASK-005 §6): chuỗi cho ngày/giờ/enum/id, số nguyên cho `version`/`budgetVnd`/`travelerCount`, mảng chuỗi cho `destinationIds`/`interests`, hoặc `null`; sai kiểu, body không phải đối tượng, JSON hỏng, sai `Content-Type` ⇒ `400 COMMON_BAD_REQUEST`. Field lạ (vd `id`, `hasItinerary`) bị bỏ qua như `POST`.
- **FR-T007-2 — Gộp vào chuyến đi hiện tại.** Field vắng = giữ giá trị đang lưu. Field tuỳ chọn (`departureTime`, `returnTime`, `travelerCount`, `interests`, `preferredTransport`) gửi `null` = xoá giá trị. Field bắt buộc (`destinationIds`, `startDate`, `endDate`, `budgetVnd`) gửi `null` = thiếu ⇒ `TRIP_FIELD_REQUIRED` tại trường. `destinationIds` thay cả mảng theo thứ tự gửi lên.
- **FR-T007-3 — Kiểm hợp lệ sau khi sửa.** Chạy `TripValidator` trên chuyến đi đã gộp, đủ mọi luật §2.2 và trả mọi lỗi cùng lúc trong `422 TRIP_VALIDATION_FAILED` + `details.fieldErrors`; không ghi gì khi lỗi. ⏳ `TRIP_START_DATE_IN_PAST` chỉ kiểm khi request có `startDate` (CQ-TR-03) — chuyến đi đã bắt đầu vẫn sửa được ngân sách, số người.
- **FR-T007-4 — Khoá lạc quan.** `version` trong request khác `version` đang lưu ⇒ `409 TRIP_VERSION_CONFLICT` + `details.currentVersion` (số nguyên), không ghi gì. Hai lệnh `PATCH` cùng `version` chạy gần như đồng thời ⇒ đúng một lệnh `200`, lệnh còn lại `409` (không ghi đè — OQ-25, NFR-GD1-06). Chuyến đi không có, của người khác, hoặc `tripId` không phải UUID ⇒ `404 TRIP_NOT_FOUND` (R-03).
- **FR-T007-5 — Lưu và trả kết quả.** Thành công ⇒ `200` với `Trip` (§3.4) đủ 19 field như `GET` chi tiết: `version` = cũ + 1, `updatedAt` = thời điểm sửa, `createdAt`, `id`, `timezone` giữ nguyên; `trip_destination` thay bằng danh sách mới theo thứ tự (`position` 1..n). `GET` chi tiết sau đó trả đúng giá trị mới; chuyến đi lên đầu `GET /trips` (sắp `updatedAt`).
- **FR-T007-6 — Hiệu ứng lệch lịch trình.** Hàm thuần tính lý do lệch giữa chuyến đi trước và sau khi sửa: đổi `startDate` hoặc `endDate` ⇒ `dates_changed`; tập điểm đến khác ⇒ `destinations_changed`; cùng tập, khác thứ tự ⇒ `destination_order_changed`. Chỉ khi chuyến đi **đã có lịch trình** mới ghi `itineraryMismatch = true` và hợp lý do mới với lý do đang lưu; chưa có lịch trình ⇒ giữ nguyên `itineraryMismatch`/`itineraryMismatchReasons` (§11 Q1). Task này `hasItinerary` luôn `false` ⇒ cột không đổi.

## 4. Giao diện & Trạng thái
n/a (Backend). App — `trip-form` chế độ sửa:
- Đang chờ response ⇒ nút "Lưu thay đổi" đang xử lý (Đang tải). Rỗng: không áp dụng (form sửa luôn có dữ liệu từ `GET`).
- `200` ⇒ về màn trước + snackbar MSG-SAVED; App dùng `version` mới cho lần sửa sau.
- `422 TRIP_VALIDATION_FAILED` ⇒ lỗi dưới từng trường theo `fieldErrors[].code` (bảng thông điệp `trip-form.md`); `409 TRIP_VERSION_CONFLICT` ⇒ ST-CONFLICT (tải lại bằng `GET`); `404` ⇒ chuyến đi không còn; lỗi khác ⇒ snackbar MSG-ERR kèm `correlationId`.
- Không tới được máy chủ ⇒ snackbar MSG-NET, giữ dữ liệu đang nhập (App tự xử, Backend không có nhánh riêng).
- Banner MSG-TRIP-MISMATCH-PREVIEW / hộp thoại MSG-TRIP-DISCARD-PLANS do App quyết trước khi gửi, dựa trên `hasItinerary`/`planning` của `GET` — task này luôn `false`/`null` nên App không hiện.

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `PATCH /api/app/v1/trip/trips/{tripId}`
Header: `Authorization: Bearer` · `Content-Type: application/merge-patch+json`. Không `Idempotency-Key` (contract §2.5: gửi lại cùng body với `version` cũ ⇒ `409`).
Path: `tripId` string.

Request body (đối tượng JSON, mọi field trừ `version` đều có thể vắng):

| Field | Kiểu | Bắt buộc | Vắng | `null` | Ràng buộc (kiểm trên chuyến đi sau khi sửa) |
|---|---|---|---|---|---|
| `version` | integer | ✔ | `422 COMMON_VALIDATION_FAILED` | `422 COMMON_VALIDATION_FAILED` | = `version` đang lưu, khác ⇒ `409` |
| `destinationIds` | UUIDv7[] | — | giữ | `TRIP_FIELD_REQUIRED` | 1–5, có thứ tự, không trùng, trong danh mục, ≤ số ngày lịch |
| `startDate` | `YYYY-MM-DD` | — | giữ (không kiểm "trước hôm nay") | `TRIP_FIELD_REQUIRED` | Có trong request ⇒ không trước hôm nay (`Asia/Ho_Chi_Minh`) |
| `endDate` | `YYYY-MM-DD` | — | giữ | `TRIP_FIELD_REQUIRED` | ≥ `startDate`; ≤ 14 ngày lịch |
| `budgetVnd` | integer | — | giữ | `TRIP_FIELD_REQUIRED` | > 0 |
| `departureTime` | `HH:mm` \| null | — | giữ | xoá | |
| `returnTime` | `HH:mm` \| null | — | giữ | xoá | |
| `travelerCount` | integer \| null | — | giữ | xoá | 1–20 |
| `interests` | `Interest[]` \| null | — | giữ | xoá | 1–8, `[]` ⇒ `TRIP_INTERESTS_EMPTY` |
| `preferredTransport` | `TransportMode` \| null | — | giữ | xoá | enum |

Ví dụ contract: `{ "version": 3, "travelerCount": 3 }`.

Response `200` (envelope `{success, data}`), `data: Trip` (§3.4) — cùng shape `GET /trips/{tripId}` (TASK-005 §5.2):

| Field | Kiểu | Null | Giá trị trong task này |
|---|---|---|---|
| `id` | UUIDv7 | — | không đổi |
| `version` | integer | — | cũ + 1 |
| `destinations` | `{ destinationId, name, order }[]` | — | theo `destinationIds` sau khi sửa, `order` 1..n |
| `startDate`, `endDate` | `YYYY-MM-DD` | — | |
| `calendarDays` | integer | — | `endDate − startDate + 1` |
| `timezone` | IANA | — | `Asia/Ho_Chi_Minh`, không đổi |
| `budgetVnd` | integer | — | |
| `departureTime`, `returnTime` | `HH:mm` | ✔ | |
| `travelerCount` | integer | ✔ | |
| `interests` | `Interest[]` | ✔ | |
| `preferredTransport` | `TransportMode` | ✔ | |
| `hasItinerary` | boolean | — | `false` |
| `itineraryMismatch` | boolean | — | cột `itinerary_mismatch` (không đổi khi chưa có lịch trình) |
| `itineraryMismatchReasons` | enum[] | — | cột `itinerary_mismatch_reasons` (`[]`) |
| `planning` | `PlanningSummary` | ✔ | `null` |
| `createdAt` | ISO UTC | — | không đổi |
| `updatedAt` | ISO UTC | — | thời điểm sửa |

Lỗi `409`: `error.details.currentVersion` integer (+ `correlationId` chung).

### 5.2 Mock (§5)
Dòng `PATCH với version khác version hiện tại ⇒ 409 TRIP_VERSION_CONFLICT` được phủ bởi máy chủ thật (không cần mock riêng). Chuyến đi `…0000000b0001` chưa seed — như TASK-005 §11.

## 5b. Data model & Migration
**Module sở hữu:** `trip` (rule 03).

**Diff với schema thật:** dùng nguyên `V5__trip.sql` — cột `version integer NOT NULL DEFAULT 1` + `CHECK (version >= 1)`, `updated_at`, `itinerary_mismatch`, `itinerary_mismatch_reasons` đã có; `trip_destination` PK `(trip_id, position)`, UNIQUE `(trip_id, destination_id)`. **Không có migration mới**, không thêm cột.

- `TripEntity.version`: thêm `@Version` (khoá lạc quan của JPA — architecture §4) ⇒ câu `UPDATE` có `WHERE version = ?` và tự tăng 1; bản ghi tạo mới vẫn `version = 1`.
- `TripEntity.destinations` (`@ElementCollection` dạng bag): sửa danh sách ⇒ Hibernate xoá mọi dòng `trip_destination` của chuyến đi rồi chèn lại theo `position` mới, trong cùng giao dịch, xoá trước chèn ⇒ không vướng PK/UNIQUE khi đổi thứ tự. Không đổi mapping cột.

## 6. Quy tắc nghiệp vụ & Biên
- **Thứ tự xử lý:** token (TASK-002) → có tài khoản (TASK-003) → đọc body (`400`) → `version` có mặt (`422 COMMON_VALIDATION_FAILED`) → parse `tripId` + tìm chuyến đi `WHERE id = ? AND account_id = ?` (`404`) → so `version` (`409`) → gộp + kiểm hợp lệ (`422 TRIP_VALIDATION_FAILED`) → lưu. Request vừa lệch `version` vừa sai dữ liệu ⇒ `409` (App phải tải lại trước).
- **Merge-patch:** phân biệt field vắng và field `null` bằng cách đọc body thành cây JSON (không qua record có field `null` mặc định). Kiểu JSON kiểm chặt như `POST` (`StrictString`/`StrictInteger`/`StrictLong` của TASK-005): `"3"`/`3.5` cho số nguyên, `20261201` cho ngày ⇒ `400`.
- **`version`** là số nguyên JSON; `0`, số âm hoặc số lớn hơn `version` đang lưu ⇒ khác ⇒ `409` (không có nhánh `422` riêng). Ngoài khoảng `int` ⇒ `400`.
- **Gộp:** giá trị đang lưu đưa về dạng thô như request (ngày `YYYY-MM-DD`, giờ `HH:mm`, enum chuỗi, id chuỗi) rồi chạy cùng `TripValidator` ⇒ một bộ luật duy nhất cho `POST` và `PATCH`. Field không gửi luôn hợp lệ với chính nó, trừ quan hệ giữa các field (vd chỉ đổi `endDate` làm vượt 14 ngày, hoặc chỉ thêm điểm đến làm vượt số ngày) — vẫn báo lỗi tại trường theo §2.2.
- **CQ-TR-03:** `TripValidator` nhận thêm cờ "kiểm ngày đi trước hôm nay"; `POST` luôn bật, `PATCH` bật khi request có `startDate` (kể cả gửi lại đúng giá trị cũ). Không có `startDate` trong request ⇒ chuyến đi đã bắt đầu vẫn sửa được.
- **Không đổi gì vẫn tăng version:** body chỉ có `version` (hoặc mọi field trùng giá trị cũ) ⇒ `200`, `version` + 1, `updatedAt` mới — contract §2.5 "`version` tăng 1" không có ngoại lệ; App so `version` để biết có bản mới.
- **Đồng thời:** đọc–so–ghi trong một giao dịch; `@Version` làm câu `UPDATE … WHERE id = ? AND version = ?`. Lệnh thua cuộc (0 dòng) ⇒ đọc lại `version` hiện tại ⇒ `409` + `currentVersion` (chuyến đi vừa bị xoá ⇒ `404`).
- **`updatedAt` = `Instant.now(clock)`** cắt tới mili-giây, UTC. `createdAt`, `id`, `account_id`, `timezone` không bao giờ đổi qua `PATCH`.
- **Lý do lệch (FR-T007-6):** hàm thuần nhận (ngày + danh sách điểm đến) trước và sau; thứ tự lý do theo enum contract (`dates_changed`, `destinations_changed`, `destination_order_changed`), không trùng. Hợp với lý do đang lưu (không xoá lý do cũ — chỉ tạo lại lịch trình mới xoá cờ, việc của module `itinerary`). Đổi `budgetVnd`/`travelerCount`/field tuỳ chọn không tạo lý do (AC-F28.8: chi phí tính lại khi đọc).
- **R-03:** chuyến đi của người khác ⇒ `404`, không lộ là có tồn tại; không ghi gì.
- Không log body; log `tripId` + `version` mới.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. | `details.fieldErrors` theo bảng §2.2 (mã `TRIP_FIELD_REQUIRED` … `TRIP_ENUM_INVALID`, đã có); không ghi gì |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Không có / của người khác / id hỏng |
| `TRIP_VERSION_CONFLICT` | 409 | Chuyến đi vừa được sửa ở thiết bị khác. Vui lòng tải lại. | The trip was changed on another device. Please reload. | `details.currentVersion`; App hiện ST-CONFLICT và `GET` lại |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | Thiếu `version` hoặc `version: null` |
| `COMMON_BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. | Malformed request. | JSON hỏng, sai kiểu, body không phải đối tượng, sai `Content-Type` |
| `ACCOUNT_NOT_REGISTERED` | 403 | (TASK-003) | | |
| `AUTH_TOKEN_MISSING` · `AUTH_*` | 401 | (TASK-002) | | |

Không thêm mã mới vào `ErrorCode` (mọi mã trên đã có).

## 8. NFR liên quan
- NFR-GD1-06 / OQ-25: sửa từ hai thiết bị ⇒ báo xung đột, không ghi đè.
- NFR-ATP-10: p95 < 2 giây — 1 đọc chuyến đi theo PK + 1 đọc danh mục (6 dòng) + 1 `UPDATE trip` + xoá/chèn ≤ 5 dòng `trip_destination` khi đổi điểm đến.
- NFR-GD1-03 / R-03: chỉ sửa chuyến đi của chính mình.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN A gửi `PATCH` chuyến đi của A với `{ "version": 1, "travelerCount": 3 }` THE SYSTEM SHALL trả `200` `Trip` có `travelerCount = 3`, `version = 2`, `updatedAt` mới, mọi field khác giữ nguyên (AC-BE-18.1, AC-F13.1 phần lưu số người).
- [ ] WHEN `PATCH` thành công THE SYSTEM SHALL trả đủ 19 field `Trip` §3.4 như `GET` chi tiết, và `GET /trip/trips/{tripId}` sau đó trả đúng giá trị mới (AC-F27.2).
- [ ] WHEN gửi field tuỳ chọn với `null` THE SYSTEM SHALL xoá giá trị đó; WHEN field vắng THE SYSTEM SHALL giữ giá trị đang lưu.
- [ ] WHEN gửi `destinationIds` theo thứ tự mới THE SYSTEM SHALL lưu và trả `destinations` theo đúng thứ tự mới (`order` 1..n), kể cả khi chỉ đảo thứ tự cùng tập điểm đến (AC-F33.2 phần lưu thứ tự).
- [ ] WHEN dữ liệu sau khi sửa vi phạm luật §2.2 (vd chỉ đổi `endDate` làm quá 14 ngày, 3 điểm đến cho 2 ngày, `budgetVnd: 0`, `startDate: null`) THE SYSTEM SHALL trả `422 TRIP_VALIDATION_FAILED` với đúng fieldError và không ghi gì (AC-BE-18.1, AC-F27.2).
- [ ] WHEN chuyến đi có `startDate` trước hôm nay và request không có `startDate` THE SYSTEM SHALL cho sửa `budgetVnd`/`travelerCount` (`200`); WHEN request có `startDate` trước hôm nay THE SYSTEM SHALL trả fieldError `TRIP_START_DATE_IN_PAST` (AC-BE-18.7 ⏳ CQ-TR-03).
- [ ] WHEN `version` khác `version` đang lưu THE SYSTEM SHALL trả `409 TRIP_VERSION_CONFLICT` với `details.currentVersion` = version đang lưu và không ghi gì (AC-BE-18.2, OQ-25).
- [ ] WHEN gửi lại đúng body vừa thành công (cùng `version` cũ) THE SYSTEM SHALL trả `409 TRIP_VERSION_CONFLICT` (contract §2.5 Idempotency).
- [ ] WHEN thiếu `version` hoặc `version: null` THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED`.
- [ ] WHEN JSON sai kiểu (vd `version: "1"`, `budgetVnd: 10.5`), body không phải đối tượng, hoặc `Content-Type` không phải `application/merge-patch+json` THE SYSTEM SHALL trả `400 COMMON_BAD_REQUEST`.
- [ ] WHEN B gửi `PATCH` chuyến đi của A, hoặc `tripId` không tồn tại / không phải UUID THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` và chuyến đi của A không đổi (R-03).
- [ ] WHEN chuyến đi chưa có lịch trình và người dùng đổi ngày hoặc điểm đến THE SYSTEM SHALL giữ `itineraryMismatch = false`, `itineraryMismatchReasons = []` (§11 Q1).
- [ ] WHEN so chuyến đi trước và sau khi sửa THE SYSTEM SHALL tính lý do: đổi `startDate`/`endDate` ⇒ `dates_changed`; tập điểm đến khác ⇒ `destinations_changed`; cùng tập khác thứ tự ⇒ `destination_order_changed`; chỉ đổi ngân sách/số người/tuỳ chọn ⇒ không lý do (AC-BE-18.3 phần tính lý do, AC-F27.4, F33.5 — áp khi có lịch trình).
- [ ] WHEN hai lệnh ghi cùng dựa trên một `version` THE SYSTEM SHALL chỉ chấp nhận một lệnh; lệnh còn lại không ghi đè (NFR-GD1-06).
- [ ] WHEN không có token THE SYSTEM SHALL trả `401 AUTH_TOKEN_MISSING`; WHEN token hợp lệ nhưng chưa có tài khoản ATP THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED`.

## 10. Test Cases (≥3)
- [ ] Write test: `UpdateTripIT` — tạo chuyến 2 điểm đến bằng `POST` rồi: `{version:1, travelerCount:3}` ⇒ 200, `version = 2`, `travelerCount = 3`, `updatedAt` > `createdAt`, `createdAt`/`id` giữ, đúng tập 19 key; `GET` chi tiết khớp; `{version:2, returnTime:null}` ⇒ `returnTime` `null`, field vắng giữ; đảo `destinationIds` ⇒ `destinations[*].destinationId` theo thứ tự mới, `order = [1, 2]`, `trip_destination` đúng `position`; đổi sang 3 điểm đến (đủ ngày) ⇒ lưu 3 dòng; `endDate` làm quá 14 ngày ⇒ 422 fieldError `endDate`/`TRIP_TOO_MANY_DAYS`, `version` trong DB không đổi; 3 điểm đến cho 2 ngày ⇒ `TRIP_DESTINATIONS_EXCEED_DAYS`; `budgetVnd: 0` ⇒ `TRIP_BUDGET_NOT_POSITIVE`; `startDate: null` ⇒ `TRIP_FIELD_REQUIRED`; `interests: []` ⇒ `TRIP_INTERESTS_EMPTY`; JDBC đặt `start_date` = hôm qua ⇒ `{budgetVnd}` ⇒ 200, `{startDate: hôm qua}` ⇒ `TRIP_START_DATE_IN_PAST`; `version` cũ ⇒ 409 `details.currentVersion` đúng, DB không đổi; gửi lại body vừa thành công ⇒ 409; thiếu `version`, `version: null` ⇒ 422 `COMMON_VALIDATION_FAILED`; `version: "1"`, `budgetVnd: 10.5`, body `[]`, `Content-Type: application/json` ⇒ 400; B sửa chuyến của A ⇒ 404 và DB không đổi; UUID ngẫu nhiên, `abc` ⇒ 404; đổi ngày + điểm đến ⇒ `itineraryMismatch = false`, `itineraryMismatchReasons = []`; sau `PATCH` chuyến đi đứng đầu `GET /trips`; không token ⇒ 401; `mock:google-new` ⇒ 403.
- [ ] Write test: `UpdateTripIT` (khoá lạc quan ở tầng lưu) — nạp `TripEntity` trong một giao dịch, JDBC tăng `version` của dòng đó, sửa entity và flush ⇒ `ObjectOptimisticLockingFailureException`, dòng giữ giá trị của lần ghi kia; tạo mới qua `POST` vẫn có `version = 1`.
- [ ] Write test: `TripPatchRequestTest` (unit, `ObjectMapper` của ứng dụng) — field vắng ≠ field `null`; `version` vắng/`null` ⇒ lỗi `COMMON_VALIDATION_FAILED`; `version: "1"`, `version: 1.5`, `budgetVnd: 10.5`, `travelerCount: "3"`, `startDate: 20261201`, `destinationIds: "x"`, `destinationIds: [1]`, `interests: [true]` ⇒ lỗi `400`; gộp vào chuyến đi hiện tại ⇒ `TripValidator.Input` đúng giá trị (giữ/ghi đè/xoá), cờ kiểm ngày đi chỉ bật khi có `startDate`.
- [ ] Write test: `ItineraryMismatchTest` (unit, hàm thuần) — đổi `startDate` ⇒ `[dates_changed]`; đổi `endDate` ⇒ `[dates_changed]`; thêm/bớt/thay điểm đến ⇒ `[destinations_changed]`; đảo thứ tự ⇒ `[destination_order_changed]`; đổi ngày + thay điểm đến ⇒ `[dates_changed, destinations_changed]`; không đổi ⇒ `[]`; hợp với lý do đang lưu không trùng, đúng thứ tự enum; `hasItinerary = false` ⇒ giữ nguyên cờ và lý do đang lưu.
- [ ] Write test: `TripValidatorTest` (bổ sung, giữ nguyên case cũ) — cờ kiểm ngày đi tắt ⇒ `startDate` hôm qua không báo `TRIP_START_DATE_IN_PAST`, các luật khác vẫn chạy (vd `endDate` trước `startDate` vẫn `TRIP_END_BEFORE_START`); cờ bật ⇒ hành vi như `POST`.

**Map TEST_PLAN:** (c) "Người dùng A không đọc được chuyến đi của B" (A/B sửa chéo ⇒ 404). Không có SP-* riêng cho sửa chuyến đi. Không có AI ⇒ không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
- **Q1 — Cờ lệch khi chưa có lịch trình** (đã chốt 13/11/2026: đường (a)):
  - **(a) Không gắn cờ khi chưa có lịch trình — đề xuất.** Bảng hiệu ứng §2.5 chỉ đặt `itineraryMismatch = true` ở cột "Chuyến đi đã có lịch trình"; §3.4 định nghĩa cờ là "Lịch trình lệch thông tin chuyến đi" và lý do "rỗng khi không lệch" — không có lịch trình thì không có gì để lệch. Code tính lý do bằng hàm thuần (FR-T007-6) và chỉ ghi khi `hasItinerary`; task `itinerary` chỉ cần nối nguồn `hasItinerary`. Trong task này cột không bao giờ đổi.
  - (b) Gắn sẵn cờ mọi lần đổi ngày/điểm đến; task `itinerary` xoá cờ khi tạo lịch trình. Lệch contract (App sẽ hiện chip "Lệch" cho chuyến đi chưa có lịch trình — `trip-list.md`), nên không chọn.
- **Huỷ lượt tạo phương án / bỏ phương án chờ chọn** (AC-BE-18.5, cột 3 bảng hiệu ứng §2.5) — chưa có module `planner`. Khi có: `TripService.update` gọi service `planner` trong cùng giao dịch khi đổi ngày/điểm đến/ngân sách/số người (rule 03 luật 4, không ghi thẳng bảng của module khác), `cancelReason = trip_changed`. ⏳ CQ-TR-04: đổi giờ đi/về, sở thích, phương tiện không huỷ.
- **Tính lại chi phí khi đọc lịch trình (AC-BE-18.4)** và **dùng `travelerCount` khi tạo job (AC-BE-18.6)** — việc của module `itinerary`/`planner`; task này chỉ lưu giá trị mới.
- **CQ-TR-03** — theo contract: `TRIP_START_DATE_IN_PAST` chỉ kiểm khi request có `startDate`. Gửi lại đúng `startDate` cũ đã qua ⇒ vẫn báo lỗi (App không nên gửi field không đổi). Chốt khác ⇒ chỉ đổi điều kiện bật cờ.
- **Không đổi gì vẫn tăng `version`** — contract không có ngoại lệ; đơn giản cho App. Chốt khác ⇒ so trước khi lưu.
- **`version` lệch + dữ liệu sai ⇒ `409` trước `422`** — App phải tải lại trước khi sửa tiếp; lỗi trường trên dữ liệu cũ vô nghĩa.
- **Sai `Content-Type` ⇒ `400 COMMON_BAD_REQUEST`** — handler chung đã map `HttpMediaTypeNotSupportedException` sang mã này (contract không nêu mã riêng). Không nhận `application/json` cho `PATCH`.
- **Thiếu `version` ⇒ `422 COMMON_VALIDATION_FAILED` kèm `details.fieldErrors = [{field: "version", code: "COMMON_VALIDATION_FAILED"}]`** — contract chỉ nêu mã; kèm `fieldErrors` theo đúng shape bộ xử lý chung đang trả cho `COMMON_VALIDATION_FAILED` (lỗi binding), không thêm mã mới.
- **Field lạ bị bỏ qua** — như `POST` (TASK-005); body có `id`, `hasItinerary`, `itineraryMismatch` không đổi được các cột đó.
- **Khoá lạc quan bằng `@Version`** — đúng architecture §4 ("`trip.version` cho khoá lạc quan, lệch ⇒ 409"); không phải quyết định kiến trúc mới. TASK-005 đã để cột `version` sẵn nhưng chưa gắn `@Version`.
- **`StrictString`/`StrictInteger`/`StrictLong`** — đang là lớp lồng trong `TripRequest`; BUG-001 (PR riêng, chưa merge) đưa về `common/api/json`. Task này đọc cây JSON nên kiểm kiểu trực tiếp trên node (cùng luật), không phụ thuộc vị trí các lớp đó; khi BUG-001 merge không có xung đột file.
- **registry.md** — đóng task đổi dòng `PATCH /trip/trips/{tripId}` sang `impl` trong PR spec đi cặp (rule 09).
- **Parallel** — `bash .claude/skills/_shared/task-collision.sh "Nền" TASK-007`: trùng `TripController.java`, `TripService.java`, `TripEntity.java` với TASK-005, TASK-006; `TripValidator.java`, `TripValidatorTest.java` với TASK-005 (kết quả dán ở phần trình duyệt). Cả hai đã xong (PR mở) ⇒ chỉ là thứ tự.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — sửa (thêm `PATCH /trips/{tripId}`, `consumes = application/merge-patch+json`)
- `src/main/java/com/aitravelplanner/trip/api/dto/TripPatchRequest.java` — tạo mới (đọc cây JSON ⇒ `TripPatch`, kiểm kiểu chặt, `version` bắt buộc)
- `src/main/java/com/aitravelplanner/trip/application/TripPatch.java` — tạo mới (`version` + field có mặt; gộp với `Trip` hiện tại ⇒ `TripValidator.Input` + cờ kiểm ngày đi)
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa (thêm `update`: tìm, so `version`, gộp, kiểm, lưu, `409` khi thua cuộc)
- `src/main/java/com/aitravelplanner/trip/application/TripValidator.java` — sửa (thêm cờ kiểm `TRIP_START_DATE_IN_PAST`; `POST` giữ hành vi cũ)
- `src/main/java/com/aitravelplanner/trip/domain/ItineraryMismatch.java` — tạo mới (hàm thuần tính lý do lệch + hợp lý do)
- `src/main/java/com/aitravelplanner/trip/persistence/TripEntity.java` — sửa (`@Version`, áp bản sửa: field, điểm đến, cờ lệch, `updatedAt`)
- `src/test/java/com/aitravelplanner/trip/api/UpdateTripIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/dto/TripPatchRequestTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/domain/ItineraryMismatchTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/application/TripValidatorTest.java` — sửa (thêm case cờ kiểm ngày đi)
- `docs/progress/journal/2026-11-09-task-007-trip-update.md` — tạo mới
