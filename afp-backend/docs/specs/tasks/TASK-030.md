# TASK-030: Chặng nội thành bằng Valhalla — `RouteProvider`, `route_cache`, thời gian chặng khi xếp giờ
**Complexity**: L · **Nhóm việc**: Luồng AI · **Estimate**: ~8h · **Session**: 1 Claude Code session
**Chain**: CH-030-routing: **TASK-030 (1/n)** adapter + chặng khi tạo phương án · sau: tính lại chặng khi sửa tay · bản đồ FR-BE-42 · thứ tự điểm đến FR-BE-43 · dựng Valhalla trên staging (hạ tầng)
**Dependencies**: none — ADR-E05 sửa 08/12/2026 (travel-spec PR #48), SPIKE-014 (PR #47), bộ xếp giờ (TASK-011), lịch trình đã lưu (TASK-016), lựa chọn lưu trú/ăn uống (TASK-028) đã merge
**Parallel**: yes — không task nào đang mở

> Viết 08/12/2026 theo ADR-E05 "Sửa 08/12/2026" S1–S5, S7. Phạm vi (đường a) và quy tắc chọn phương tiện (OQ-BE-11(b)): Bình chốt 08/12/2026 cả hai đề xuất.

## 1. Mục đích & Phạm vi
Hiện phương án chỉ có chặng liên tỉnh (mọi trường "chưa xác định"), không có chặng nội thành; bộ xếp giờ chèn cố định 15 phút giữa hai hoạt động. Phiếu này gọi Valhalla tự dựng cho từng cặp hoạt động liền nhau trong ngày: thời gian thật đi vào bộ xếp giờ, phương án và lịch trình có chặng nội thành đủ phương tiện, thời gian, khoảng cách, trạng thái tuyến. Kết quả lưu ở `route_cache` để lần sau không gọi lại.

**In-scope:**
- Interface `RouteProvider` + bản thật Valhalla + bản mock (ADR-E07), chọn theo `INTEGRATION_ROUTES`.
- Bảng `route_cache` (migration V13) và `RouteService` (cache → provider → hệ số hiệu chỉnh).
- Bộ xếp giờ dùng thời gian chặng đã biết thay khoảng đệm cố định.
- Chặng `intracity` trong bản chụp phương án → chép sang `itinerary_leg` khi chọn phương án (đường chép đã có, TASK-016).
- Sửa tay (`PUT …/activities`): bỏ chặng nội thành của ngày bị sửa (tránh chặng sai); tính lại ở phiếu sau. `PATCH` ghim/bỏ ghim không đổi giờ ⇒ giữ chặng.

**Out-of-scope:**
- Tính lại chặng khi sửa tay — phiếu sau trong chain.
- Endpoint bản đồ (FR-BE-42) và cách lưu đường vẽ cho bản đồ — phiếu sau; phiếu này chỉ giữ đường vẽ trong `route_cache`.
- Thứ tự điểm đến (FR-BE-43, `sources_to_targets`), chặng liên tỉnh (FR-BE-44, giữ như TASK-012).
- Chi phí chặng: giữ "chưa xác định" như hiện tại, kể cả đi bộ (CQ-IT-04; đổi công thức chi phí là phiếu riêng).
- Dựng Valhalla trên staging. Tới khi có, staging chạy `INTEGRATION_ROUTES=mock`.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-20 (AC-F20.1 → F20.4) · F-GD1-13 (AC-F13.3, F13.4) · F-GD1-32 (AC-F32.4) | |
| PRD hệ | FR-BE-29 (AC-BE-29.1 → 29.6) · FR-BE-21 (xếp giờ) · OQ-BE-04 · OQ-BE-11(b) · OQ-BE-03 | OQ-BE-04 đóng theo ADR-E05 S2; AC-BE-29.6 bỏ `[chờ xác nhận]` cùng PR spec này |
| ADR | ADR-E05 sửa 08/12/2026 S1–S5, S7 · ADR-E07 · ADR-E02 Decision 8 (không thêm thư viện) | |
| Contract | `itinerary-api.md` v0.5 §3.6 `Leg` | Không đổi contract — `intracity` và mọi field đã có |
| Data model | `data-model.md` §4.5 `route_cache` | Chốt cột (§5b) |
| Rule | `03-structure.md` luật lớp 1 (chỉ `integrations/` gọi ngoài), 2 (bộ xếp giờ thuần) · `04-conventions.md` "Thiếu ≠ 0" | |

## 3. Yêu cầu chức năng
- **FR-T030-1 — `RouteProvider`.** `integrations/routes`: `RouteResult route(Coordinates from, Coordinates to, RouteProfile profile)`; `RouteProfile` ∈ `MOTOR_SCOOTER`, `PEDESTRIAN`, `AUTO`. Kết quả: `available` kèm giây, mét, đường vẽ `polyline5`; hoặc `no_route` (Valhalla trả không có tuyến); hoặc ném `RouteUnavailableException` (mạng, quá thời gian, 5xx, phản hồi sai).
- **FR-T030-2 — Bản thật Valhalla.** `POST {VALHALLA_URL}/route` với `costing` theo profile, `units=kilometers`, không giao thông; đọc `trip.summary.time`, `trip.summary.length`, `trip.legs[0].shape` (polyline6) ⇒ đổi sang `polyline5` (giải mã 1e-6, làm tròn 1e-5, mã hoá lại). Lỗi 400 với `error_code` 442 (không tìm được đường), 171 (không có đường gần điểm), 154 (quá giới hạn khoảng cách) ⇒ `no_route`; 400 khác ⇒ lỗi. Thời gian chờ: kết nối 2 giây, đọc 5 giây. Gọi bằng `RestClient` của Spring, không thêm thư viện.
- **FR-T030-3 — Bản mock.** Tất định, không mạng: khoảng cách = đường chim bay × 1,3; tốc độ đi bộ 5 km/h, xe máy và ô tô 24 km/h; đường vẽ 2 điểm. Hai điểm cùng toạ độ ⇒ 0 mét, 0 giây.
- **FR-T030-4 — `route_cache`.** `RouteService` (module `routing`) tra cache theo (`from_place_id`, `to_place_id`, `profile`, `data_version`); dòng có toạ độ khác toạ độ hiện tại ⇒ coi như không có. Không có ⇒ gọi provider, ghi cả `available` và `no_route`; lỗi provider ⇒ không ghi. `data_version` lấy từ cấu hình (phiên bản Valhalla + mốc bản trích OSM); đổi giá trị ⇒ dòng cũ không còn được đọc. Bản mock dùng `data_version = mock`.
- **FR-T030-5 — Hệ số hiệu chỉnh.** Cache giữ giây thô. Khi đọc: `AUTO`, `MOTOR_SCOOTER` ⇒ phút = ⌈giây × `app.routing.urban-time-factor` / 60⌉ (mặc định 1,5); `PEDESTRIAN` ⇒ ⌈giây / 60⌉. Khoảng cách không nhân.
- **FR-T030-6 — Phương tiện chặng.** Phương tiện hiệu lực (chuyến đi, rồi hồ sơ — AC-BE-20.5) thuộc danh sách nội thành ⇒ mọi chặng nội thành dùng nó: `walking` → `PEDESTRIAN`, `motorbike` → `MOTOR_SCOOTER`, `taxi_ride_hailing` và `private_car` → `AUTO` (AC-BE-29.3). Không có, hoặc chỉ có phương tiện liên tỉnh ⇒ quy tắc OQ-BE-11(b): tuyến đi bộ < 1.000 m ⇒ `walking`, còn lại ⇒ `taxi_ride_hailing` (gọi `PEDESTRIAN` trước, cần thì gọi `AUTO`).
- **FR-T030-7 — Xếp giờ dùng thời gian chặng.** `PlanScheduler` nhận thêm hàm thời gian chặng `LegTimes` `(địa điểm trước, địa điểm sau) → phút | chưa biết`; hàm không biết thì dùng `DaySelection.legMinutesBefore` như TASK-009 (giữ cho test cũ). Khoảng cách giữa hai hoạt động liền nhau (kể cả hoạt động giữ lại khi tạo lại) ≥ thời gian chặng nếu biết, ≥ khoảng đệm `unknown-leg-buffer-minutes` nếu chưa biết. Bộ xếp giờ vẫn là hàm thuần: pipeline truyền hàm đọc từ kết quả đã lấy trong job.
- **FR-T030-8 — Chặng trong phương án.** Sau xếp giờ, mỗi cặp hoạt động liền nhau trong ngày (theo `startTime`) có đúng một chặng `intracity`: `fromActivityId`, `toActivityId`, `fromDestinationId = toDestinationId` = điểm đến của ngày, `transportMode` theo FR-T030-6, `duration`, `distance` từ cùng một kết quả tuyến (AC-BE-29.5), `cost` `unknown`, `source = { name: "OpenStreetMap (Valhalla)", isEstimate: true, updatedAt: mốc bản trích }`, `routeStatus = available`. Ngày liên tỉnh: chặng `intercity` đứng đầu như TASK-012, rồi chặng nội thành.
- **FR-T030-9 — Thiếu dữ liệu.** Một trong hai địa điểm không có toạ độ, `no_route`, hoặc lỗi provider ⇒ chặng vẫn có, `transportMode` như FR-T030-6 (không chọn được theo quy tắc ⇒ `taxi_ride_hailing`), `duration`, `distance` `null` + `unknown`, `routeStatus = unavailable`; phương án vẫn hợp lệ (AC-BE-29.2). Lỗi provider ⇒ chờ 300 ms rồi hỏi lại cặp đó một lần; vẫn lỗi ⇒ chỉ cặp đó coi như lỗi, cặp khác vẫn hỏi. Ngừng hỏi nguồn đó trong phần còn lại của job khi: 3 cặp liên tiếp lỗi, hoặc hết hạn mức trong ngày (không hỏi lại), hoặc thời gian chờ các lần lỗi trong job đã đủ 10 giây (giữ job < 60 giây khi nguồn chết). Đã ngừng hỏi thì cặp có trong `route_cache` vẫn dùng (BUG-014, Bình chốt 29/12/2026, thay luật "lỗi lần đầu là ngừng").
- **FR-T030-10 — Sửa tay.** `PUT …/activities` xoá chặng `intracity` của mọi ngày có hoạt động bị thêm, xoá, đổi giờ hoặc đổi địa điểm; chặng `intercity` giữ nguyên. Không gọi `RouteProvider`.

## 4. Giao diện & Trạng thái
Không có màn hình mới. App thấy `Day.legs` có thêm chặng `intracity` trong phương án và lịch trình; giờ bắt đầu hoạt động cách nhau theo thời gian chặng thay vì 15 phút cố định.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, không đổi field. Ảnh hưởng hành vi:
- `GET …/plan-jobs/{jobId}/options`, `POST …/selection`, `GET …/itinerary` — `days[].legs` có chặng `intracity` theo FR-T030-8, FR-T030-9.
- `PUT …/activities` — response không còn chặng `intracity` ở ngày bị sửa. `PATCH …/activities/{activityId}` (ghim) không đổi chặng.
- Cấu hình mới: `app.integration.routes.mode` (`INTEGRATION_ROUTES`, `mock` | `real`; prod không chạy mock như AI) · `app.integration.routes.valhalla.url` (`VALHALLA_URL`) · `…valhalla.data-version` (`VALHALLA_DATA_VERSION`, ví dụ `3.9.3+osm-2026-12-01`) · `…valhalla.source-updated-at` (mốc bản trích, ISO-8601) · `app.routing.urban-time-factor` (1.5). `real` thiếu URL hoặc `data-version` ⇒ không khởi động.

## 5b. Data model & Migration
`V13__route_cache.sql`:
```sql
CREATE TABLE route_cache (
    from_place_id   uuid         NOT NULL,
    to_place_id     uuid         NOT NULL,
    profile         varchar(16)  NOT NULL,
    data_version    varchar(64)  NOT NULL,
    from_lat        double precision NOT NULL,
    from_lng        double precision NOT NULL,
    to_lat          double precision NOT NULL,
    to_lng          double precision NOT NULL,
    status          varchar(16)  NOT NULL,
    duration_seconds integer,
    distance_meters  integer,
    encoded_polyline text,
    created_at      timestamptz  NOT NULL,
    PRIMARY KEY (from_place_id, to_place_id, profile, data_version),
    CONSTRAINT ck_route_cache_profile CHECK (profile IN ('motor_scooter', 'pedestrian', 'auto')),
    CONSTRAINT ck_route_cache_status CHECK (status IN ('available', 'no_route')),
    CONSTRAINT ck_route_cache_values CHECK (status = 'no_route' OR (duration_seconds IS NOT NULL AND distance_meters IS NOT NULL AND encoded_polyline IS NOT NULL))
);
```
Không FK tới `place` (lệnh `load` xoá địa điểm không bị chặn; dòng mồ côi vô hại). Không hạn lưu (ADR-E05 S4). Ghi bằng `INSERT … ON CONFLICT DO UPDATE` (hai job cùng cặp không lỗi; toạ độ đổi thì ghi đè). Forward-only. `data-model.md` §4.5 ghi cột.

## 6. Quy tắc nghiệp vụ & Biên
- Chặng có hướng: A→B và B→A là hai dòng cache.
- Hai hoạt động liền nhau cùng địa điểm ⇒ vẫn có chặng, 0 phút, 0 mét (`available`), không gọi provider.
- Hệ số chỉ áp chặng nội thành (mọi chặng của phiếu này); chặng liên tỉnh không qua `RouteService`.
- Một kết quả tuyến dùng cho cả xếp giờ và chặng trong cùng job ⇒ thời gian xếp giờ = thời gian chặng hiển thị.
- Hoạt động giữ lại khi tạo lại (TASK-023): chặng tới/từ nó tính như hoạt động khác.
- Log: không ghi toạ độ (rule 04 "vị trí"); ghi mã cặp địa điểm, profile, trạng thái, độ trễ.

## 7. Xử lý lỗi
Không có mã lỗi mới. Valhalla lỗi không làm job lỗi (FR-T030-9). `INTEGRATION_ROUTES=real` thiếu cấu hình ⇒ không khởi động; profile `prod` với `mock` ⇒ không khởi động.

## 8. NFR liên quan
- NFR-ATP-11 (job < 60 giây): mỗi ngày ~5–8 cặp × p95 ≤ 127 ms (SPIKE-014) ⇒ < 1 giây/ngày khi cache trống; nguồn chết ⇒ ngừng hỏi khi các lần lỗi đã chờ đủ 10 giây, tệ nhất khoảng 17 giây mỗi nguồn mỗi job (FR-T030-9, BUG-014).
- NFR-BE-07 / NFR-ATP-05: chặng có `source`, `isEstimate = true`, `updatedAt`.
- ODbL §4.3: tên nguồn ghi OpenStreetMap (ADR-E05 S8; hiển thị ở App).

## 9. Acceptance Criteria (EARS)
- [ ] WHEN tạo phương án với phương tiện hiệu lực `motorbike` THE SYSTEM SHALL tạo một chặng `intracity` cho mỗi cặp hoạt động liền nhau, `transportMode = motorbike`, thời gian = ⌈giây Valhalla `motor_scooter` × 1,5 / 60⌉ (AC-BE-29.1, 29.3).
- [ ] WHEN xếp giờ có thời gian chặng đã biết THE SYSTEM SHALL đặt hoạt động sau bắt đầu không sớm hơn giờ kết thúc hoạt động trước cộng thời gian chặng.
- [ ] WHEN địa điểm thiếu toạ độ, không có tuyến, hoặc Valhalla lỗi THE SYSTEM SHALL trả chặng `duration`, `distance` `unknown`, `routeStatus = unavailable`, phương án vẫn hợp lệ (AC-BE-29.2, 29.5).
- [ ] WHEN cặp địa điểm và profile đã có trong `route_cache` cùng `data_version` và toạ độ THE SYSTEM SHALL không gọi Valhalla.
- [ ] WHEN không có phương tiện hiệu lực nội thành THE SYSTEM SHALL chọn `walking` khi tuyến đi bộ < 1.000 m, còn lại `taxi_ride_hailing` (AC-BE-29.6).
- [ ] WHEN sửa tay một ngày THE SYSTEM SHALL bỏ chặng `intracity` của ngày đó, giữ chặng `intercity`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `ValhallaRouteProviderTest` (`HttpServer` cục bộ) | Phản hồi `/route` mẫu từ SPIKE-014 (cặp 1 `motor_scooter`) | giây, mét đúng phản hồi; `polyline5` giải mã trùng `shape` làm tròn 1e-5; body gửi có `costing = motor_scooter` |
| TC-02 | Unit `ValhallaRouteProviderTest` | 400 `error_code` 442 · 500 · quá 5 giây · JSON hỏng | `no_route` (cả 171, 154) · ném · ném · ném |
| TC-03 | Unit `PolylineTest` | Chuỗi polyline6 biết trước | `polyline5` mong đợi; rỗng ⇒ ném |
| TC-04 | Unit `MockRouteProviderTest` | Hai lần cùng cặp; cùng toạ độ | cùng kết quả; 0 mét, 0 giây |
| TC-05 | Integration `RouteServiceIT` + unit `RouteServiceTest` (provider giả đếm số lần gọi) | Gọi cùng cặp hai lần · đổi `data_version` · đổi toạ độ địa điểm · `no_route` · provider ném | 1 lần gọi · gọi lại · gọi lại, ghi đè · lần sau không gọi · không ghi cache |
| TC-06 | Unit `RouteServiceTest` | 600 giây `motor_scooter` hệ số 1,5 · 601 giây `pedestrian` | 15 phút · 11 phút; mét không đổi |
| TC-07 | Unit `JobRoutesTest` | Phương tiện hiệu lực `walking`, `motorbike`, `taxi_ride_hailing`, `private_car`, `train`, `null`; tuyến đi bộ 999 m / 1.000 m | profile và `transportMode` theo FR-T030-6 |
| TC-08 | Unit `PlanSchedulerTest` | A 08:00–09:00, B; chặng A→B 40 phút · chưa biết | B bắt đầu 09:40 · 09:15 (đệm 15) |
| TC-09 | Unit `PlanSchedulerTest` | Hoạt động giữ lại K 10:00–11:00 sau A; chặng A→K 30 phút, A kết thúc 09:45 | địa điểm AI chọn không chen giữa A và K nếu không đủ chặng |
| TC-10 | Unit `PlanPipelineRoutingTest` (mock route, mock AI, lưu đệm trong bộ nhớ) | Chuyến Hà Nội 2 ngày, phương tiện `motorbike` | mỗi ngày n hoạt động ⇒ n−1 chặng `intracity`, đủ trường, `source.name = "OpenStreetMap (Valhalla)"` |
| TC-11 | Unit `PlanPipelineRoutingTest` | Provider ném ở cặp đầu | mọi chặng `unavailable`; provider được gọi đúng 1 lần; phương án vẫn tạo |
| TC-12 | Integration `ItineraryEditLegsIT` | Chọn phương án có chặng nội thành, `PUT` đổi giờ một hoạt động ngày 1 · `PATCH` ghim một hoạt động ngày 2 | ngày 1 không còn chặng `intracity`; ngày 2 giữ; chặng `intercity` giữ |
| TC-13 | Integration `RouteIntegrationConfigTest` | `real` thiếu URL · `prod` + `mock` | không khởi động |

Map TEST_PLAN: SP-01 (tạo phương án → chọn → mở lại) kiểm thêm `legs`. Eval: không có AI mới — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. **Phạm vi** — Bình chốt 08/12/2026 đường (a) như §1; tính lại chặng khi sửa tay là phiếu sau.
2. **OQ-BE-11(b)** — Bình chốt 08/12/2026: quy tắc tất định, đi bộ < 1.000 m ⇒ `walking`, còn lại ⇒ `taxi_ride_hailing` (không giả định khách tự lái xe máy; không qua AI).
3. Hệ số 1,5 tạm (ADR-E05 S3); đổi bằng cấu hình, không phải xoá cache.
4. Đường vẽ: phiếu bản đồ quyết lưu ở chặng hay đọc từ `route_cache`.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V13__route_cache.sql` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/routes/{RouteProvider, RouteProfile, RouteResult, RouteUnavailableException, ValhallaRouteProvider, MockRouteProvider, Polyline, RouteIntegrationConfig}.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/application/{RouteService, JobRoutes}.java` · `routing/persistence/RouteCacheStore.java` — tạo mới
- `src/main/java/com/aitravelplanner/planner/domain/{LegTimes, IntracityLeg}.java` — tạo mới · `{PlanScheduler, GeneratedOption}.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/{PlanPipeline, PlanOptionSnapshotFactory}.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/ItineraryEditService.java` · `itinerary/persistence/ItineraryLegRepository.java` — sửa
- `src/main/resources/application.yaml` · `.env.example` · `.claude/rules/02-tech-stack.md` (dòng "Bản đồ / tuyến") — sửa
- Test theo §10 — tạo mới hoặc sửa
- `docs/progress/journal/2026-12-08-task-030-route-provider.md` — tạo mới
