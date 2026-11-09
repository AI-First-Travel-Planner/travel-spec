# TASK-006: Danh sách chuyến đi và xoá chuyến đi
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-005 (blocks) — dùng bảng `trip`/`trip_destination` (V5, index `ix_trip_account_updated`), `TripService`, `TripRepository`, `TripController`, `DestinationService`, mã `TRIP_NOT_FOUND`
**Parallel**: no — đụng `TripController.java`, `TripService.java`, `TripRepository.java`, `TripEntity.java` với TASK-005 (đã kiểm bằng task-collision.sh, xem §11); TASK-005 đã xong nên trùng này chỉ là thứ tự, không chặn

## 1. Mục đích & Phạm vi
Người dùng đã đăng ký thấy danh sách mọi chuyến đi của mình (trên mọi thiết bị, tới khi tự xoá) và xoá được một chuyến đi sau khi xác nhận trên App. Đây là màn chính sau đăng nhập (`trip-list`) và hành động "Xoá chuyến đi" ở `trip-detail`.

**In-scope:**
- `GET /api/app/v1/trip/trips` (`trip-api.md` §2.3) — `TripSummary[]` (§3.5) + `pagination`, chỉ chuyến đi của người gọi, sắp ⏳ `updatedAt` giảm dần (CQ-TR-02).
- `DELETE /api/app/v1/trip/trips/{tripId}` (§2.6) — xoá hẳn `trip` + `trip_destination`, trả `{id, deletedAt}`.

**Out-of-scope:**
- `PATCH /trip/trips/{tripId}` (§2.5) → TASK-007 (có `version`/`409` và bảng hiệu ứng lifecycle).
- Huỷ lượt tạo phương án đang chạy, xoá lịch trình, phương án chờ chọn, báo cáo phương án khi xoá (AC-BE-19.1 phần lịch trình, 19.2, 19.5 · CQ-TR-05) → nối khi có module `planner`/`itinerary` (§11).
- `hasItinerary`, `planning` lấy từ dữ liệu thật → khi có module `itinerary`/`planner`. Trong task này `hasItinerary = false`, `planning = null` như TASK-005.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-27 (AC-F27.1, F27.3) · F-GD1-26 (AC-F26.4, F26.5) · FL-15 | |
| BRD | BRULE-ATP-09, 36 · R-03 | |
| PRD hệ | FR-BE-17 (AC-BE-17.1, 17.2, 17.5) · FR-BE-19 (AC-BE-19.1 phần chuyến đi, 19.3, 19.4) · R-03 | AC-BE-19.1 phần lịch trình, 19.2, 19.5 chờ module `planner`/`itinerary` |
| NFR | NFR-ATP-10 · NFR-GD1-03 | |
| ADR | ADR-E02 (Accepted) | Không phụ thuộc E03/E04/E06 |
| Architecture | §4 Data model, dòng "Chuyến đi" · §2 Module | Module `trip` (rule 03) |
| Contract | `trip-api.md` v0.1 §2.3, §2.6, §3.4, §3.5, §4 · `account-api.md` v0.2 §4.1 · `_conventions.md` §3 (phân trang) | |
| Design (consumer) | `afp-design/app/pages/trip-list.md`, `trip-detail.md` (MSG-TRIP-DELETE) | Consumer: afp-app |
| TEST_PLAN | SP-02 (bước "mở lại được" — chuyến đi hiện trong danh sách) · (c) "Người dùng A không đọc được chuyến đi của B" | Phần chọn/lưu phương án của SP-02 thuộc module `itinerary` |
| Chain | none | TASK-005 (đã xong) dựng schema + tạo/xem; TASK-007 (`PATCH`) viết riêng |

## 3. Yêu cầu chức năng
- **FR-T006-1** — `GET /trips` trả chỉ chuyến đi của tài khoản trong token, sắp `updatedAt` giảm dần (bằng nhau thì `id` giảm dần — UUIDv7 nên chuyến tạo sau đứng trước), phân trang `limit` 1–50 (mặc định 20), `offset` ≥ 0 (mặc định 0), `pagination.total` = số chuyến đi của người gọi.
- **FR-T006-2** — Mỗi phần tử là `TripSummary` đủ 10 field §3.5: `destinations` theo thứ tự người dùng (tên lấy từ danh mục), `calendarDays` tính như TASK-005, `itineraryMismatch` đọc từ cột, `hasItinerary = false`, `planning = null` (vẫn serialize ra).
- **FR-T006-3** — `limit`/`offset` ngoài khoảng ⇒ `422 COMMON_VALIDATION_FAILED` (cùng cách `GET /destinations`, TASK-005 §11). Không có chuyến đi nào hoặc `offset ≥ total` ⇒ `data = []`.
- **FR-T006-4** — `DELETE /trips/{tripId}` với chuyến đi của người gọi xoá `trip` và `trip_destination` (FK `ON DELETE CASCADE`) trong một giao dịch, trả `200 {id, deletedAt}`; sau đó `GET /trips/{tripId}` ⇒ `404`, chuyến đi không còn trong `GET /trips`.
- **FR-T006-5** — `DELETE` chuyến đi không có, đã xoá, của người khác, hoặc `tripId` không phải UUID ⇒ `404 TRIP_NOT_FOUND`, không xoá gì. Lệnh xoá lọc `id` **và** `account_id` trong cùng câu SQL (R-03).

## 4. Giao diện & Trạng thái
n/a (Backend). App:
- `trip-list` — `200` có phần tử ⇒ danh sách `TripCard`; đang chờ response ⇒ Đang tải (skeleton); `data = []` (và `offset = 0`) ⇒ Rỗng; `4xx`/`5xx` ⇒ ST-ERROR kèm `correlationId`; không tới được máy chủ ⇒ ST-OFFLINE (App tự xử, Backend không có nhánh riêng). Chip trạng thái lấy từ `hasItinerary`/`itineraryMismatch`/`planning` (task này luôn ra "Chưa có lịch trình").
- `trip-detail` — "Xoá" trong MSG-TRIP-DELETE ⇒ `DELETE`; `200` hoặc `404` ⇒ về `trip-list` + snackbar "Đã xoá chuyến đi." (contract §2.6: App coi `404` là đã xoá); lỗi khác ⇒ "Chưa xoá được chuyến đi. Chuyến đi vẫn còn nguyên." + "Thử lại".

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `GET /api/app/v1/trip/trips`
Header: `Authorization: Bearer`.
Query: `limit` integer optional 1–50 (mặc định 20) · `offset` integer optional ≥ 0 (mặc định 0).
Response `200` (envelope `{success, data, pagination}`), `data: TripSummary[]`:

| Field | Kiểu | Null | Giá trị trong task này |
|---|---|---|---|
| `id` | UUIDv7 | — | |
| `destinations` | `{ destinationId: UUID, name: string, order: integer }[]` | — | `order` 1..n theo thứ tự đã lưu |
| `startDate`, `endDate` | `YYYY-MM-DD` | — | |
| `calendarDays` | integer | — | `endDate − startDate + 1` |
| `budgetVnd` | integer | — | |
| `hasItinerary` | boolean | — | `false` |
| `itineraryMismatch` | boolean | — | cột `itinerary_mismatch` (luôn `false` tới khi có `PATCH`) |
| `planning` | `PlanningSummary` | ✔ | `null` |
| `updatedAt` | ISO UTC | — | |

`pagination: { limit, offset, total }`. `TripSummary` **không** có field nào ngoài 10 field trên (không có `version`, `timezone`, `itineraryMismatchReasons`, trường tuỳ chọn).

### 5.2 `DELETE /api/app/v1/trip/trips/{tripId}`
Header: `Authorization: Bearer`. Không body, không `Idempotency-Key` (contract §2.6: gọi lại ⇒ `404`).
Path: `tripId` string.
Response `200`, `data`:

| Field | Kiểu | Null |
|---|---|---|
| `id` | UUIDv7 (string) | — |
| `deletedAt` | ISO UTC | — |

### 5.3 Mock (§5)
Contract §5 không có dòng riêng cho danh sách/xoá. Dòng `…0000000b0001` (chuyến đã có lịch trình) chưa seed — như TASK-005 §11.

## 5b. Data model & Migration
**Module sở hữu:** `trip` (rule 03).

**Diff với schema thật:** dùng nguyên `V5__trip.sql` (TASK-005) — index `ix_trip_account_updated (account_id, updated_at DESC)` đã có, FK `trip_destination.trip_id → trip.id ON DELETE CASCADE` đã có. **Không có migration mới**, không thêm cột.

- Xoá là xoá hẳn (không có cột `deleted_at`): contract §2.6 + AC-F27.3 "không còn", tối thiểu dữ liệu. `deletedAt` trong response là thời điểm xoá, không lưu.
- `TripEntity.destinations` (`@ElementCollection` EAGER): thêm `@BatchSize(size = 50)` để trang 50 chuyến đi nạp điểm đến bằng ít truy vấn, không N+1. Không đổi mapping cột.

## 6. Quy tắc nghiệp vụ & Biên
- Thứ tự xử lý: token (TASK-002) → có tài khoản (TASK-003) → `limit`/`offset` (danh sách) hoặc parse `tripId` (xoá) → truy vấn.
- **Danh sách:** truy vấn `WHERE account_id = ? ORDER BY updated_at DESC, id DESC LIMIT ? OFFSET ?` + `count(*) WHERE account_id = ?`. Tiêu chí phụ `id DESC` để phân trang ổn định khi `updatedAt` trùng.
- Dùng `offset`/`limit` thô (không quy đổi sang số trang) — `offset` không chia hết cho `limit` vẫn đúng (vd `limit=2&offset=1`).
- **Thiết bị khác (AC-BE-17.2):** máy chủ là nguồn (BRULE-ATP-09) — cùng tài khoản gọi từ bất kỳ thiết bị nào thấy cùng danh sách; không có dữ liệu theo thiết bị.
- **Xoá:** `tripId` nhận dạng chuỗi; không phải UUID ⇒ `404 TRIP_NOT_FOUND` (cùng `parseId` của TASK-005). Xoá bằng một câu `DELETE FROM trip WHERE id = ? AND account_id = ?`; số dòng = 0 ⇒ `404`. Không đọc rồi so sau.
- Hai lệnh `DELETE` cùng lúc cho một chuyến đi: một lệnh `200`, lệnh còn lại `404` (số dòng = 0).
- `deletedAt = Instant.now(clock)` cắt tới mili-giây, UTC.
- Xoá không đụng `destination` (danh mục) và không đụng chuyến đi khác của cùng tài khoản.
- Không log body; log `tripId` + `correlationId` khi xoá.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | `DELETE`: không có / đã xoá / của người khác / id hỏng; không xoá gì |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | `limit`/`offset` ngoài khoảng |
| `ACCOUNT_NOT_REGISTERED` | 403 | (TASK-003) | | Token hợp lệ, chưa có tài khoản ATP |
| `AUTH_TOKEN_MISSING` · `AUTH_*` | 401 | (TASK-002) | | |

Không thêm mã mới vào `ErrorCode` (mọi mã trên đã có).

## 8. NFR liên quan
- NFR-ATP-10: p95 < 2 giây — danh sách: 1 truy vấn trang theo index `ix_trip_account_updated` + 1 `count` + nạp `trip_destination` theo lô + 1 lần đọc danh mục (6 dòng); xoá: 1 câu `DELETE`.
- NFR-GD1-03 / R-03: chỉ đọc/xoá chuyến đi của chính mình.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng A có 3 chuyến đi và người dùng B có 1 chuyến đi, A gọi `GET /trip/trips` THE SYSTEM SHALL trả đúng 3 chuyến đi của A, `pagination.total = 3`, không có chuyến đi của B (AC-BE-17.1, R-03).
- [ ] WHEN tạo chuyến đi bằng token của A rồi gọi `GET /trip/trips` bằng token của A ở một lần gọi khác (thiết bị khác) THE SYSTEM SHALL thấy chuyến đi đó (AC-BE-17.2).
- [ ] WHEN các chuyến đi có `updatedAt` khác nhau THE SYSTEM SHALL trả theo `updatedAt` giảm dần; WHEN `updatedAt` bằng nhau THE SYSTEM SHALL trả `id` giảm dần (AC-BE-17.5 ⏳ CQ-TR-02).
- [ ] WHEN A có 3 chuyến đi và gọi `?limit=2&offset=0` rồi `?limit=2&offset=2` THE SYSTEM SHALL trả lần lượt 2 rồi 1 chuyến đi, không trùng, không sót, `total = 3` ở cả hai.
- [ ] WHEN `offset` ≥ số chuyến đi, hoặc người dùng chưa có chuyến đi nào THE SYSTEM SHALL trả `200` với `data = []` và `total` đúng.
- [ ] WHEN `limit` ngoài 1–50 hoặc `offset < 0` THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED`.
- [ ] WHEN đọc danh sách THE SYSTEM SHALL trả mỗi phần tử đúng 10 field `TripSummary` (§3.5) với `destinations` đúng thứ tự và tên, `calendarDays` đúng, `hasItinerary = false`, `itineraryMismatch = false`, `planning = null` có mặt trong JSON.
- [ ] WHEN A gọi `DELETE /trip/trips/{tripId}` với chuyến đi của A THE SYSTEM SHALL trả `200 {id, deletedAt}`, sau đó `GET /trip/trips/{tripId}` trả `404` và danh sách không còn chuyến đi đó; bảng `trip_destination` không còn dòng nào của chuyến đi đó (AC-BE-19.1 phần chuyến đi, AC-F27.3).
- [ ] WHEN `DELETE` lại chuyến đi vừa xoá THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` (AC-BE-19.3).
- [ ] WHEN B gọi `DELETE` với chuyến đi của A THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` và chuyến đi của A vẫn còn (AC-BE-19.4, R-03).
- [ ] WHEN `tripId` không tồn tại hoặc không phải UUID THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` cho `DELETE`.
- [ ] WHEN xoá một chuyến đi của A THE SYSTEM SHALL giữ nguyên các chuyến đi khác của A và danh mục 6 điểm đến.
- [ ] WHEN không có token THE SYSTEM SHALL trả `401 AUTH_TOKEN_MISSING`; WHEN token hợp lệ nhưng chưa có tài khoản ATP THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED` — cho cả 2 endpoint.

## 10. Test Cases (≥3)
- [ ] Write test: `ListTripsIT` — A 3 chuyến, B 1 chuyến ⇒ A thấy 3, `total = 3`, không có id của B; chỉnh `updated_at` bằng JDBC ⇒ thứ tự `updatedAt` giảm dần; hai chuyến cùng `updated_at` ⇒ `id` giảm dần; `limit=2&offset=0` + `limit=2&offset=2` ⇒ 2 + 1, hợp lại đủ 3 id; `limit=2&offset=1` ⇒ phần tử thứ 2, 3; `offset=10` ⇒ `[]`, `total = 3`; người dùng chưa có chuyến ⇒ `[]`, `total = 0`; `limit=0`, `limit=51`, `offset=-1` ⇒ 422 `COMMON_VALIDATION_FAILED`; không truyền query ⇒ `limit = 20`, `offset = 0`; đủ 10 field §3.5 (đúng tập key, `planning` có mặt và `null`), `destinations` đúng thứ tự + tên, `calendarDays`; không token ⇒ 401; `mock:google-new` ⇒ 403.
- [ ] Write test: `DeleteTripIT` — A xoá chuyến của A ⇒ 200 `{id, deletedAt}` (`deletedAt` là ISO UTC, không trước thời điểm gọi), `GET` chi tiết ⇒ 404, danh sách không còn, `count(trip_destination WHERE trip_id) = 0`; xoá lại ⇒ 404; B xoá chuyến của A ⇒ 404 và `count(trip WHERE id) = 1`; UUID ngẫu nhiên ⇒ 404; `tripId = abc` ⇒ 404; A có 2 chuyến, xoá 1 ⇒ chuyến còn lại vẫn đọc được, `count(destination) = 6`; không token ⇒ 401; `mock:google-new` ⇒ 403.
- [ ] Write test: `TripSummaryResponseTest` (unit, `ObjectMapper` của ứng dụng) — `Trip` 2 điểm đến 01/12 → 03/12 ⇒ JSON có đúng tập key 10 field §3.5 (không có `version`, `timezone`, `itineraryMismatchReasons`, `createdAt`, trường tuỳ chọn), `planning` có mặt và `null`, `calendarDays = 3`, `destinations[*].order = [1, 2]`, `startDate = "2026-12-01"`, `updatedAt` dạng ISO UTC; `TripDeletedResponse` ⇒ đúng 2 key `id`, `deletedAt`.

**Map TEST_PLAN:** SP-02 (bước mở lại — danh sách) · (c) "Người dùng A không đọc được chuyến đi của B" (danh sách + xoá). Không có AI ⇒ không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
- **CQ-TR-02** (thứ tự danh sách) — theo contract: `updatedAt` giảm dần. Design `trip-list.md` ghi "mới tạo trước (thứ tự sắp: theo contract)" ⇒ theo contract, không lệch. Trước TASK-007 (`PATCH`) `updatedAt = createdAt` nên hai cách ra cùng thứ tự. Đổi ⇒ chỉ đổi `ORDER BY`.
- **CQ-TR-05** (xoá báo cáo phương án) + AC-BE-19.1 phần lịch trình/phương án chờ chọn + AC-BE-19.2 (huỷ job đang chạy) — chưa có module `planner`/`itinerary`/bảng nào ngoài `trip`, `trip_destination` ⇒ task này chỉ xoá hai bảng đó. Khi các module có: (a) bảng của module đó có FK `trip_id → trip.id ON DELETE CASCADE` hoặc (b) `TripService.delete` gọi service của module đó trong cùng giao dịch (rule 03 luật 4, không xoá thẳng bảng của module khác). Ghi lại để task dựng `planner`/`itinerary` chọn và nối.
- **Xoá hẳn, không xoá mềm** — contract không có trạng thái "đã xoá" để đọc lại, AC-F27.3 "không còn", không khôi phục (OQ-11 ở PRD-GD1). `deletedAt` chỉ có trong response.
- **`DELETE` không có `Idempotency-Key`** — contract §2.6 định nghĩa idempotency bằng `404` khi gọi lại; App coi `404` là đã xoá. Không gắn `@Idempotent`.
- **`tripId` không phải UUID ⇒ 404** — cùng cách `GET /trips/{tripId}` (TASK-005 §11).
- **`limit`/`offset` ngoài khoảng** — dùng `COMMON_VALIDATION_FAILED` như `GET /destinations` (TASK-005 §11, ⏳ ghi vào `_conventions.md` ở bump kế).
- **`hasItinerary`/`planning`** — cố định `false`/`null` như TASK-005; task `itinerary`/`planner` thay bằng dữ liệu thật qua service (rule 03 luật 4). Với danh sách cần làm theo lô (một truy vấn cho cả trang) để không N+1 — ghi cho task đó.
- **Gap design ↔ contract (không chặn):** `trip-list.md` có chấm "Có phương án mới" khi đã có lịch trình và đang có phương án chờ chọn — `TripSummary` có `hasItinerary` + `planning.optionsPending` đủ để suy ra; không thiếu field.
- **registry.md** — đóng task đổi 2 dòng `GET /trip/trips`, `DELETE /trip/trips/{tripId}` sang `impl` trong PR spec đi cặp (rule 09).
- **Parallel** — `bash .claude/skills/_shared/task-collision.sh "Nền" TASK-006`: trùng `TripController.java`, `TripService.java`, `TripRepository.java`, `TripEntity.java` với TASK-005 (kết quả dán ở phần trình duyệt). TASK-005 đã xong (PR mở, nhánh `backend/feat/trip-core`) ⇒ chỉ là thứ tự. TASK-007 (`PATCH`) sẽ đụng cùng `TripController`/`TripService` ⇒ xếp lượt sau task này.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — sửa (thêm `GET /trips`, `DELETE /trips/{tripId}`)
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — sửa (thêm `list`, `delete`)
- `src/main/java/com/aitravelplanner/trip/persistence/TripRepository.java` — sửa (truy vấn trang theo tài khoản, đếm, xoá theo `id` + `account_id`)
- `src/main/java/com/aitravelplanner/trip/persistence/TripEntity.java` — sửa (`@BatchSize` cho `destinations`)
- `src/main/java/com/aitravelplanner/trip/api/dto/TripSummaryResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/TripDeletedResponse.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/ListTripsIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/DeleteTripIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/dto/TripSummaryResponseTest.java` — tạo mới
- `docs/progress/journal/2026-11-09-task-006-trip-list-delete.md` — tạo mới
