# TASK-008: Danh mục địa điểm mẫu (mock-first) và tìm địa điểm của điểm đến
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~5h · **Session**: 1 Claude Code session
**Chain**: CH-008-plan-generation (1/5)
**Dependencies**: none — dùng `DestinationService` + 6 id điểm đến cố định của TASK-005 (V5, đã xong); không phụ thuộc task nào trong chain
**Parallel**: no — đụng `ErrorCode.java`, `ApiPaths.java` với TASK-011, TASK-012 và `application.yaml` với TASK-011 (đã kiểm bằng task-collision.sh, xem §11); cả hai đã `blocks` bởi task này nên trùng chỉ là thứ tự. Với TASK-009, TASK-010 §12 rời hoàn toàn ⇒ chạy song song được

> ➡️ **Con trỏ 03/12/2026 → TASK-021** (phiếu này đã ship, đóng băng). Bị thay khi TASK-021 ship: phần "`INTEGRATION_PLACES = real` ⇒ không khởi động" ở §1, FR-T008-6, AC §9 và §10 `PlaceSourceConfigTest`. **Vẫn đúng:** `mock` + profile `prod` ⇒ không khởi động, dữ liệu mock, endpoint tìm địa điểm, mọi AC còn lại.

## 1. Mục đích & Phạm vi
Dựng nguồn dữ liệu địa điểm đầu tiên của hệ: mỗi điểm đến trong 6 điểm đến có 10 địa điểm mẫu (tham quan, lưu trú, ăn uống), gồm đủ các ca dữ liệu thiếu (giờ mở cửa, thời lượng, giá, toạ độ, đóng cả ngày). Bộ lập lịch (TASK-011) lấy ứng viên từ đây; App tìm được địa điểm để thêm hoạt động (`activity-add`). Dữ liệu thật chờ ADR-E04 nên task này chỉ có **bản mock** sau adapter `PlaceSource` (ADR-E07 mock-first) — đây là phần "seed" mà chain cần trước khi job tạo phương án có thể chạy thật (Bước 0: phụ thuộc `data` ⇒ tách thành task đầu chain).

**In-scope:**
- Adapter `PlaceSource` trong `integrations/places/` (interface) + `MockPlaceSource` tất định theo `place-api.md` §5: 60 địa điểm (10 × 6), `id` dạng `01900000-0000-7000-8000-0000000e{DD}{SS}`.
- Chọn bản mock/thật bằng `INTEGRATION_PLACES` (`mock` mặc định). `real` ⇒ khởi động thất bại (chưa có bản thật — ADR-E04); `mock` với profile `prod` ⇒ khởi động thất bại (R-BE-09, architecture §5).
- Module `place`: `PlaceService` — `placesOf(destinationId)` (cho planner ở TASK-011, rule 03 luật 4) và `search(…)` cho endpoint.
- `GET /api/app/v1/place/destinations/{destinationId}/places` (`place-api.md` v0.1 §2.1): lọc `type`, `q`, phân trang `limit`/`offset`, thứ tự ⏳ đánh giá.

**Out-of-scope:**
- Bản thật `PlaceSource`, bảng `place*` trong CSDL, lệnh `validate`/`load`, báo cáo độ phủ (FR-BE-44 AC-44.2 → 44.7) → sau ADR-E04 `Accepted` (task riêng, ngoài chain).
- Ứng viên theo mức phù hợp sở thích (FR-BE-26), toạ độ PostGIS → task planner sau (TASK-011 chỉ cần `placesOf`).
- Chi tiết địa điểm (`place-detail`) — App dùng `Place` có sẵn trong phương án/lịch trình, không có endpoint riêng.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-28 (AC-F28.7) · F-GD1-34 (AC-F34.3) · F-GD1-18 (AC-F18.2, F18.4) · F-GD1-19 (AC-F19.2, F19.3) · F-GD1-25 (AC-F25.2, F25.3) · F-GD1-31 (AC-F31.1) · FL-10, 11, 12 | |
| BRD | R-01 · BRULE-ATP-13, 14, 19 · NFR-ATP-05 | |
| PRD hệ | FR-BE-40 (AC-BE-40.1 → 40.6) · FR-BE-44 (chỉ phần dữ liệu mẫu chạy được bằng mock; AC-BE-44.1 đo ở TASK-011) · R-BE-01, R-BE-09 | |
| NFR | NFR-ATP-10 (p95 < 2 giây) · NFR-ATP-05 (nguồn + thời điểm) | |
| ADR | ADR-E07 mock-first (*Proposed*) · ADR-E04 dữ liệu địa điểm (*Proposed* — chỉ mock) · ADR-E02 (Accepted) | |
| Architecture | §2 Module `place`, `integrations` · §5 bảng adapter dòng "Dữ liệu địa điểm — `PlaceSource`" | |
| Contract | `place-api.md` v0.1 §2.1, §3.1 → §3.4, §4, §5 · `trip-api.md` v0.1 §2.1 (6 id điểm đến) · `account-api.md` §3.3 (`Interest`), §3.4 (`fieldErrors`), §4.1 · `_conventions.md` §3, §4 | Pin v0.1 |
| Design (consumer) | `afp-design/app/pages/activity-add.md` (ô tìm, chip loại, thời lượng / giờ mở cửa, trạng thái rỗng) | Consumer: afp-app |
| TEST_PLAN | (b) Integration "Module + lưu trữ + adapter mock" · (b) Contract "Response khớp `api-contracts/*`" | SP-01 dùng dữ liệu này ở TASK-011 |
| Chain | CH-008-plan-generation: **TASK-008 (1/5) dữ liệu địa điểm mock + tìm** · TASK-009 (2/5) bộ xếp giờ + bộ kiểm · TASK-010 (3/5) chi phí + xếp hạng · TASK-011 (4/5) job tạo phương án + pipeline + AI mock · TASK-012 (5/5) danh sách phương án + nối `trip` | 008/009/010 chạy song song; 011 chờ cả ba; 012 chờ 011 |

## 3. Yêu cầu chức năng
- **FR-T008-1** — `MockPlaceSource.placesOf(destinationId)` trả đúng 10 `Place` cho mỗi id trong 6 điểm đến, theo bảng §5.3 (đặc điểm từng `SS` theo `place-api.md` §5), luôn cùng giá trị qua mọi lần gọi; id điểm đến khác ⇒ danh sách rỗng. `DD` = 2 chữ số cuối của id điểm đến (`…000000000002` ⇒ `02`).
- **FR-T008-2** — Dữ liệu thiếu luôn là `null` + `status = unknown` (không bao giờ `0`): `…03` thiếu thời lượng, `…04` thiếu giá, `…05` thiếu toạ độ, `…02` thiếu giờ mở cửa (`weekly = null`), `…10` quán ăn thiếu giá; `…06` đóng cả thứ Hai (`isClosed = true`, `periods = []`). Mọi số tiền `isEstimate = true`; mọi bản ghi có `source` (BRULE-ATP-13, 14, 19; NFR-ATP-05).
- **FR-T008-3** — `GET /place/destinations/{destinationId}/places` trả `Place[]` của đúng điểm đến đó + `pagination`; `type` lọc đúng loại; `q` khớp một phần tên, ⏳ không phân biệt hoa thường và dấu tiếng Việt (gồm `đ`/`Đ` ↔ `d`).
- **FR-T008-4** — Thứ tự ⏳ `rating` giảm dần → `ratingCount` giảm dần → địa điểm thiếu đánh giá xếp cuối → `id` tăng dần (ổn định khi phân trang). `limit` 1–50 (mặc định 20), `offset` ≥ 0 (mặc định 0), `total` = số địa điểm khớp bộ lọc; `offset ≥ total` ⇒ `data = []`.
- **FR-T008-5** — `destinationId` không thuộc 6 điểm đến (kể cả không phải UUID) ⇒ `404 PLACE_DESTINATION_NOT_FOUND`. `type` ngoài enum, `q` ngoài 2–100 ký tự, `limit` ngoài 1–50 hoặc không phải số, `offset < 0` hoặc không phải số ⇒ `422 PLACE_QUERY_INVALID` + `fieldErrors` liệt kê **mọi** tham số sai (field = tên tham số).
- **FR-T008-6** — Chọn adapter theo `app.integration.places.mode` (`INTEGRATION_PLACES`, mặc định `mock`): `mock` + profile `prod` ⇒ không khởi động được; `real` ⇒ không khởi động được, thông báo "chưa có bản thật — ADR-E04". Module `place` chỉ gọi `PlaceSource` (rule 03 luật 1), kiểm điểm đến qua `DestinationService` (luật 4).

## 4. Giao diện & Trạng thái
n/a (Backend). App `activity-add`: đang chờ response ⇒ skeleton danh sách; `data = []` ⇒ Rỗng "Không tìm thấy địa điểm phù hợp trong dữ liệu của {điểm đến}." (contract §5: `q = "zzz"` cho ra ca này); `4xx`/`5xx` ⇒ ST-ERROR + "Thử lại"; mất mạng ⇒ ST-OFFLINE (App tự xử). Dòng danh sách dùng `name`, `type`, `visitDuration` ("Chưa có thời lượng" khi `minutes = null`), `openingHours` ("Chưa có giờ mở cửa" khi `status = unknown`) — đều có trong `Place`.

## 5. Giao diện tích hợp & Dữ liệu
### 5.1 `GET /api/app/v1/place/destinations/{destinationId}/places`
Header: `Authorization: Bearer` (guard chung `/api/app`: thiếu token `401`, chưa có tài khoản ATP `403 ACCOUNT_NOT_REGISTERED`). Không body. Không `Idempotency-Key` (GET).

Path: `destinationId` — string; một trong 6 id `trip-api.md` §2.1.

Query:
| Tham số | Kiểu | Bắt buộc | Ràng buộc |
|---|---|---|---|
| `type` | enum | optional | `attraction` · `lodging` · `dining`; vắng = mọi loại |
| `q` | string | optional | 2–100 ký tự; khớp một phần `name`, ⏳ không phân biệt hoa thường và dấu |
| `limit` | integer | optional | 1–50, mặc định 20 |
| `offset` | integer | optional | ≥ 0, mặc định 0 |

Response `200` — envelope `{ success: true, data: Place[], pagination: { limit, offset, total } }`.

### 5.2 `Place` (`place-api.md` §3.1 → §3.4 — trích, không thêm field)
| Field | Kiểu | Null |
|---|---|---|
| `id` | UUIDv7 | — |
| `destinationId` | UUIDv7 | — |
| `type` | `attraction` \| `lodging` \| `dining` | — |
| `name` | string | — |
| `coordinates` | `{ lat: number, lng: number }` | ✔ |
| `interestTags` | `Interest[]` (`account-api.md` §3.3) | — (có thể rỗng) |
| `dishes` | string[] | ✔ (luôn `null` khi không phải `dining`) |
| `openingHours` | `{ status: known\|unknown, weekly: { dayOfWeek: 1..7, isClosed: boolean, periods: { open: "HH:mm", close: "HH:mm" }[] }[] \| null, closedDates: "YYYY-MM-DD"[], source: string\|null, updatedAt: ISO\|null }` | — |
| `visitDuration` | `{ minutes: integer\|null, status: known\|unknown, source: string\|null, updatedAt: ISO\|null }` | — |
| `price` | `{ amountVnd: integer\|null, status: known\|unknown, unit: per_person\|per_room_night, isEstimate: true, source: string\|null, updatedAt: ISO\|null }` | — |
| `rating` | number | ✔ |
| `ratingCount` | integer | ✔ |
| `providerUrl` | string (URL) | ✔ |
| `source` | string | — |
| `updatedAt` | ISO UTC | ✔ |

Mọi field có mặt trong JSON kể cả khi `null` (App phân biệt "thiếu" với "không có field").

### 5.3 Dữ liệu mock (`place-api.md` §5 — giá trị cụ thể chốt ở đây, contract chỉ quy định đặc điểm)
Chung cho mọi bản ghi: `source = "Dữ liệu mẫu (mock)"`, `updatedAt = 2026-10-20T00:00:00Z` (bản ghi, giờ mở cửa, giá) — thời lượng có `source = "nhập tay"`, `updatedAt = 2026-10-22T00:00:00Z` (AC-F34.5); `closedDates = []`; giờ mở cửa mặc định 7 ngày `08:00–17:00`. Tên theo mẫu chung (người dùng duyệt 13/11/2026 — không dùng địa danh thật): `"Điểm tham quan mẫu {DD}-{SS}"`, `"Lưu trú mẫu {DD}-{SS}"`, `"Quán ăn mẫu {DD}-{SS}"`. Toạ độ = tâm điểm đến (bảng dưới) + `SS × 0,001` vào `lat` và `lng`.

| `SS` | `type` | Đặc điểm (contract §5) | Giá trị chốt |
|---|---|---|---|
| 01 | attraction | Đủ dữ liệu (như ví dụ §2.1) | 45 phút · 120.000 `per_person` · `rating` 4,6 / 12.850 · tags `culture_history`, `photography` |
| 02 | attraction | `openingHours.status = unknown` | `weekly = null`, `source = null`, `updatedAt = null` · 60 phút · 50.000 · 4,2 / 830 · tags `nature` |
| 03 | attraction | `visitDuration` thiếu | `minutes = null`, `status = unknown`, `source = null`, `updatedAt = null` · 30.000 · 4,0 / 410 · tags `shopping`, `food` |
| 04 | attraction | `price` thiếu | `amountVnd = null`, `status = unknown`, `unit = per_person`, `source = null`, `updatedAt = null` · 90 phút · 4,4 / 2.100 · tags `culture_history` |
| 05 | attraction | `coordinates = null` | 60 phút · 40.000 · 3,9 / 150 · tags `entertainment` |
| 06 | attraction | Đóng cả thứ Hai | `dayOfWeek = 1`: `isClosed = true`, `periods = []` · 120 phút · 150.000 · 4,5 / 5.600 · tags `nature`, `photography` |
| 07 | lodging | `per_room_night`, có `providerUrl` | 600.000/đêm · 4,3 / 980 · `providerUrl = "https://example.invalid/lodging/{DD}07"` · tags `[]` · giờ mở cửa 7 ngày `00:00–23:59` · `visitDuration` thiếu |
| 08 | lodging | như 07 | 1.200.000/đêm · `rating = null`, `ratingCount = null` · `providerUrl = "https://example.invalid/lodging/{DD}08"` · tags `[]` · như 07 |
| 09 | dining | có `dishes` | `dishes = ["Món mẫu A", "Món mẫu B"]` · 80.000 `per_person` · 4,1 / 760 · tags `food` · 7 ngày `06:00–22:00` · 60 phút |
| 10 | dining | có `dishes`, **thiếu giá** | `dishes = ["Món mẫu C"]` · `amountVnd = null`, `status = unknown` · 4,7 / 3.300 · tags `food` · 7 ngày `06:00–22:00` · 45 phút |

`providerUrl = null` với mọi bản ghi không phải lưu trú.

Tâm điểm đến (toạ độ địa lý công khai, chỉ để có số hợp lệ cho mock; không phải dữ liệu địa điểm): Hà Nội `01` 21,0285 / 105,8542 · Đà Nẵng `02` 16,0544 / 108,2022 · Hội An `03` 15,8801 / 108,3380 · Đà Lạt `04` 11,9404 / 108,4583 · TP.HCM `05` 10,7769 / 106,7009 · Vũng Tàu `06` 10,3460 / 107,0843.

## 5b. Data model & Migration
n/a — task không chạm lưu trữ: dữ liệu mock nằm trong mã (`MockPlaceSource`, tất định), không có bảng `place*`. Schema dữ liệu địa điểm (architecture §4 dòng "Địa điểm") chốt cùng bản thật sau ADR-E04 — đặt bảng bây giờ là quyết định trước ADR (hard rule #6). Không có migration.

**Module sở hữu:** `place` (rule 03). Module khác cần địa điểm gọi `PlaceService.placesOf` — không đọc `PlaceSource` trực tiếp.

## 6. Quy tắc nghiệp vụ & Biên
- Thứ tự xử lý: token → có tài khoản → kiểm `destinationId` (404) → kiểm query (422) → lọc → xếp → cắt trang. `destinationId` sai và query sai cùng lúc ⇒ `404` (tài nguyên trước, tham số sau).
- `destinationId`: nhận dạng chuỗi; không parse được UUID hoặc không có trong `DestinationService.all()` ⇒ `404 PLACE_DESTINATION_NOT_FOUND`.
- `q`: đếm độ dài trên chuỗi gốc (không trim) theo số ký tự Unicode; chuẩn hoá cả `q` và `name` bằng: chữ thường (`Locale.ROOT`) → NFD → bỏ dấu kết hợp (`\p{M}`) → `đ` ⇒ `d`; khớp `contains`. `q = "zzz"` ⇒ rỗng (`place-api.md` §5).
- `limit`/`offset` không phải số nguyên (`limit=abc`) ⇒ `422 PLACE_QUERY_INVALID` với field `limit` — không để rơi về `400 COMMON_BAD_REQUEST` của handler chung (contract §2.1 chỉ có `422`).
- Mã `fieldErrors[].code` = `PLACE_QUERY_INVALID` cho mọi tham số (contract không có mã riêng theo trường — §11); `messageVi` nêu ràng buộc của tham số đó.
- Thứ tự §3 FR-T008-4: so `rating` (null cuối) → `ratingCount` (null cuối) → `id` tăng dần.
- Mock tất định: không đọc đồng hồ, không ngẫu nhiên; dựng một lần lúc khởi tạo bean, trả danh sách bất biến.
- Không log query `q` (có thể chứa chữ người dùng gõ); log `destinationId` + số kết quả ở mức debug.

## 7. Xử lý lỗi
| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. | `destinationId` ngoài 6 điểm đến / không phải UUID |
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. | `details.fieldErrors[]` tại `type`, `q`, `limit`, `offset` |
| `ACCOUNT_NOT_REGISTERED` | 403 | (TASK-003) | | Token hợp lệ, chưa có tài khoản ATP |
| `AUTH_TOKEN_MISSING` · `AUTH_*` | 401 | (TASK-002) | | |

Hai mã `PLACE_*` thêm vào `ErrorCode` (nguyên văn `place-api.md` §4).

## 8. NFR liên quan
- NFR-ATP-10: p95 < 2 giây — lọc/xếp trong bộ nhớ trên ≤ 10 bản ghi mỗi điểm đến; 1 lần đọc danh mục điểm đến (6 dòng).
- NFR-ATP-05: mọi số liệu có `source` (+ `updatedAt` khi có).
- R-BE-09: prod không chạy mock.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN gọi `MockPlaceSource.placesOf` với mỗi id trong 6 điểm đến THE SYSTEM SHALL trả đúng 10 địa điểm, `id` theo mẫu `01900000-0000-7000-8000-0000000e{DD}{SS}` với `SS` 01→10, `destinationId` đúng, loại theo §5.3 (6 tham quan, 2 lưu trú, 2 ăn uống); WHEN gọi với id khác THE SYSTEM SHALL trả rỗng.
- [ ] WHEN đọc bản ghi `…03`, `…04`, `…05`, `…02`, `…10` THE SYSTEM SHALL trả lần lượt `visitDuration.minutes = null` + `unknown`, `price.amountVnd = null` + `unknown`, `coordinates = null`, `openingHours.weekly = null` + `unknown`, `price.amountVnd = null` + `unknown` — không bản ghi nào có `amountVnd = 0` hay `minutes = 0` (AC-BE-40.3).
- [ ] WHEN đọc bản ghi `…06` THE SYSTEM SHALL có `weekly` ngày `dayOfWeek = 1` với `isClosed = true`, `periods = []`, các ngày khác mở `08:00–17:00` (AC-F18.4).
- [ ] WHEN đọc bất kỳ bản ghi nào THE SYSTEM SHALL có `source` khác rỗng và `price.isEstimate = true`; bản ghi có thời lượng ghi `visitDuration.source = "nhập tay"` (AC-BE-40.2, AC-F34.5).
- [ ] WHEN gọi `GET /place/destinations/{Hội An}/places` không query THE SYSTEM SHALL trả `200`, 10 `Place` của Hội An đúng đủ field §5.2 (key có mặt kể cả khi `null`), `pagination = {20, 0, 10}`, xếp `rating` giảm dần, bản ghi thiếu đánh giá (`…0308`) ở cuối (AC-BE-40.1, 40.6).
- [ ] WHEN `type=lodging` THE SYSTEM SHALL chỉ trả 2 bản ghi lưu trú, mỗi bản ghi có `price.unit = per_room_night` và `providerUrl` là URL không có tham số truy vấn; WHEN `type=attraction` THE SYSTEM SHALL trả 6 bản ghi với `providerUrl = null` (AC-BE-40.5).
- [ ] WHEN `q=DIEM THAM QUAN MAU 03-01` hoặc `q=điểm tham quan mẫu 03-01` THE SYSTEM SHALL trả đúng bản ghi `…e0301`; WHEN `q=quan an` THE SYSTEM SHALL trả 2 quán ăn của điểm đến đó; WHEN `q=zzz` THE SYSTEM SHALL trả `data = []`, `total = 0` (AC-BE-40.6 ⏳, contract §5).
- [ ] WHEN `limit=3&offset=0` rồi `limit=3&offset=3` THE SYSTEM SHALL trả hai trang không trùng, `total = 10` ở cả hai; WHEN `offset=10` THE SYSTEM SHALL trả `[]`, `total = 10`.
- [ ] WHEN `destinationId` là UUID không thuộc 6 điểm đến hoặc là `abc` THE SYSTEM SHALL trả `404 PLACE_DESTINATION_NOT_FOUND` (AC-BE-40.4).
- [ ] WHEN `q=a` hoặc `q` dài 101 ký tự, `limit=0`, `limit=51`, `limit=abc`, `offset=-1`, `type=hotel` THE SYSTEM SHALL trả `422 PLACE_QUERY_INVALID` với `fieldErrors[].field` đúng tham số sai; WHEN cùng lúc `q=a&limit=0` THE SYSTEM SHALL liệt kê cả hai field (AC-BE-40.4).
- [ ] WHEN không có token THE SYSTEM SHALL trả `401 AUTH_TOKEN_MISSING`; WHEN token hợp lệ chưa có tài khoản ATP THE SYSTEM SHALL trả `403 ACCOUNT_NOT_REGISTERED`.
- [ ] WHEN khởi động với `INTEGRATION_PLACES=mock` và profile `prod` THE SYSTEM SHALL không khởi động được; WHEN `INTEGRATION_PLACES=real` THE SYSTEM SHALL không khởi động được và báo chưa có bản thật (ADR-E04); WHEN `mock` không có profile `prod` THE SYSTEM SHALL dùng `MockPlaceSource` (R-BE-09, ADR-E07).
- [ ] WHEN `PlaceService.placesOf(Đà Nẵng)` THE SYSTEM SHALL trả 10 địa điểm của Đà Nẵng (cùng dữ liệu `PlaceSource`) — cửa cho planner (rule 03 luật 4).

## 10. Test Cases (≥3)
- [ ] Write test: `MockPlaceSourceTest` (unit) — 6 điểm đến × 10 bản ghi; tập `id` đúng mẫu `e{DD}{SS}`; loại theo `SS`; bản ghi `…03/04/05/02/10` thiếu đúng trường, `status = unknown`; không có `amountVnd == 0`/`minutes == 0` trong 60 bản ghi; `…06` đóng thứ Hai; `…07/08` `per_room_night` + `providerUrl` không có `?`; `…09/10` có `dishes`, loại khác `dishes = null`; mọi bản ghi `source` khác rỗng, `price.isEstimate = true`; hai lần gọi trả danh sách bằng nhau; id lạ ⇒ rỗng; toạ độ `…01` của Đà Nẵng = (16,0554; 108,2032).
- [ ] Write test: `PlaceServiceTest` (unit, `PlaceSource` + `DestinationService` giả) — chuẩn hoá `q` (hoa/thường, dấu, `đ`) khớp; thứ tự `rating` giảm dần, null cuối, hoà thì `ratingCount` rồi `id`; lọc `type`; cắt trang + `total`; lỗi query gom đủ mọi field sai; `destinationId` lạ / `abc` ⇒ `ApiException(PLACE_DESTINATION_NOT_FOUND)`; `placesOf` chuyển nguyên dữ liệu nguồn.
- [ ] Write test: `PlaceSearchIT` (Spring Boot + Testcontainers, Bearer `mock:user-a` đã đăng ký) — Hội An không query ⇒ 200, 10 bản ghi, đúng tập key §5.2 trên mọi phần tử (có `coordinates: null` ở `…0305`, `dishes: null` ở tham quan), `pagination {20,0,10}`, thứ tự đánh giá; `type=lodging` ⇒ 2; `q` có/không dấu; `q=zzz` ⇒ `[]`; phân trang 3+3, `offset=10`; 404 với UUID lạ và `abc`; 422 với từng tham số sai + gộp hai lỗi (đọc `error.details.fieldErrors`); 401 không token; 403 `mock:google-new`.
- [ ] Write test: `PlaceSourceConfigTest` (unit, `ApplicationContextRunner`) — `mock` không profile ⇒ bean `MockPlaceSource`; `mock` + `prod` ⇒ context lỗi; `real` ⇒ context lỗi có chữ `ADR-E04`.

**Map TEST_PLAN:** (b) Integration "adapter mock" · (b) Contract (`place-api.md` §2.1, §3) · (c) không có dữ liệu người dùng trong endpoint này. Không gọi AI ⇒ không cần eval case (rule 07); eval của chain ở TASK-011.

## 11. Giả định & Câu hỏi mở
- **ADR-E04 chưa Accepted** ⇒ chỉ có mock (ADR-E07, rule 03 luật 1), không thêm package (hard rule #5), không bảng CSDL. Dịch vụ dữ liệu địa điểm chưa `real` trên staging vào cuối nhóm Luồng AI ⇒ ghi `docs/progress/BLOCKERS.md` (architecture §5) — task này thêm dòng BLOCKERS "INT-02 dữ liệu địa điểm: chỉ mock, chờ ADR-E04".
- **Contract §5 tự mâu thuẫn**: mẫu id `e{2 số điểm đến}{2 số thứ tự}` nhưng ví dụ §2.1 là `…e0101` gắn `destinationId …0003` (Hội An), và ví dụ `itinerary-api.md` dùng `…e0201` cho Đà Nẵng. Task theo **mẫu id** (bảng §5 là quy tắc, ví dụ là minh hoạ) ⇒ `…e0101` thuộc Hà Nội. Đề xuất sửa ví dụ §2.1 ở bump `place-api.md` kế (CASC-E) — không chặn.
- **Tên mock chung chung** — người dùng duyệt 13/11/2026 (journal TASK-008): không dùng địa danh thật để không ai nhầm giờ/giá mock là thật; ví dụ "Chùa Cầu" của contract chỉ là minh hoạ.
- **Giá trị mock ngoài §5** (thời lượng, giá, đánh giá, nhãn, giờ mở cửa lưu trú/ăn uống, `SS 02→06` là tham quan) — contract không quy định; chốt ở §5.3 để test có giá trị kỳ vọng. Lưu trú không có thời lượng tham quan ⇒ `visitDuration` `unknown` (không dùng cho lịch có giờ).
- **`fieldErrors[].code`** — contract §2.1 chỉ nêu "fieldError tại `type`, `q`, `limit`, `offset`", không có mã riêng theo trường ⇒ dùng `PLACE_QUERY_INVALID` làm `code` của từng field. Có mã riêng ⇒ bump contract.
- **CQ-PL-01** (thứ tự kết quả) — theo ⏳ của contract (đánh giá); tiêu chí phụ `ratingCount`, `id` để phân trang ổn định.
- **CQ-PL-02** (ngày đóng cửa) — mock dùng `isClosed` theo thứ; `closedDates = []`.
- **FR-BE-40 thuộc "Must còn lại"** theo PRD, nhưng ở đây là cửa đọc của dữ liệu chain cần (FR-BE-44, Luồng AI) ⇒ đặt nhóm việc Luồng AI; endpoint dùng ngay cho `activity-add` khi App tới đó.
- **registry.md** — đóng task đổi dòng `GET /api/app/v1/place/destinations/{destinationId}/places` sang `mock` (chạy bằng dữ liệu mock, chưa có nguồn thật — đúng định nghĩa status `mock` của registry), trong PR spec đi cặp (rule 09).
- **Chuyến đi mock / `Place` trong phương án** — TASK-011 dùng `PlaceService.placesOf` làm danh sách ứng viên.
- **Parallel** — `bash .claude/skills/_shared/task-collision.sh "Luồng AI" TASK-008` (13/11/2026):
  ```
  - src/main/java/com/aitravelplanner/common/api/ErrorCode.java → TASK-008 TASK-011 TASK-012
  - src/main/java/com/aitravelplanner/common/api/ApiPaths.java → TASK-008 TASK-011 TASK-012
  - src/main/resources/application.yaml → TASK-008 TASK-011
  ```
  TASK-011 `blocks` bởi task này, TASK-012 `blocks` bởi TASK-011 ⇒ không chạy cùng lúc; TASK-009, TASK-010 không trùng file nào.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSource.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/MockPlaceSource.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSourceConfig.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/domain/Place.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/application/PlaceService.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/api/PlaceController.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/api/dto/PlaceResponse.java` — tạo mới
- `src/main/java/com/aitravelplanner/common/api/ErrorCode.java` — sửa (thêm `PLACE_DESTINATION_NOT_FOUND`, `PLACE_QUERY_INVALID`)
- `src/main/java/com/aitravelplanner/common/api/ApiPaths.java` — sửa (thêm `PLACE_DESTINATION_PLACES`)
- `src/main/resources/application.yaml` — sửa (`app.integration.places.mode`)
- `src/test/java/com/aitravelplanner/integrations/places/MockPlaceSourceTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/integrations/places/PlaceSourceConfigTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/application/PlaceServiceTest.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchIT.java` — tạo mới
- `docs/progress/BLOCKERS.md` — sửa (INT-02 chỉ mock)
- `docs/progress/journal/2026-11-13-task-008-place-catalog.md` — tạo mới
