# TASK-005: Chuyến đi lõi — danh mục điểm đến, tạo chuyến đi, xem chi tiết
**Complexity**: M · **Nhóm việc**: Nền · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: none
**Dependencies**: TASK-003 (blocks) — cần bảng `account`, guard `ACCOUNT_NOT_REGISTERED`, `@CurrentAccount`, `@Idempotent` · TASK-004 (blocks) — dùng lại enum `Interest`, `TransportMode` ở `common.domain`
**Parallel**: no — đụng `ErrorCode.java`, `ApiPaths.java` với TASK-002/003/004 và `TestData.java` với TASK-003/004 (đã kiểm bằng task-collision.sh, xem §11)

## 1. Mục đích & Phạm vi
Người dùng đã đăng ký lấy được danh mục 6 điểm đến, tạo chuyến đi (thông tin bắt buộc + tuỳ chọn) và mở lại chuyến đi vừa tạo trên mọi thiết bị. Đây là đầu vào cho mọi việc của nhóm Luồng AI (FL-07 cần một `Trip` đã lưu). Không phụ thuộc ADR-E03/E04/E06.

**In-scope:**
- Migration `V5__trip.sql`: bảng `destination` (6 bản ghi seed, `id` cố định §2.1 — giống nhau ở mọi môi trường), `trip`, `trip_destination` (có thứ tự).
- `GET /api/app/v1/trip/destinations` (`trip-api.md` §2.1).
- `POST /api/app/v1/trip/trips` (§2.2) với `Idempotency-Key`.
- `GET /api/app/v1/trip/trips/{tripId}` (§2.4).
- Bộ kiểm `TripInput` là hàm thuần, nhận `Clock`, trả **mọi** lỗi trường cùng lúc (`422 TRIP_VALIDATION_FAILED`). Viết để `PATCH` (task sau) dùng lại trên chuyến đi sau khi sửa.

**Out-of-scope:**
- `GET /trip/trips` (danh sách), `PATCH`, `DELETE` (§2.3, §2.5, §2.6) → task sau, dùng lại schema + bộ kiểm của task này.
- `hasItinerary`, `itineraryMismatch`, `planning` lấy từ dữ liệu thật → khi có module `itinerary`/`planner`. Trong task này luôn là `false` / `false` + `[]` / `null` (đúng với chuyến đi mới tạo).
- Giá trị hiệu lực khi tạo phương án (§3.3, FR-BE-20) → nhóm Luồng AI.
- Bản ghi mock `…0000000b0001` của §5 (chuyến đã có lịch trình) → cần module `itinerary` (§11).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-10, 11, 26 (phần chi tiết), 34 · FL-04, 05 | |
| BRD | FR-ATP-10, 11 · BRULE-ATP-03, 08, 24, 25, 26, 27, 32, 43 · TR-ATP-02 | |
| PRD hệ | FR-BE-14 (AC-BE-14.1 → 14.4) · FR-BE-15 (AC-BE-15.1 → 15.7) · FR-BE-16 (AC-BE-16.1 → 16.5) · FR-BE-17 (AC-BE-17.3, 17.4 phần `planning = null`) · R-03, R-04, R-05 · R-BE-06 | AC-BE-17.1, 17.2, 17.5 (danh sách) để task danh sách |
| NFR | NFR-ATP-10 · NFR-GD1-03, 06 | |
| ADR | ADR-E02 (Accepted) | Không phụ thuộc E03/E04/E06 |
| Architecture | §4 Data model, dòng "Chuyến đi": `trip`, `trip_destination` (có thứ tự), `destination` (6 bản ghi) · §2 Module | Module `trip` (rule 03) |
| Contract | `trip-api.md` v0.1 §2.1, §2.2, §2.4, §3.1, §3.2, §3.4, §4, §5 · `account-api.md` v0.2 §3.3, §3.4, §4.1 | |
| Design (consumer) | `afp-design/app/pages/trip-form.md`, `trip-detail.md` | Consumer: afp-app |
| TEST_PLAN | SP-01 (bước "tạo chuyến đi") · (c) "A không đọc được dữ liệu của B" | |
| Chain | none | Task danh sách / sửa / xoá viết riêng, `blocks` bởi task này |

## 3. Yêu cầu chức năng
- **FR-T005-1** — `GET /destinations` trả 6 `Destination` theo thứ tự cố định `ha_noi, da_nang, hoi_an, da_lat, tp_hcm, vung_tau`, `id` đúng §2.1, `timezone = Asia/Ho_Chi_Minh`, có `pagination` theo `limit`/`offset`. Vũng Tàu là bản ghi riêng.
- **FR-T005-2** — `POST /trips` hợp lệ tạo chuyến đi của tài khoản trong token, lưu điểm đến theo thứ tự nhập, trả `201 Trip` với `version = 1`, `calendarDays = endDate − startDate + 1`, `timezone = Asia/Ho_Chi_Minh`, `hasItinerary = false`, `itineraryMismatch = false`, `itineraryMismatchReasons = []`, `planning = null`.
- **FR-T005-3** — Bộ kiểm (hàm thuần, `Clock` tiêm vào) áp bảng §2.2 trên toàn bộ body; có lỗi ⇒ không ghi gì, trả mọi fieldError trong một `422 TRIP_VALIDATION_FAILED`.
- **FR-T005-4** — Trường tuỳ chọn (`departureTime`, `returnTime`, `travelerCount`, `interests`, `preferredTransport`) để `null`/vắng vẫn tạo được; hồ sơ du lịch trống không chặn. Không đọc hồ sơ du lịch trong task này.
- **FR-T005-5** — `POST /trips` gắn `@Idempotent`: cùng key + cùng body ⇒ trả lại đúng chuyến đi đã tạo (cùng `id`), không tạo bản thứ hai.
- **FR-T005-6** — `GET /trips/{tripId}` trả `Trip` chỉ khi chuyến đi thuộc tài khoản trong token; không có, của người khác, hoặc `tripId` không phải UUID ⇒ `404 TRIP_NOT_FOUND`.

## 4. Giao diện & Trạng thái
n/a (Backend). App (`trip-form.md`) cần phân biệt: `201` tạo xong · `422` lỗi tại trường (mã → chữ ở bảng thông điệp của design) · `409 COMMON_IDEMPOTENCY_IN_PROGRESS` (đang xử lý lần gửi trước) · `403 ACCOUNT_NOT_REGISTERED` · `401 AUTH_*`. Danh mục lỗi tải ⇒ App hiện ST-ERROR trong khối điểm đến.

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `GET /api/app/v1/trip/destinations`
Query: `limit` integer optional 1–50 (mặc định 20) · `offset` integer optional ≥ 0 (mặc định 0).
Response `200` (envelope `{success, data, pagination}`), `data: Destination[]`:

| Field | Kiểu | Null |
|---|---|---|
| `id` | UUIDv7 (string) | — |
| `code` | `ha_noi` · `da_nang` · `hoi_an` · `da_lat` · `tp_hcm` · `vung_tau` | — |
| `name` | string | — |
| `timezone` | IANA string | — |

`pagination: { limit, offset, total }` — `total = 6`.

### 5.2 `POST /api/app/v1/trip/trips`
Header: `Authorization: Bearer` · `Idempotency-Key` (bắt buộc).
Request `TripInput`:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destinationIds` | string (UUID)[] | required | 1–5, có thứ tự, không trùng (⏳ CQ-TR-01), mỗi id có trong danh mục, số phần tử ≤ `calendarDays` |
| `startDate` | string `YYYY-MM-DD` | required | ≥ hôm nay theo `Asia/Ho_Chi_Minh` |
| `endDate` | string `YYYY-MM-DD` | required | ≥ `startDate`; `calendarDays` ≤ 14 |
| `budgetVnd` | integer | required | > 0, không trần |
| `departureTime` | string `HH:mm` \| null | optional | |
| `returnTime` | string `HH:mm` \| null | optional | |
| `travelerCount` | integer \| null | optional | 1–20 |
| `interests` | `Interest`[] \| null | optional | 1–8 khi có, giá trị `account-api.md` §3.3 |
| `preferredTransport` | `TransportMode` \| null | optional | một giá trị §3.3 (⏳ CQ-TR-07) |

Response `201`, `data: Trip`:

| Field | Kiểu | Null | Giá trị trong task này |
|---|---|---|---|
| `id` | UUIDv7 | — | sinh mới (`UuidV7`) |
| `version` | integer | — | `1` |
| `destinations` | `{ destinationId: UUID, name: string, order: integer }[]` | — | `order` 1..n theo thứ tự nhập |
| `startDate`, `endDate` | `YYYY-MM-DD` | — | |
| `calendarDays` | integer | — | 1–14 |
| `timezone` | IANA | — | `Asia/Ho_Chi_Minh` |
| `budgetVnd` | integer | — | |
| `departureTime`, `returnTime` | `HH:mm` | ✔ | |
| `travelerCount` | integer | ✔ | |
| `interests` | `Interest`[] | ✔ | |
| `preferredTransport` | `TransportMode` | ✔ | |
| `hasItinerary` | boolean | — | `false` |
| `itineraryMismatch` | boolean | — | `false` |
| `itineraryMismatchReasons` | enum[] | — | `[]` |
| `planning` | `PlanningSummary` | ✔ | `null` |
| `createdAt`, `updatedAt` | ISO UTC | — | |

`Trip` không có field `destinationIds` (contract §3.4). `null` được serialize ra (không bỏ field) — App phân biệt "trống" với "thiếu".

### 5.3 `GET /api/app/v1/trip/trips/{tripId}`
Path: `tripId` string. Response `200`, `data: Trip` (như §5.2).

### 5.4 Mock (§5)
Hành vi thật đáp ứng: 6 bản ghi §2.1 · `POST` hợp lệ ⇒ `201`, `version = 1` · `startDate` hôm qua + `endDate` trống ⇒ 2 fieldError · 3 điểm đến, 2 ngày ⇒ `TRIP_DESTINATIONS_EXCEED_DAYS` · user-b đọc chuyến của user-a ⇒ `404`. Không cần nhánh mock riêng.

## 5b. Data model & Migration
**Module sở hữu:** `trip` (rule 03). Đọc tài khoản chỉ qua `AccountRef` từ `@CurrentAccount`; không truy vấn bảng `account`. FK `trip.account_id → account.id` chỉ để xoá dây chuyền khi xoá tài khoản (giống `travel_profile` ở TASK-004).

**Diff với schema thật:** V1–V4 chưa có bảng nào của `trip` ⇒ cả 3 bảng là mới. Không sửa bảng cũ.

`V5__trip.sql` (forward-only; tự áp khi `bootRun` và khi test — `spring.flyway.enabled: true`, theo `05-commands.md`; chưa có lệnh xem trạng thái migration):

`destination`
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | `uuid` | PK |
| `code` | `varchar(16)` | NOT NULL, UNIQUE |
| `name` | `varchar(64)` | NOT NULL |
| `timezone` | `varchar(64)` | NOT NULL |
| `sort_order` | `smallint` | NOT NULL, UNIQUE |

Seed trong cùng migration: 6 dòng §2.1 (`INSERT … ON CONFLICT (id) DO NOTHING` — chạy lại không lỗi).

`trip`
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | `uuid` | PK |
| `account_id` | `uuid` | NOT NULL, FK → `account.id` `ON DELETE CASCADE` |
| `version` | `integer` | NOT NULL DEFAULT 1, CHECK `≥ 1` |
| `start_date` | `date` | NOT NULL |
| `end_date` | `date` | NOT NULL, CHECK `end_date >= start_date`, CHECK `end_date - start_date <= 13` |
| `budget_vnd` | `bigint` | NOT NULL, CHECK `> 0` |
| `departure_time` | `time` | NULL |
| `return_time` | `time` | NULL |
| `traveler_count` | `smallint` | NULL, CHECK `BETWEEN 1 AND 20` khi có |
| `interests` | `varchar(32)[]` | NULL, CHECK `cardinality ≥ 1` khi có |
| `preferred_transport` | `varchar(32)` | NULL |
| `timezone` | `varchar(64)` | NOT NULL |
| `itinerary_mismatch` | `boolean` | NOT NULL DEFAULT false |
| `itinerary_mismatch_reasons` | `varchar(32)[]` | NOT NULL DEFAULT `'{}'` |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL |

Index: `ix_trip_account_updated (account_id, updated_at DESC)` — phục vụ task danh sách (CQ-TR-02), tạo luôn để task sau không phải sửa migration này.

`trip_destination`
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `trip_id` | `uuid` | FK → `trip.id` `ON DELETE CASCADE` |
| `position` | `smallint` | CHECK `BETWEEN 1 AND 5` |
| `destination_id` | `uuid` | NOT NULL, FK → `destination.id` |

PK `(trip_id, position)` · UNIQUE `(trip_id, destination_id)` (⏳ CQ-TR-01 — nếu chốt cho phép trùng, migration mới bỏ ràng buộc này).

Enum (`interests`, `preferred_transport`, lý do lệch) lưu dạng chuỗi, validate ở biên; danh sách giá trị chỉ kiểm ở code.

## 6. Quy tắc nghiệp vụ & Biên
- Thứ tự xử lý: token (TASK-002) → có tài khoản (TASK-003) → idempotency → parse → bộ kiểm → ghi `trip` + `trip_destination` trong **một** giao dịch.
- **Parse:** ngày, giờ, enum, `destinationIds` nhận dạng chuỗi để báo lỗi đúng trường (Jackson parse lỗi sẽ thành `400`). Sai định dạng ngày/giờ hoặc id không phải UUID ⇒ `TRIP_FIELD_FORMAT_INVALID` tại trường (`destinationIds[i]` với id). Sai kiểu JSON (vd `budgetVnd: "abc"`, `destinationIds: "x"`) ⇒ `400 COMMON_BAD_REQUEST` (giống TASK-004).
- **"Hôm nay"** = `LocalDate.now(clock.withZone(Asia/Ho_Chi_Minh))`. Vd 30/11 17:30 UTC đã là 01/12 ở Việt Nam ⇒ `startDate = 2026-11-30` bị `TRIP_START_DATE_IN_PAST`. Thêm bean `Clock` (UTC) ở `common.time` để test cố định được giờ.
- `calendarDays = endDate − startDate + 1`. Chỉ kiểm `TRIP_END_BEFORE_START`, `TRIP_TOO_MANY_DAYS`, `TRIP_DESTINATIONS_EXCEED_DAYS` khi **cả hai** ngày parse được; `endDate < startDate` thì không báo thêm `TRIP_TOO_MANY_DAYS`/`EXCEED_DAYS`.
- **Điểm đến:** `TRIP_DESTINATION_COUNT_INVALID` tính trên số phần tử gửi lên (0 hoặc > 5). Mỗi phần tử: không phải UUID ⇒ `FORMAT_INVALID`; không có trong danh mục ⇒ `TRIP_DESTINATION_NOT_SUPPORTED`; trùng phần tử đứng trước ⇒ `TRIP_DESTINATION_DUPLICATED` tại chỉ số lần xuất hiện sau. `EXCEED_DAYS` so số phần tử với `calendarDays`. Đường dẫn: `destinationIds[2]`.
- **`interests`:** `[]` ⇒ `TRIP_INTERESTS_EMPTY`; giá trị lạ ⇒ `TRIP_ENUM_INVALID` tại `interests[i]`; trùng ⇒ giữ lần đầu, bỏ phần trùng (cùng cách TASK-004, §11); > 8 sau khi bỏ trùng không thể xảy ra (chỉ có 8 giá trị).
- `budgetVnd` là `long`; số âm, 0 ⇒ `TRIP_BUDGET_NOT_POSITIVE`; số thực (`10.5`) ⇒ `400 COMMON_BAD_REQUEST`.
- `returnTime` trước `departureTime` (kể cả chuyến 1 ngày) ⇒ **cho qua** (⏳ CQ-TR-06, contract chưa có mã lỗi).
- `destinations[].name` lấy từ bảng `destination`, không lấy từ request.
- **Danh mục:** đọc từ DB (không hardcode trong code) — `TripService` dùng một lần đọc danh mục cho cả bộ kiểm và dựng response. `limit`/`offset` ngoài khoảng ⇒ `422 COMMON_VALIDATION_FAILED` (§11). `offset ≥ 6` ⇒ `data = []`, `total = 6`.
- **Idempotency:** dùng `@Idempotent` sẵn có (R-BE-02). Cùng key khác body ⇒ `422 COMMON_IDEMPOTENCY_KEY_MISMATCH`; đang xử lý ⇒ `409 COMMON_IDEMPOTENCY_IN_PROGRESS`.
- **R-03:** truy vấn chi tiết luôn lọc `WHERE id = ? AND account_id = ?` — không đọc rồi so sau. `tripId` không phải UUID ⇒ nhận `String`, parse lỗi ⇒ `404 TRIP_NOT_FOUND` (không để handler chung trả `400`).
- Xoá tài khoản (task sau) xoá dây chuyền chuyến đi nhờ FK `ON DELETE CASCADE`.
- Không log body chuyến đi (ngân sách, ngày đi là dữ liệu cá nhân của chuyến); log `tripId` + `correlationId`.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `TRIP_VALIDATION_FAILED` | 422 | Thông tin chuyến đi chưa hợp lệ. | Trip details are invalid. | Kèm `details.fieldErrors`, không ghi |
| `TRIP_NOT_FOUND` | 404 | Không tìm thấy chuyến đi. | Trip not found. | Không có / của người khác / id hỏng |
| `TRIP_FIELD_REQUIRED` | 422 (fieldError) | Vui lòng nhập trường này. | This field is required. | |
| `TRIP_FIELD_FORMAT_INVALID` | 422 (fieldError) | Định dạng chưa đúng. | Invalid format. | |
| `TRIP_START_DATE_IN_PAST` | 422 (fieldError) | Ngày đi không được trước hôm nay. | Start date cannot be in the past. | |
| `TRIP_END_BEFORE_START` | 422 (fieldError) | Ngày về không được trước ngày đi. | End date cannot be before start date. | |
| `TRIP_TOO_MANY_DAYS` | 422 (fieldError) | Chuyến đi tối đa 14 ngày. | A trip can last at most 14 days. | |
| `TRIP_DESTINATION_COUNT_INVALID` | 422 (fieldError) | Chọn từ 1 đến 5 điểm đến. | Choose 1 to 5 destinations. | |
| `TRIP_DESTINATION_NOT_SUPPORTED` | 422 (fieldError) | Điểm đến chưa được hỗ trợ. | Destination not supported. | |
| `TRIP_DESTINATIONS_EXCEED_DAYS` | 422 (fieldError) | Số điểm đến không được nhiều hơn số ngày của chuyến đi. | Number of destinations cannot exceed trip days. | |
| `TRIP_DESTINATION_DUPLICATED` | 422 (fieldError) | Điểm đến bị chọn trùng. | Duplicate destination. | ⏳ CQ-TR-01 |
| `TRIP_BUDGET_NOT_POSITIVE` | 422 (fieldError) | Ngân sách phải lớn hơn 0. | Budget must be greater than 0. | |
| `TRIP_TRAVELER_COUNT_OUT_OF_RANGE` | 422 (fieldError) | Số người từ 1 đến 20. | Travelers must be between 1 and 20. | |
| `TRIP_INTERESTS_EMPTY` | 422 (fieldError) | Danh sách sở thích trống — để trống thì bỏ chọn tất cả. | Empty interests — send null to clear. | |
| `TRIP_ENUM_INVALID` | 422 (fieldError) | Giá trị không có trong danh sách. | Value is not in the allowed list. | |
| `COMMON_VALIDATION_FAILED` | 422 | Dữ liệu chưa hợp lệ. | Invalid data. | `limit`/`offset` ngoài khoảng |
| `COMMON_BAD_REQUEST` | 400 | Yêu cầu không hợp lệ. | Malformed request. | JSON hỏng, sai kiểu |
| `COMMON_IDEMPOTENCY_KEY_REQUIRED` · `_KEY_MISMATCH` · `_IN_PROGRESS` | 400 · 422 · 409 | (TASK-003) | | |
| `ACCOUNT_NOT_REGISTERED` · `AUTH_*` | 403 · 401 | (TASK-002/003) | | |

Thêm 16 mã `TRIP_*` vào `ErrorCode` **đúng nguyên văn** `trip-api.md` §4 (gồm `TRIP_VERSION_CONFLICT` để task `PATCH` không phải sửa lại `ErrorCode` — chưa dùng trong task này).

## 8. NFR liên quan
- NFR-ATP-10: p95 < 2 giây — `POST` là 1 lần đọc danh mục (6 dòng) + 2 lệnh chèn; `GET` chi tiết là 1 truy vấn theo khoá + 1 truy vấn `trip_destination`.
- NFR-GD1-03 / R-03: chỉ đọc chuyến đi của chính mình.
- NFR-GD1-06 / R-04: gửi lại không tạo trùng.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng đã đăng ký gọi `GET /trip/destinations` THE SYSTEM SHALL trả đúng 6 bản ghi `ha_noi, da_nang, hoi_an, da_lat, tp_hcm, vung_tau` theo thứ tự đó, `id` đúng `trip-api.md` §2.1, `timezone = Asia/Ho_Chi_Minh`, `pagination.total = 6` (AC-BE-14.1, 14.3).
- [ ] WHEN đọc danh mục THE SYSTEM SHALL trả Vũng Tàu là bản ghi riêng, khác TP.HCM (AC-BE-14.2).
- [ ] WHEN gọi `GET /trip/destinations?limit=2&offset=4` THE SYSTEM SHALL trả 2 bản ghi `tp_hcm`, `vung_tau` với `pagination = {limit: 2, offset: 4, total: 6}`.
- [ ] WHEN không có token THE SYSTEM SHALL trả `401 AUTH_TOKEN_MISSING`; WHEN token hợp lệ nhưng chưa có tài khoản ATP THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED` — cho cả 3 endpoint (AC-BE-14.4).
- [ ] WHEN tạo chuyến Đà Nẵng, Hội An, 01/12 → 03/12, ngân sách 10.000.000 THE SYSTEM SHALL trả `201` với 2 điểm đến `order` 1, 2 theo thứ tự nhập, `calendarDays = 3`, `version = 1`, `hasItinerary = false`, `planning = null` (AC-BE-15.1).
- [ ] WHEN thiếu `endDate` THE SYSTEM SHALL trả `422 TRIP_VALIDATION_FAILED` có fieldError `TRIP_FIELD_REQUIRED` tại `endDate` và không tạo chuyến đi (AC-BE-15.2).
- [ ] WHEN 01/12 → 15/12 THE SYSTEM SHALL trả fieldError `TRIP_TOO_MANY_DAYS` tại `endDate`; WHEN 01/12 → 14/12 THE SYSTEM SHALL tạo được (AC-BE-15.3).
- [ ] WHEN `endDate` trước `startDate` THE SYSTEM SHALL trả `TRIP_END_BEFORE_START`; WHEN `startDate` trước hôm nay theo giờ `Asia/Ho_Chi_Minh` THE SYSTEM SHALL trả `TRIP_START_DATE_IN_PAST`; WHEN `startDate` = hôm nay THE SYSTEM SHALL tạo được (AC-BE-15.4).
- [ ] WHEN `budgetVnd ≤ 0`, 0 hoặc 6 điểm đến, điểm đến ngoài danh mục, hoặc số điểm đến > số ngày lịch THE SYSTEM SHALL trả lần lượt `TRIP_BUDGET_NOT_POSITIVE`, `TRIP_DESTINATION_COUNT_INVALID`, `TRIP_DESTINATION_NOT_SUPPORTED` (tại `destinationIds[i]`), `TRIP_DESTINATIONS_EXCEED_DAYS` (AC-BE-15.5).
- [ ] WHEN `startDate` là hôm qua và thiếu `endDate` THE SYSTEM SHALL trả một response `422` chứa cả `TRIP_START_DATE_IN_PAST` và `TRIP_FIELD_REQUIRED` (AC-BE-15.6, mock §5).
- [ ] WHEN gửi lại `POST /trips` cùng `Idempotency-Key` và cùng body THE SYSTEM SHALL trả cùng `id` và chỉ có 1 chuyến đi trong DB (AC-BE-15.7).
- [ ] WHEN thiếu `Idempotency-Key` THE SYSTEM SHALL trả `400 COMMON_IDEMPOTENCY_KEY_REQUIRED` và không tạo chuyến đi.
- [ ] WHEN cùng một điểm đến xuất hiện hai lần THE SYSTEM SHALL trả `TRIP_DESTINATION_DUPLICATED` tại chỉ số lần xuất hiện thứ hai (⏳ CQ-TR-01).
- [ ] WHEN tạo với giá trị tuỳ chọn hợp lệ THE SYSTEM SHALL trả đúng các giá trị đó trong `Trip` và `GET /trips/{id}` sau đó trả lại y hệt (AC-BE-16.1).
- [ ] WHEN mọi trường tuỳ chọn `null` và hồ sơ du lịch trống THE SYSTEM SHALL vẫn tạo chuyến đi, các trường đó là `null` trong response (AC-BE-16.2).
- [ ] WHEN `travelerCount` là 0 hoặc 21 THE SYSTEM SHALL trả `TRIP_TRAVELER_COUNT_OUT_OF_RANGE`; 1 và 20 hợp lệ (AC-BE-16.3).
- [ ] WHEN `interests = []` THE SYSTEM SHALL trả `TRIP_INTERESTS_EMPTY`; WHEN `interests` hoặc `preferredTransport` có giá trị lạ THE SYSTEM SHALL trả `TRIP_ENUM_INVALID` tại trường đó (AC-BE-16.4).
- [ ] WHEN ngày/giờ sai định dạng (vd `2026-13-01`, `25:00`) hoặc `destinationIds[i]` không phải UUID THE SYSTEM SHALL trả `TRIP_FIELD_FORMAT_INVALID` tại trường đó.
- [ ] WHEN người dùng B gọi `GET /trips/{tripId}` với chuyến đi của A THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND` (AC-BE-17.3, R-03).
- [ ] WHEN `tripId` không tồn tại hoặc không phải UUID THE SYSTEM SHALL trả `404 TRIP_NOT_FOUND`.
- [ ] WHEN `GET` chi tiết chuyến đi chưa có lượt tạo phương án THE SYSTEM SHALL trả `planning = null` (AC-BE-17.4, nhánh `null`).
- [ ] WHEN `limit` ngoài 1–50 hoặc `offset < 0` THE SYSTEM SHALL trả `422 COMMON_VALIDATION_FAILED`.

## 10. Test Cases (≥3)
- [ ] Write test: `TripValidatorTest` (unit, `Clock` cố định) — body hợp lệ tối thiểu không lỗi; từng mã ở §7 đúng `field` (`endDate`, `destinationIds`, `destinationIds[2]`, `interests[1]`, `preferredTransport`, `travelerCount`, `budgetVnd`); biên ngày 14/15, điểm đến 0/1/5/6, điểm đến = số ngày và = số ngày + 1, `travelerCount` 0/1/20/21; hôm nay/hôm qua quanh mốc 17:00 UTC; ngày sai định dạng không kéo theo `TOO_MANY_DAYS`/`EXCEED_DAYS`; `endDate < startDate` chỉ báo `END_BEFORE_START`; nhiều lỗi cùng lúc; trùng điểm đến; bỏ trùng `interests`; `returnTime < departureTime` cho qua.
- [ ] Write test: `CreateTripIT` — ví dụ AC-BE-15.1 trả `201` đủ field §5.2 (gồm các field `null`); ví dụ mock §5 (hôm qua + thiếu `endDate`) ⇒ 2 fieldError, `count(trip) = 0`; 3 điểm đến 2 ngày ⇒ `EXCEED_DAYS`; điểm đến ngoài danh mục; tuỳ chọn hợp lệ rồi `GET` khớp; mọi tuỳ chọn `null` + không có `travel_profile` ⇒ `201`; cùng key gửi 2 lần ⇒ cùng `id`, `count = 1`; thiếu key ⇒ 400; JSON sai kiểu ⇒ 400; không token ⇒ 401; `mock:google-new` ⇒ 403; xoá dòng `account` của user test ⇒ `trip`, `trip_destination` mất theo.
- [ ] Write test: `TripQueryIT` — danh mục 6 bản ghi đúng `id`/`code`/thứ tự/`timezone`/`total`; `limit=2&offset=4`; `offset=10` ⇒ `[]`; `limit=0`, `limit=51`, `offset=-1` ⇒ 422; chi tiết của user-a ⇒ `200`, `planning = null`; user-b đọc chuyến của user-a ⇒ 404; UUID ngẫu nhiên ⇒ 404; `tripId = abc` ⇒ 404; không token ⇒ 401.

**Map TEST_PLAN:** SP-01 (bước tạo chuyến đi — phần còn lại của SP-01 thuộc nhóm Luồng AI) · (c) "Người dùng A không đọc được dữ liệu của B". Không có AI ⇒ không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
- **CQ-TR-01** (điểm đến trùng) — theo contract: tạm chặn bằng `TRIP_DESTINATION_DUPLICATED` + UNIQUE `(trip_id, destination_id)`. Đổi = migration mới bỏ ràng buộc.
- **CQ-TR-06** (giờ về trước giờ đi) — contract chưa có mã lỗi ⇒ cho qua, không tự chế mã.
- **CQ-TR-07** (`preferredTransport` một giá trị) — theo contract một giá trị; lệch design như TASK-004 (DQ-05), Mobile TL đã được báo ở TASK-004.
- **`interests` trùng** — contract ghi "không trùng" nhưng không có mã ⇒ bỏ phần trùng (cùng cách TASK-004). ⏳ gộp vào đề xuất bump contract đã nêu ở TASK-004.
- **`limit`/`offset` ngoài khoảng** — `trip-api.md` §2.1 nêu khoảng nhưng không nêu mã. Dùng mã chung `COMMON_VALIDATION_FAILED` (`account-api.md` §4.1) — không tạo mã mới. ⏳ ghi vào `_conventions.md` ở bump kế để mọi endpoint phân trang cùng cách.
- **`tripId` không phải UUID ⇒ 404** — contract chỉ liệt kê `404 TRIP_NOT_FOUND` cho §2.4; chọn 404 thay vì `400` của handler chung để App chỉ có một nhánh "không tìm thấy".
- **FR-BE-14 "phụ thuộc FR-BE-44"** — FR-BE-44 là kho dữ liệu *địa điểm* (module `place`, lệnh `validate`/`load`). Danh mục 6 điểm đến chỉ là 6 dòng cố định của module `trip` (architecture §4) ⇒ seed trong `V5__trip.sql`, không chờ FR-BE-44 / B-03.
- **Mock §5 `…0000000b0001`** (chuyến đã có lịch trình, dùng chung mock `itinerary-api.md`) — chưa seed vì cần module `itinerary`; seed ở task dựng `itinerary`.
- **`hasItinerary`/`planning`/`itineraryMismatch`** — giá trị cố định (§5.2) đúng với chuyến đi mới tạo. Task `itinerary`/`planner` sẽ thay bằng dữ liệu thật qua service của module đó (rule 03 luật 4), không đọc thẳng bảng.
- **Gap design ↔ contract (không chặn task này):** `trip-detail.md` hiện "Số phương án chờ chọn 1–3", contract §3.4 `PlanningSummary` chỉ có `optionsPending: boolean`. Task này luôn trả `planning = null` nên chưa chạm; ⏳ nêu khi viết task `planner`, hoặc App gọi `GET /planner/plan-jobs/{jobId}/options` để đếm — không tự thêm field (rule 09).
- **`@CurrentAccount` / `AccountRef`** ở package `account.api`/`account.domain` — `trip.api` dùng annotation + record này, không đọc bảng `account` ⇒ không phạm rule 03 luật 4.
- **Bean `Clock`** — thêm `common/time/ClockConfig.java` (UTC). `IdempotencyService` vẫn tự tạo `Clock` riêng; không sửa trong task này.
- **registry.md** — đóng task đổi 3 dòng `GET /trip/destinations`, `POST /trip/trips`, `GET /trip/trips/{tripId}` sang `impl` trong PR spec đi cặp (rule 09).
- **Parallel** — `bash .claude/skills/_shared/task-collision.sh "Nền" TASK-005` (kết quả dán ở phần trình duyệt): trùng `ErrorCode.java`, `ApiPaths.java`, `TestData.java` với TASK-002/003/004 — các task đó đã xong, nên trùng này chỉ là thứ tự, không chặn.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V5__trip.sql` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (thêm 16 mã `TRIP_*` — `trip-api.md` §4)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa (thêm `TRIP`, `TRIP_DESTINATIONS`, `TRIP_TRIPS`, `TRIP_TRIP_BY_ID`)
- `src/main/java/com/aitravelplanner/common/time/ClockConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/domain/Destination.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/domain/Trip.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/TripValidator.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/TripService.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/application/DestinationService.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/DestinationEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/DestinationRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/TripEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/TripDestinationEntity.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/persistence/TripRepository.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/TripController.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/TripRequest.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/TripResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/trip/api/dto/DestinationResponse.java` — tạo mới
- `docs/progress/journal/2026-11-09-task-005-trip-core.md` — tạo mới
- `src/test/java/com/aitravelplanner/support/TestData.java` — sửa (dọn `trip_destination`, `trip`; không đụng `destination`)
- `src/test/java/com/aitravelplanner/trip/application/TripValidatorTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/CreateTripIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/trip/api/TripQueryIT.java` — tạo mới
