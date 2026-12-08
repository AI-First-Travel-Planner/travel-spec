# TASK-020: Bảng địa điểm và lệnh `validate` / `load`
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-020-place-data (1/2)
**Dependencies**: TASK-005 (data, đã xong) — bảng `destination` · TASK-008 (contract, đã xong) — record `Place` · TASK-016 (data, đã xong) — `itinerary_activity.place_id` · ADR-E04 `Accepted` (mục "Nguồn đã chọn")
**Parallel**: no — đã kiểm bằng task-collision.sh 03/12/2026: trùng TASK-012, TASK-015 (`PlanOptionRepository.java`; cả hai đã ship) và TASK-021 (`PlaceStore.java`, `ha_noi-sample.json`; chờ phiếu này). Trùng chỉ là thứ tự.

> ⚠️ **Đã thay một phần bởi [TASK-029](TASK-029.md) (08/12/2026, OQ-BE-12):** FR-T020-5 — địa điểm đang dùng không còn làm `load` từ chối; được ẩn (`retired_at`) thay vì xoá.

## 1. Mục đích & Phạm vi
Đưa dữ liệu thật của một điểm đến vào CSDL: kiểm tệp, báo độ phủ, rồi thay dữ liệu điểm đến trong một giao dịch. Máy chủ vẫn phục vụ dữ liệu mock tới TASK-021.

**In-scope:**
- Migration tạo `place`, `place_opening_period`, `place_closed_date`.
- Định dạng tệp `data/places/<code điểm đến>.json` (§5).
- Lệnh `validate` (kiểm và báo độ phủ) và `load` (kiểm rồi ghi một giao dịch).
- `load` từ chối khi tệp làm mất địa điểm đang có trong lịch trình đã lưu hoặc phương án chờ chọn.

**Out-of-scope:**
- Máy chủ đọc địa điểm từ CSDL khi `INTEGRATION_PLACES = real` → TASK-021.
- Nội dung dữ liệu Hà Nội (nhập tay giờ, giá, thời lượng, nhãn) → việc nhập liệu, ADR-E04 bước 1–4, 6.
- Đánh giá, số lượt (ADR-E04: để `NULL`).
- Bảng `intercity_leg`, `place_field_source` (ADR-E04 Decision 3) — §11.
- AC-BE-44.1, 44.7; mức ≥80% thời lượng của AC-BE-44.3 (phụ thuộc dữ liệu).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-34 (AC-F34.3, F34.5, F34.6, F34.7) · FL-10, 11, 12 | |
| BRD | BRULE-ATP-13, 14, 19 · NFR-ATP-05 | |
| PRD hệ | FR-BE-44 (AC-BE-44.2, 44.3 phần báo cáo, 44.4 phần báo, 44.5, 44.6) · R-BE-01 | |
| ADR | ADR-E04 ("Nguồn đã chọn"; Decision 3; Decision 4 bước 5, 7; Decision 6) · ADR-E02 | Lệch Decision 3: §11 |
| Contract | `place-api.md` v0.1 §3.1 → §3.4 | Không đổi contract |
| Data model | `data-model.md` §4.1, Q-DB-04 | Cột chốt ở §5b |
| Design (consumer) | n/a | Không đổi màn |
| TEST_PLAN | (b) Integration "Module + lưu trữ" | |
| Chain | CH-020-place-data: **TASK-020 (1/2) bảng + lệnh** · TASK-021 (2/2) máy chủ đọc CSDL + nạp thử Hà Nội | 021 chờ 020 |

## 3. Yêu cầu chức năng
- **FR-T020-1 — Tệp.** Một tệp JSON cho một điểm đến, theo §5. Trường lạ, sai kiểu, JSON hỏng ⇒ lỗi.
- **FR-T020-2 — `validate`.** Kiểm toàn bộ tệp, liệt kê **mọi** lỗi (kèm `sourceRef`), rồi in báo cáo độ phủ: số địa điểm từng loại; % có giờ mở cửa, % điểm tham quan có thời lượng, % có giá, % có đánh giá, % tham quan và ăn uống có nhãn; tên địa điểm thiếu nhãn; số ca qua đêm. Không ghi bảng địa điểm. Có lỗi ⇒ mã thoát khác 0. Thiếu độ phủ không phải lỗi.
- **FR-T020-3 — `load`.** Kiểm như `validate`; có lỗi ⇒ không ghi gì. Không lỗi ⇒ trong một giao dịch: thêm địa điểm mới, cập nhật địa điểm đã có, xoá địa điểm không còn trong tệp, thay toàn bộ giờ mở cửa và ngày đóng cửa của điểm đến đó. Không đụng điểm đến khác.
- **FR-T020-4 — Giữ `id`.** Khoá ổn định là `sourceRef` (duy nhất toàn bảng). Nạp lại cùng `sourceRef` ⇒ cùng `id`. `sourceRef` đã thuộc điểm đến khác ⇒ từ chối.
- **FR-T020-5 — Không làm mất địa điểm đang dùng.** Tệp thiếu địa điểm đang nằm trong lịch trình đã lưu hoặc phương án chờ chọn ⇒ `load` từ chối, liệt kê các `sourceRef`, không ghi gì. Hành vi tạm tới khi OQ-BE-12 được chốt (Bình chốt 03/12/2026).
- **FR-T020-6 — Chạy lệnh.** Lệnh là lượt chạy ứng dụng với `app.places.command` (`validate` hoặc `load`) và `app.places.file`. Xong thì thoát: mã 0 khi đạt, khác 0 khi lỗi. Lượt chạy lệnh **không** được kích hoạt `PlanJobRecovery`, nếu không job đang chạy của máy chủ thật bị đánh `failed`.

## 4. Giao diện & Trạng thái
n/a — không endpoint, không đổi màn. Người vận hành đọc kết quả ở đầu ra lệnh.

## 5. Giao diện tích hợp & Dữ liệu
Không có endpoint. Lệnh (PowerShell dùng `.\gradlew.bat`):

```
./gradlew bootRun --args="--app.places.command=validate --app.places.file=data/places/ha_noi.json --server.port=0"
./gradlew bootRun --args="--app.places.command=load --app.places.file=data/places/ha_noi.json --server.port=0"
```

Tệp: `data/places/<code>.json`, `code` theo bảng `destination` (vd `ha_noi`).

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `destination` | string | ✔ | `code` có trong bảng `destination` |
| `bounds` | `{minLat, minLng, maxLat, maxLng}` | ✔ | min < max |
| `places[]` | mảng | ✔ | ≥1 |

Mỗi phần tử `places[]`:

| Field | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `sourceRef` | string ≤64 | ✔ | Duy nhất trong tệp; `osm:node/…`, `osm:way/…`, `osm:relation/…` hoặc `manual:<slug>` |
| `type` | enum | ✔ | `attraction` · `lodging` · `dining` |
| `name` | string ≤255 | ✔ | Không trống; cùng tên với địa điểm khác trong 50 m ⇒ lỗi |
| `coordinates` | `{lat, lng}` | — | Có thì nằm trong `bounds`; vắng = không định vị được (PRD M-03) |
| `interestTags` | `Interest[]` | ✔ | Có thể rỗng (báo ở độ phủ); 8 giá trị `account-api.md` §3.3 |
| `dishes` | string[] | — | Chỉ `dining` |
| `source` | Nguồn | ✔ | |
| `openingHours` | `{weekly[], closedDates[]?, source}` | — | Vắng ⇒ `unknown`. `weekly` đủ 7 ngày 1 → 7, mỗi ngày một dòng `{dayOfWeek, isClosed, periods: [{open, close}]}` (`HH:mm`); `isClosed` ⇒ `periods` rỗng; không đóng ⇒ ≥1 ca; `open ≠ close`; ca không chồng; `close < open` là ca qua đêm, hợp lệ |
| `visitDuration` | `{minutes, source}` | — | Chỉ `attraction`; nguyên 1–1440. Vắng ⇒ `unknown` |
| `price` | `{amountVnd, source}` | — | Nguyên ≥0. Vắng ⇒ thiếu giá |
| `providerUrl` | string ≤1024 | — | `https`, không có tham số theo dõi (`utm_*`, `aff*`) |

Đơn vị giá suy theo loại (`place-api.md` §3.4): `lodging` ⇒ `per_room_night`, còn lại ⇒ `per_person`.

**Nguồn** = `{name, url?, updatedAt?, enteredBy?, verifiedBy?, verifiedAt?}`. `name` ≤64, bắt buộc. `updatedAt`, `verifiedAt` là ISO UTC. Ở `openingHours`, `price`, `visitDuration`: `name` là `nhập tay` ⇒ `url` bắt buộc. `url`, `enteredBy`, `verifiedBy`, `verifiedAt` **chỉ nằm trong tệp**, không ghi CSDL (Bình chốt 03/12/2026); hai trường tên người là người trong đội.

## 5b. Data model & Migration
- **Module sở hữu:** `place`.
- **Diff với schema thật:** chưa có bảng `place*`; migration mới `V10__place.sql` (kế `V9`), forward-only, không seed.

| Bảng | Cột |
|---|---|
| `place` | `id uuid PK` (UUIDv7 do code sinh) · `destination_id uuid NOT NULL → destination` · `source_ref varchar(64) NOT NULL UNIQUE` · `type varchar(16) NOT NULL` · `name varchar(255) NOT NULL` · `location geography(Point,4326)` · `interest_tags varchar(32)[] NOT NULL DEFAULT '{}'` · `dishes text[]` · `visit_minutes integer` · `visit_source varchar(64)` · `visit_updated_at timestamptz` · `price_amount_vnd bigint` · `price_unit varchar(16) NOT NULL` · `price_source varchar(64)` · `price_updated_at timestamptz` · `rating numeric(2,1)` · `rating_count integer` · `provider_url varchar(1024)` · `opening_hours_status varchar(8) NOT NULL` · `opening_hours_source varchar(64)` · `opening_hours_updated_at timestamptz` · `source varchar(64) NOT NULL` · `source_updated_at timestamptz` · `created_at`, `updated_at timestamptz NOT NULL` |
| `place_opening_period` | `id uuid PK` · `place_id → place ON DELETE CASCADE` · `day_of_week smallint NOT NULL` (1–7) · `is_closed boolean NOT NULL` · `open_time`, `close_time time` (NULL khi `is_closed`) |
| `place_closed_date` | `place_id → place ON DELETE CASCADE` · `closed_on date` · PK `(place_id, closed_on)` ⏳ CQ-PL-02 |

- CHECK: `type`, `price_unit`, `opening_hours_status` theo enum contract; `visit_minutes > 0`; `price_amount_vnd >= 0`; `day_of_week` 1–7; `is_closed` ⇔ hai giờ đều NULL.
- Index: GiST `location`; `(destination_id, type)`; `place_opening_period(place_id)`.
- So với `data-model.md` §4.1: thêm `source_ref` (khoá ổn định của AC-BE-44.6) và `id` ở `place_opening_period`.
- **Không** thêm FK `itinerary_activity.place_id → place`: địa điểm mock không có trong bảng `place` (§11).

## 6. Quy tắc nghiệp vụ & Biên
- Thiếu ≠ 0: giá, thời lượng, giờ thiếu ⇒ `NULL` + `unknown`, không có giá trị mặc định (BRULE-ATP-13, 19).
- Địa điểm không toạ độ vẫn lưu (PRD M-03). Thời lượng nhập tay ghi nguồn `nhập tay` (AC-F34.5).
- Ca qua đêm được lưu; bộ xếp giờ hiện bỏ qua ca này (`PlaceInputMapper`).
- Module `place` không đọc bảng của module khác: dùng `PlaceUsagePort` (trong `place`, theo mẫu `TripItineraryPort`); `itinerary` trả lời từ `itinerary_activity.place_id`, `planner` từ phương án chờ chọn (`plan_option.snapshot`).
- Hai lượt `load` cùng điểm đến: khoá tư vấn theo điểm đến trong giao dịch, lượt sau chờ.
- Tiến trình chết giữa chừng ⇒ giao dịch huỷ, dữ liệu cũ nguyên vẹn.
- Khoảng hở còn lại: người dùng chọn phương án, hoặc job tạo phương án xong, đúng lúc `load` xoá địa điểm đó. Vì vậy chỉ chạy `load` lúc máy chủ không có người dùng (ghi ở README).
- Lệnh chạy ở `ApplicationRunner` ưu tiên cao nhất và kết thúc tiến trình trước `ApplicationReadyEvent` ⇒ `PlanJobRecovery.recover` và `MockAccountSeeder` không chạy. Flyway vẫn chạy như mọi lượt khởi động.

## 7. Xử lý lỗi
Không thêm mã lỗi API.

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| n/a | n/a | n/a | n/a | Lệnh in danh sách lỗi (`sourceRef`, field, lý do), thoát mã khác 0; bảng địa điểm không đổi |

## 8. NFR liên quan
- NFR-ATP-05: mỗi số liệu có nguồn, có thời điểm khi nguồn có.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T020-1** (AC-BE-44.5) — WHEN `load` tệp hợp lệ THE SYSTEM SHALL thay dữ liệu của đúng điểm đến đó trong một giao dịch và giữ nguồn, thời điểm từng nhóm trường.
- [ ] **AC-T020-2** (AC-BE-44.5) — WHEN tệp có bất kỳ lỗi nào THE SYSTEM SHALL liệt kê mọi lỗi, không ghi phần nào và thoát mã khác 0.
- [ ] **AC-T020-3** (AC-BE-44.6) — WHEN nạp lại một điểm đến THE SYSTEM SHALL giữ nguyên `id` của địa điểm có cùng `sourceRef`.
- [ ] **AC-T020-4** — WHEN tệp thiếu địa điểm đang có trong lịch trình đã lưu hoặc phương án chờ chọn THE SYSTEM SHALL từ chối, nêu các `sourceRef`, không ghi gì.
- [ ] **AC-T020-5** (AC-BE-44.3, 44.4) — WHEN chạy `validate` THE SYSTEM SHALL báo độ phủ của điểm đến, nêu tên địa điểm tham quan, ăn uống thiếu nhãn, và không ghi bảng địa điểm.
- [ ] **AC-T020-6** (AC-BE-44.2) — WHEN giờ, giá hoặc thời lượng có giá trị mà thiếu nguồn, hoặc nguồn `nhập tay` thiếu `url` THE SYSTEM SHALL báo lỗi.
- [ ] **AC-T020-7** — WHEN một lệnh chạy xong hoặc lỗi THE SYSTEM SHALL kết thúc tiến trình mà không chuyển job `queued`/`running` nào sang `failed`.
- [ ] **AC-T020-8** — WHEN `load` lỗi ở bước ghi bất kỳ THE SYSTEM SHALL giữ nguyên dữ liệu cũ của điểm đến.

## 10. Test Cases (≥3)
- [ ] Write test: `PlaceFileValidatorTest` (unit) — tệp đủ trường hợp lệ; JSON hỏng; trường lạ; trùng `sourceRef`; toạ độ ngoài `bounds`; cùng tên trong 50 m; thiếu nguồn; `nhập tay` thiếu `url`; giờ thiếu ngày, ca chồng, `open = close`; ca qua đêm hợp lệ; thời lượng 0 và trên loại không phải tham quan; giá âm; nhiều lỗi một tệp ⇒ liệt kê đủ (AC-T020-2, 6).
- [ ] Write test: `PlaceFileValidatorTest` — độ phủ: 2 tham quan (1 có thời lượng), 1 ăn uống thiếu nhãn ⇒ thời lượng 50%, nêu tên địa điểm thiếu nhãn (AC-T020-5).
- [ ] Write test: `PlaceLoadIT` (Testcontainers) — nạp lần đầu; nạp lại giữ `id`; địa điểm bỏ khỏi tệp bị xoá khi không ai dùng; điểm đến khác không đổi; `sourceRef` của điểm đến khác ⇒ từ chối (AC-T020-1, 3).
- [ ] Write test: `PlaceLoadIT` — địa điểm trong lịch trình đã lưu, trong phương án chờ chọn ⇒ từ chối, số dòng không đổi (AC-T020-4); lỗi ép ở bước ghi cuối ⇒ dữ liệu cũ nguyên vẹn (AC-T020-8); hai lượt `load` cùng lúc ⇒ kết quả là một trong hai tệp, không trộn.
- [ ] Write test: `PlaceDataCommandIT` — mã thoát 0 và khác 0; job `running` có sẵn không đổi trạng thái sau khi lệnh chạy (AC-T020-7).

Không có AI ⇒ không cần eval case.

**Map TEST_PLAN:** (b) Integration "Module + lưu trữ" (không đổi SP-01).

## 11. Giả định & Câu hỏi mở
- **OQ-BE-12** (mở): xử lý địa điểm bị bỏ khi lịch trình còn dùng. Tạm: `load` từ chối. Chốt trước khi nạp 5 điểm đến còn lại.
- **Lệch ADR-E04 Decision 3** (Bình chốt 03/12/2026, Sang duyệt bằng PR spec): chưa tạo bảng `place_field_source`; `url`, người nhập, người xác minh giữ trong tệp JSON (có lịch sử git). Bảng `intercity_leg` để task của `routing`.
- **FK `itinerary_activity.place_id`**: chưa thêm được khi còn chạy mock; cần quyết riêng.
- **CQ-PL-02** (mở): `closedDates` là ngày cụ thể; lưu như data-model §4.1.
- **Đường dẫn `data/places/`** ở gốc repo `travel-backend` (ADR-E04 Decision 6 để Backend TL chốt; mã ở repo này theo ESC-002).

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V10__place.sql` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceFile.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceFileValidator.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceLoadService.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceUsagePort.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceDataCommand.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryPlaceUsage.java` — tạo mới
- `src/main/java/com/aitravelplanner/itinerary/persistence/ItineraryActivityRepository.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanOptionPlaceUsage.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/persistence/PlanOptionRepository.java` — sửa
- `src/test/java/com/aitravelplanner/place/application/PlaceFileValidatorTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlaceLoadIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlaceDataCommandIT.java` — tạo mới
- `src/test/resources/places/ha_noi-sample.json` — tạo mới
- `.claude/rules/05-commands.md` — sửa
- `README.md` — sửa
