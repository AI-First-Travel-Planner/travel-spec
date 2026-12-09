# TASK-032: Bản đồ lịch trình — lưu đường vẽ cùng chặng, endpoint `GET …/itinerary/map`
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~7h · **Session**: 1 Claude Code session
**Chain**: CH-030-routing: TASK-030, TASK-031 (đã merge) · **TASK-032** bản đồ FR-BE-42 · sau: tính lại chặng khi sửa tay · thứ tự điểm đến FR-BE-43
**Dependencies**: TASK-031 (travel-backend PR #54, đã merge)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026. Bình chốt 09/12/2026: làm bản đồ ("làm"); đường vẽ lưu vào chặng đã lưu, không đọc từ `route_cache` (đường (b): "Mình chốt (b) cho TASK-032. Endpoint bản đồ đọc `encoded_polyline` từ chặng đã lưu trong `itinerary_leg`").
> Lý do không đọc `route_cache`: dòng cache cùng khoá bị ghi đè khi toạ độ địa điểm đổi (`RouteService`), bản đồ sẽ vẽ đường mới trong khi chặng giữ phút, mét cũ — trái AC-BE-29.5.

## 1. Mục đích & Phạm vi
Lịch trình đã lưu có chặng nội thành với phút, mét lấy từ Vietmap/Valhalla nhưng bỏ mất đường vẽ. Phiếu này mang đường vẽ từ kết quả tuyến qua bản chụp phương án tới `itinerary_leg`, rồi dựng endpoint bản đồ chỉ đọc dữ liệu đã lưu.

**In-scope:**
- Đường vẽ đi theo chặng: `RouteResult` → `JobRoutes.Leg` → `IntracityLeg` → bản chụp phương án → `SelectedOption.Leg` → `itinerary_leg.encoded_polyline`.
- Migration V14 thêm cột `encoded_polyline`.
- Endpoint `GET /api/app/v1/routing/trips/{tripId}/itinerary/map` (`route-api.md` v0.1 §2.1), mã lỗi `ROUTING_DATE_NOT_IN_ITINERARY`.
- `registry.md`: endpoint `scaffold` → `impl`.

**Out-of-scope:**
- Tính lại chặng khi sửa tay — phiếu sau. Ngày đã sửa tay giữ hành vi hiện tại.
- Điền lại đường vẽ cho lịch trình lưu trước V14 — chặng cũ trả `unavailable` (§6).
- Lựa chọn lưu trú, ăn uống chưa xếp vào lịch trên bản đồ (CQ-RT-01, giữ như contract).
- Hiển thị bản đồ trên App.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-31 (AC-F31.1, F31.2) · F-GD1-32 (AC-F32.1 → F32.4) | |
| PRD hệ | FR-BE-42 (AC-BE-42.1 → 42.6) · FR-BE-29 (AC-BE-29.5) | |
| ADR | ADR-E05 (S4: Valhalla, Vietmap đều trả `polyline5`) | |
| Contract | `route-api.md` v0.1 §2.1, §3.1, §4 · `itinerary-api.md` §3.6 `Leg` | Không đổi contract. `Leg` của phương án, lịch trình **không** thêm field (§5) |
| Data model | `data-model.md` §4 `itinerary_leg` | Thêm `encoded_polyline text NULL` (cùng PR spec này) |
| Rule | `03-structure.md` luật lớp 4, 5, 6 · `04-conventions.md` (không log vị trí) | |

## 3. Yêu cầu chức năng
- **FR-T032-1 — Đường vẽ đi theo chặng.** `JobRoutes.Leg` thêm `polyline5`: kết quả `available` ⇒ đường vẽ của chính kết quả đó; `estimated`, `no_route`, lỗi ⇒ `null`. `PlanPipeline` chuyển sang `IntracityLeg`.
- **FR-T032-2 — Bản chụp phương án.** `PlanOptionSnapshotFactory` ghi `encodedPolyline` vào từng chặng nội thành của bản chụp (`null` khi `routeStatus = unavailable`). `GET …/plan-jobs/{jobId}/options` **bỏ** `encodedPolyline` khỏi chặng trước khi trả (contract `Leg` không có field này).
- **FR-T032-3 — Lưu khi chọn phương án.** `SelectedOption.Leg` đọc `encodedPolyline`; `ItineraryService.saveDays` lưu vào `itinerary_leg.encoded_polyline` cùng dòng với phút, mét. `GET …/itinerary` không trả đường vẽ.
- **FR-T032-4 — Endpoint bản đồ.** `GET /routing/trips/{tripId}/itinerary/map?date=` — controller ở `routing`, đọc lịch trình qua `ItineraryService` (không đọc bảng `itinerary_*` trực tiếp, không gọi `RouteService`/`RouteProvider`). Mỗi ngày (hoặc ngày `date`):
  - Hoạt động theo `startTime`; `order` đánh từ 1, chung cho `points` và `unlocatable`.
  - Địa điểm có toạ độ ⇒ `points { order, activityId, placeId, name, type, coordinates{lat,lng} }`; không có ⇒ `unlocatable` (không `coordinates`).
  - `segments`: mỗi chặng `intracity` của ngày ⇒ `{ legId, fromActivityId, toActivityId, status, encodedPolyline }`; `status = available` chỉ khi `routeStatus = available` **và** có `encoded_polyline`, còn lại `unavailable` + `null`. Chặng `intercity` không vào `segments`.
  - `tripId`, `itineraryVersion` = `Itinerary.version`, `polylineEncoding = "polyline5"`.
- **FR-T032-5 — Lỗi.** Chuyến đi không có / của người khác ⇒ `404 TRIP_NOT_FOUND`; chưa chọn phương án ⇒ `404 ITINERARY_NOT_FOUND`; `date` sai định dạng hoặc không là ngày của lịch trình ⇒ `422 ROUTING_DATE_NOT_IN_ITINERARY`, `fieldErrors[0].field = "date"`.

## 4. Giao diện & Trạng thái
Không có màn hình mới.

## 5. Giao diện tích hợp & Dữ liệu
- Endpoint mới đúng `route-api.md` v0.1 §2.1; mã lỗi mới `ROUTING_DATE_NOT_IN_ITINERARY` (đã có trong contract §4).
- Bản chụp phương án (cột JSON `plan_option.snapshot`) thêm khoá nội bộ `encodedPolyline` ở chặng nội thành; không lộ ra API nào ngoài endpoint bản đồ.
- `ApiPaths`: thêm `ROUTING` và đường dẫn bản đồ.

## 5b. Data model & Migration
`V14__itinerary_leg_polyline.sql`: `ALTER TABLE itinerary_leg ADD COLUMN encoded_polyline text;` — NULL được, không điền lại dữ liệu cũ. Forward-only.

## 6. Quy tắc nghiệp vụ & Biên
- Đường vẽ, phút, mét của một chặng luôn từ cùng một `RouteResult` (AC-BE-29.5); endpoint bản đồ không đọc `route_cache`.
- Không vẽ tuyến giả: chặng ước lượng (đi bộ không Valhalla), lỗi, `no_route`, chặng lưu trước V14 ⇒ `unavailable`, `null` (AC-F32.2).
- Chặng bị bỏ khi sửa tay (hiện hành) ⇒ không có trong `segments`.
- Log không ghi toạ độ, không ghi đường vẽ.

## 7. Xử lý lỗi
Theo FR-T032-5. Không có lỗi dịch vụ ngoài (endpoint không gọi ra ngoài).

## 8. NFR liên quan
- NFR-ATP-11: endpoint chỉ đọc CSDL.
- Kích thước bản chụp tăng khoảng vài KB mỗi chặng — chấp nhận.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN người dùng chọn phương án có chặng Vietmap `available` THE SYSTEM SHALL lưu đường vẽ cùng dòng `itinerary_leg` với phút, mét của cùng kết quả.
- [ ] WHEN `route_cache` của cặp điểm bị ghi đè sau khi lưu lịch THE SYSTEM SHALL vẫn trả đường vẽ đã lưu trong `GET …/map`.
- [ ] WHEN ngày có hoạt động thiếu toạ độ THE SYSTEM SHALL đưa nó vào `unlocatable` và giữ `order` chung.
- [ ] WHEN chặng `unavailable` hoặc thiếu đường vẽ THE SYSTEM SHALL trả `status = unavailable`, `encodedPolyline = null`, các đoạn khác vẫn trả.
- [ ] WHEN gọi `GET …/map` THE SYSTEM SHALL không gọi `RouteProvider`.
- [ ] WHEN `date` không thuộc lịch trình THE SYSTEM SHALL trả `422 ROUTING_DATE_NOT_IN_ITINERARY`.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `JobRoutesTest` | Kết quả `available` · `estimated` · nguồn lỗi | `polyline5` = đường vẽ của kết quả · `null` · `null` |
| TC-02 | Unit `PlanOptionSnapshotFactoryTest` | Chặng `available` có đường vẽ · chặng `unavailable` | `encodedPolyline` có · `null` |
| TC-03 | Integration `PlanOptionsIT` (hoặc test options hiện có) | `GET options` sau job có chặng | chặng không có khoá `encodedPolyline` |
| TC-04 | Integration `ItineraryMapIT` | Chọn phương án (mock tuyến) rồi `GET map` | `points` theo giờ, `segments` `available` + đường vẽ đúng bản chụp, `itineraryVersion` = version, `polylineEncoding = polyline5` |
| TC-05 | Integration `ItineraryMapIT` | Sau khi lưu, ghi đè dòng `route_cache` cùng khoá bằng đường vẽ khác | `GET map` trả đường vẽ cũ |
| TC-06 | Integration `ItineraryMapIT` | Ngày có 1 địa điểm thiếu toạ độ giữa ngày | `unlocatable` 1 phần tử, `order` liên tục qua hai danh sách; chặng kề `unavailable` |
| TC-07 | Integration `ItineraryMapIT` | Chặng lưu với `encoded_polyline = NULL`, `route_status = available` (dữ liệu trước V14) | `unavailable`, `null` |
| TC-08 | Integration `ItineraryMapIT` | `?date=` đúng ngày 2 · ngày ngoài lịch · `date=abc` | chỉ ngày 2 · `422` · `422`, `field = date` |
| TC-09 | Integration `ItineraryMapIT` | Chưa chọn phương án · chuyến của người khác · không token | `404 ITINERARY_NOT_FOUND` · `404 TRIP_NOT_FOUND` · `401` |
| TC-10 | Integration `ItineraryMapIT` | `GET map` với `RouteProvider` đếm lời gọi | 0 lời gọi |
| TC-11 | Integration `FlywayMigrationVersionsTest` / migration | Chạy sạch từ đầu tới V14 | cột `encoded_polyline` có, NULL được |

Eval: không có AI mới — không cần eval case (rule 07).

## 11. Giả định & Câu hỏi mở
1. `polylineEncoding = polyline5` — cả Valhalla và Vietmap (`points_encoded=true`) trả polyline5 (ADR-E05); CQ-RT-02 coi như đóng theo nguồn hiện có.
2. Thứ tự hoạt động trong ngày = theo `startTime` (lịch trình không chồng giờ).
3. Lịch trình lưu trước V14 không có đường vẽ — tạo lại hoặc chọn lại phương án để có; chấp nhận cho đồ án.

## 12. Files to Create/Modify
- `src/main/resources/db/migration/V14__itinerary_leg_polyline.sql` — tạo mới
- `src/main/java/com/aitravelplanner/routing/api/ItineraryMapController.java` · `routing/api/dto/ItineraryMapResponse.java` · `routing/application/ItineraryMapService.java` — tạo mới
- `src/main/java/com/aitravelplanner/routing/application/JobRoutes.java` · `planner/domain/IntracityLeg.java` · `planner/application/{PlanPipeline, PlanOptionSnapshotFactory, PlanOptionService}.java` — sửa
- `src/main/java/com/aitravelplanner/itinerary/application/{SelectedOption, ItineraryService, ItineraryView}.java` · `itinerary/persistence/ItineraryLegEntity.java` — sửa
- `src/main/java/com/aitravelplanner/common/api/{ApiPaths, ErrorCode}.java` — sửa
- Test theo §10
- `docs/progress/journal/2026-12-09-task-032-itinerary-map.md` — tạo mới
