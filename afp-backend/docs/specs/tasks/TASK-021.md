# TASK-021: Máy chủ đọc địa điểm từ CSDL và nạp thử Hà Nội
**Complexity**: S · **Nhóm việc**: Luồng AI · **Estimate**: ~4h · **Session**: 1 Claude Code session
**Chain**: CH-020-place-data (2/2)
**Dependencies**: TASK-020 (blocks) — bảng `place*`, `PlaceStore`, lệnh `load` · TASK-008 (file, đã xong) — `PlaceSource`, `PlaceSourceConfig` · ADR-E04 `Accepted`
**Parallel**: no — đã kiểm bằng task-collision.sh 03/12/2026: trùng TASK-008 (`PlaceSource.java`, `PlaceSourceConfig.java`, `PlaceSourceConfigTest.java`, `application.yaml`), TASK-011, TASK-015 (`application.yaml`), TASK-018 (`application.yaml`, `CLAUDE.md`, `.claude/rules/02-tech-stack.md`) — đều đã ship; và TASK-020 (`PlaceStore.java`, `ha_noi-sample.json`; `blocks`). Trùng chỉ là thứ tự.

> Thay phần `INTEGRATION_PLACES = real` của FR-T008-6, AC và `PlaceSourceConfigTest` trong TASK-008 (đã ship, đóng băng; viết lúc ADR-E04 chưa `Accepted`). Vẫn đúng: `mock` + profile `prod` ⇒ không khởi động, và mọi phần khác của TASK-008.

**Delta so với TASK-008:**

| Chỗ trong TASK-008 | Bản cũ | Bản mới |
|---|---|---|
| FR-T008-6, AC §9, test `PlaceSourceConfigTest` phần `real` | `real` ⇒ context lỗi có chữ `ADR-E04` | `real` ⇒ đọc CSDL |

## 1. Mục đích & Phạm vi
Khi `INTEGRATION_PLACES = real`, tạo phương án, tìm địa điểm và mở lịch trình dùng dữ liệu đã nạp vào CSDL. Nạp thử danh sách Hà Nội lấy từ OSM để thấy đường chạy thông.

**In-scope:**
- Bản thật của `PlaceSource` đọc bảng `place*`.
- `real` khởi động được; `mock` vẫn mặc định.
- Tệp `data/places/ha_noi.json` sinh từ danh sách 30 địa điểm của SPIKE-013 bằng script; chạy `validate`, `load` ở local và ghi báo cáo độ phủ vào journal.

**Out-of-scope:**
- Nhập tay giờ, giá, thời lượng, nhãn cho khoảng 54 nơi và xác minh chéo (ADR-E04 Decision 4 bước 4, 6).
- AC-BE-44.1 (≥1 phương án hợp lệ) trên dữ liệu Hà Nội thật: cần thời lượng nhập tay, vì điểm tham quan thiếu thời lượng không được xếp giờ (BRULE-ATP-19).
- Đưa lên staging (phiếu staging Railway); 5 điểm đến còn lại; cách xếp hạng khi thiếu đánh giá (ADR-E04).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-34 · F-GD1-28 (AC-F28.7) · FL-10, 11, 12 | |
| BRD | BRULE-ATP-13, 14, 19 · NFR-ATP-05 | |
| PRD hệ | FR-BE-40 (AC-BE-40.1, 40.2, 40.3, 40.5) · FR-BE-44 (AC-BE-44.2 phần trả ra) · R-BE-01, R-BE-09 | |
| ADR | ADR-E04 ("Nguồn đã chọn"; Decision 4 bước 2, 5, 7) · ADR-E07 · ADR-E02 | |
| Contract | `place-api.md` v0.1 §2.1, §3.1 → §3.4 | Không đổi contract |
| Data model | `data-model.md` §4.1; cột ở TASK-020 §5b | |
| Design (consumer) | `afp-design/app/pages/activity-add.md` | Không đổi màn |
| TEST_PLAN | (b) Integration "Module + lưu trữ + adapter mock" · SP-01 | |
| Chain | CH-020-place-data: TASK-020 (1/2) bảng + lệnh · **TASK-021 (2/2) máy chủ đọc CSDL + nạp thử Hà Nội** | 021 chờ 020 |

## 3. Yêu cầu chức năng
- **FR-T021-1 — Chọn bản.** `INTEGRATION_PLACES`: `mock` (mặc định) ⇒ như cũ, không đọc bảng `place*`; `real` ⇒ đọc CSDL; giá trị khác ⇒ không khởi động; `mock` + `prod` ⇒ không khởi động.
- **FR-T021-2 — Đọc.** `placesOf(destinationId)` trả mọi địa điểm của điểm đến kèm giờ, ngày đóng cửa, đúng kiểu `Place`; điểm đến chưa nạp ⇒ danh sách rỗng. Số câu truy vấn không phụ thuộc số địa điểm.
- **FR-T021-3 — Thiếu dữ liệu.** Cột `NULL` ⇒ `null` + `status = unknown` (không bao giờ 0); `weekly = null` khi `opening_hours_status = unknown`; `dishes = null` với loại khác `dining`; `isEstimate = true`.
- **FR-T021-4 — Tệp Hà Nội.** `scripts/osm-places.py` đọc danh sách CSV của SPIKE-013 và sinh `data/places/ha_noi.json` đúng §5 của TASK-020: `sourceRef = osm:<loại>/<id>`, tên, loại, toạ độ, `website` làm `providerUrl`, nguồn `OpenStreetMap`, thời điểm cập nhật là mốc bản trích. Chuỗi `opening_hours` chỉ nhận dạng đơn giản (dải ngày + dải giờ); dạng khác, hoặc `website` không phải `https` ⇒ để thiếu. Không sinh nhãn, giá, thời lượng.

## 4. Giao diện & Trạng thái
n/a — không đổi màn. Trường thiếu đã có trạng thái riêng trong contract.

## 5. Giao diện tích hợp & Dữ liệu
Không endpoint mới, không đổi field. `GET /api/app/v1/place/destinations/{destinationId}/places` (`place-api.md` §2.1) giữ nguyên request, response, lỗi. Cấu hình: `app.integration.places.mode` (`INTEGRATION_PLACES`).

REQUEST (trích `place-api.md` §2.1): `destinationId` UUID, required (path) · `type` enum, optional · `q` string 2–100, optional · `limit` integer 1–50, optional, mặc định 20 · `offset` integer ≥0, optional, mặc định 0.

RESPONSE: envelope `{success, data: Place[], pagination: {limit, offset, total}}`; `Place` và nullable theo §3.1 → §3.4:

| Field `Place` | Null | Cột |
|---|---|---|
| `id`, `destinationId`, `type`, `name`, `interestTags` | — | `id`, `destination_id`, `type`, `name`, `interest_tags` |
| `coordinates` | ✔ | `location` (`lat`, `lng`) |
| `dishes` | ✔ | `dishes` |
| `openingHours` | — (`weekly` ✔) | `opening_hours_*`, `place_opening_period`, `place_closed_date` |
| `visitDuration` | — (`minutes` ✔) | `visit_*` |
| `price` | — (`amountVnd` ✔) | `price_*` |
| `rating`, `ratingCount` | ✔ | như cột (đang `NULL`) |
| `providerUrl` | ✔ | `provider_url` |
| `source`, `updatedAt` | — / ✔ | `source`, `source_updated_at` |

## 5b. Data model & Migration
n/a — dùng bảng của TASK-020, không migration.

## 6. Quy tắc nghiệp vụ & Biên
- Bản thật nằm trong module `place` (đọc bảng của chính nó), hiện thực `PlaceSource` của `integrations`; `PlaceSourceConfig` chỉ chọn bản.
- `PlaceService` không đổi; thứ tự tìm kiếm giữ CQ-PL-01: mọi địa điểm thiếu đánh giá ⇒ xếp theo `id` tăng dần.
- Lịch trình cũ tạo bằng địa điểm mock không mở được khi chuyển sang `real` (id không có trong CSDL) ⇒ môi trường dùng `real` phải bắt đầu với CSDL trống. Không sửa code ở đây.
- Chuyển sang `real` mà điểm đến chưa nạp ⇒ tìm kiếm rỗng; job tạo phương án xử lý như khi không có ứng viên (TASK-011 giữ nguyên).
- Ghi công OSM (ODbL) trên App là việc của `afp-app` (ADR-E04 Consequences); tệp dữ liệu ghi nguồn từng bản ghi.
- AI đề xuất địa điểm, code loại ID lạ và kiểm lịch: giữ như TASK-011.

## 7. Xử lý lỗi
Không thêm mã lỗi; trích `place-api.md` §4:

| error_code | HTTP | messageVi | messageEn | Hành vi |
|---|---|---|---|---|
| `PLACE_DESTINATION_NOT_FOUND` | 404 | Không tìm thấy điểm đến. | Destination not found. | Như TASK-008 |
| `PLACE_QUERY_INVALID` | 422 | Điều kiện tìm kiếm chưa hợp lệ. | Invalid search parameters. | Như TASK-008 |

## 8. NFR liên quan
- NFR-ATP-10: tìm địa điểm p95 < 2 giây — kiểm bằng số câu truy vấn cố định, chưa đo tải.
- NFR-ATP-05: mỗi số liệu trả ra có nguồn và thời điểm khi nguồn có.

## 9. Acceptance Criteria (EARS)
- [ ] **AC-T021-1** — WHEN `INTEGRATION_PLACES = real` THE SYSTEM SHALL khởi động và trả địa điểm từ CSDL.
- [ ] **AC-T021-2** — WHEN `INTEGRATION_PLACES = mock` hoặc không đặt THE SYSTEM SHALL dùng dữ liệu mock; WHEN `mock` cùng profile `prod` THE SYSTEM SHALL không khởi động.
- [ ] **AC-T021-3** (AC-BE-40.3) — WHEN địa điểm thiếu giờ, thời lượng, giá hoặc toạ độ THE SYSTEM SHALL trả `null` + `status = unknown` (toạ độ: `null`), không trả 0.
- [ ] **AC-T021-4** (AC-BE-40.1, 40.2, 40.5) — WHEN tìm địa điểm ở `real` THE SYSTEM SHALL trả đúng điểm đến, đúng `type`, `q`, kèm nguồn và thời điểm từng nhóm trường; `providerUrl = null` khi không có đường dẫn.
- [ ] **AC-T021-5** — WHEN tạo phương án ở `real` với dữ liệu mẫu đủ thời lượng và AI mock THE SYSTEM SHALL trả ≥1 phương án chỉ gồm địa điểm trong CSDL.
- [ ] **AC-T021-6** — WHEN chạy `scripts/osm-places.py` trên danh sách 30 địa điểm THE SYSTEM SHALL sinh tệp mà `validate` không báo lỗi.

## 10. Test Cases (≥3)
- [ ] Write test: `DbPlaceSourceIT` (Testcontainers) — nạp `places/ha_noi-sample.json`, đọc lại đủ field; ca thiếu từng trường; đóng cả ngày, nhiều ca, ca qua đêm, ngày đóng cửa; điểm đến chưa nạp ⇒ rỗng; số câu truy vấn không tăng theo số địa điểm (AC-T021-1, 3).
- [ ] Write test: `PlaceSourceConfigTest` — sửa ca `real` theo bảng delta; giữ các ca mock, `prod`; thêm ca giá trị lạ (AC-T021-1, 2).
- [ ] Write test: `PlaceSearchRealIT` — endpoint ở `real`: `type`, `q` không dấu, phân trang, nguồn, `providerUrl` (AC-T021-4).
- [ ] Eval case: `PlanPipelineRealPlacesEvalTest` — dữ liệu mẫu + AI mock ⇒ ≥1 phương án hợp lệ, mọi địa điểm thuộc CSDL (AC-T021-5; EVAL-07 phần dữ liệu mẫu Hà Nội).
- [ ] Chạy tay, ghi journal: sinh `ha_noi.json`, `validate`, `load` ở local, dán báo cáo độ phủ (AC-T021-6).

**Map TEST_PLAN:** SP-01 (mock không đổi; `real` là lượt chạy riêng).

## 11. Giả định & Câu hỏi mở
- **Dữ liệu 30 địa điểm chưa dùng được để demo**: chưa có thời lượng, giá, nhãn. Nhập tay bổ sung tới mục tiêu 25 · 20 · 9 (ADR-E04 Decision 4 bước 1) rồi chạy lại `load`.
- **Danh sách 30 chưa được duyệt**: chọn theo quy tắc đo của SPIKE-013, có địa điểm chưa rõ loại (KPub, Nhà nghỉ Sao Mai, RedDoorz) và tên tiếng nước ngoài. Người chọn danh sách hạt giống được thay.
- **BRULE-ATP-28 (vế đánh giá), BRULE-ATP-29** chưa đáp ứng khi đánh giá `NULL` (ADR-E04).
- **OQ-BE-12** (mở): theo TASK-020.

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/place/persistence/DbPlaceSource.java` — tạo mới
- `src/main/java/com/aitravelplanner/place/persistence/PlaceStore.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSource.java` — sửa
- `src/main/java/com/aitravelplanner/integrations/places/PlaceSourceConfig.java` — sửa
- `src/main/resources/application.yaml` — sửa
- `src/test/java/com/aitravelplanner/integrations/places/PlaceSourceConfigTest.java` — sửa
- `src/test/java/com/aitravelplanner/place/persistence/DbPlaceSourceIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/place/api/PlaceSearchRealIT.java` — tạo mới
- `src/test/java/com/aitravelplanner/planner/application/PlanPipelineRealPlacesEvalTest.java` — tạo mới
- `src/test/resources/places/ha_noi-sample.json` — sửa
- `scripts/osm-places.py` — tạo mới
- `data/places/ha_noi.json` — tạo mới
- `.claude/rules/02-tech-stack.md` — sửa
- `CLAUDE.md` — sửa
