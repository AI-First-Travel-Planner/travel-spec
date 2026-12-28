# TASK-031: Tuyến xe bằng Vietmap Route v4 — chặng đi bộ ước lượng, tự ngừng trước hạn mức ngày
**Complexity**: M · **Nhóm việc**: Luồng AI · **Estimate**: ~6h · **Session**: 1 Claude Code session
**Chain**: CH-030-routing: TASK-030 (đã merge) · **TASK-031** nguồn tuyến xe Vietmap · sau: tính lại chặng khi sửa tay · bản đồ FR-BE-42 · thứ tự điểm đến FR-BE-43
**Dependencies**: TASK-030 (travel-backend PR #53, đã merge) · ADR-E05 sửa 09/12/2026 (PR spec này)
**Parallel**: yes — không task nào đang mở

> Viết 09/12/2026 theo ADR-E05 "Sửa 09/12/2026" S9–S14. Bình chốt 09/12/2026: dùng Vietmap cho tuyến xe; đi bộ dùng Valhalla khi có, không có thì ước lượng.

## 1. Mục đích & Phạm vi
TASK-030 gọi Valhalla cho mọi chặng nội thành, nhưng staging chưa có Valhalla (cần máy chủ riêng, tốn tiền). Phiếu này thêm chế độ `vietmap`: chặng xe máy, taxi, ô tô gọi Vietmap Route v4 (có profile xe máy riêng, gói Trial miễn phí); chặng đi bộ gọi Valhalla nếu có `VALHALLA_URL`, không có thì ước lượng theo đường chim bay. Backend tự ngừng gọi Vietmap trước hạn mức ngày để không bị chặn giữa buổi demo. Phần xếp giờ, `route_cache`, chọn phương tiện, sửa tay giữ như TASK-030.

**In-scope:**
- `VietmapRouteProvider` (bản thật, `integrations/routes`).
- Ước lượng đi bộ không gọi dịch vụ, không đường vẽ, không lưu cache.
- Bộ chọn nguồn theo profile (xe → Vietmap, đi bộ → Valhalla hoặc ước lượng).
- Ngưỡng tự ngừng theo ngày.
- Nguồn chặng (`source.name`, `updatedAt`) theo nguồn thật của từng chặng.
- Cấu hình `INTEGRATION_ROUTES=vietmap`, `VIETMAP_*`; `.env.example`; rule 02.

**Out-of-scope:**
- Bản đồ hiển thị trên App (ADR-E05 mục 1, 2 chưa đổi).
- So sánh có hệ thống Vietmap với Valhalla — việc riêng (ADR-E05 "Việc phát sinh sau sửa 09/12/2026").
- Tính lại chặng khi sửa tay, FR-BE-42, FR-BE-43 — như TASK-030.
- Đặt biến môi trường trên Railway — Bình làm sau merge.

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature | F-GD1-20 (AC-F20.1 → F20.4) · F-GD1-32 (AC-F32.2) | Không vẽ đường thẳng cho chặng ước lượng |
| PRD hệ | FR-BE-29 (AC-BE-29.1 → 29.6) · INT-03 | INT-03 đổi nhà cung cấp cùng PR spec này |
| ADR | ADR-E05 sửa 09/12/2026 S9–S14 · ADR-E07 (mock) · ADR-E02 Decision 8 (không thêm thư viện) | |
| Contract | `itinerary-api.md` §3.6 `Leg` | Không đổi — `routeStatus = unavailable` kèm `duration` đã biết là tổ hợp hợp lệ |
| Data model | `data-model.md` §4.5 `route_cache` | Không đổi bảng, không migration |
| Rule | `03-structure.md` luật lớp 1 · `04-conventions.md` (không log vị trí, bí mật) | |

## 3. Yêu cầu chức năng
- **FR-T031-1 — `VietmapRouteProvider`.** `GET {VIETMAP_URL}/api/route/v4?apikey=…&point={lat},{lng}&point={lat},{lng}&vehicle={v}&points_encoded=true`; `MOTOR_SCOOTER` → `motorcycle`, `AUTO` → `car`; `PEDESTRIAN` ⇒ `IllegalArgumentException` (không gọi). `code = OK` ⇒ `available`: giây = ⌈`paths[0].time` / 1000⌉, mét = làm tròn `paths[0].distance`, đường vẽ = `paths[0].points` (polyline5, rỗng ⇒ lỗi). `code = ZERO_RESULTS` ⇒ `no_route`. Mã khác, HTTP khác 2xx, quá thời gian, JSON sai ⇒ `RouteUnavailableException`. Thời gian chờ kết nối 2 giây, đọc 5 giây. Thông điệp lỗi không chứa URL, khoá.
- **FR-T031-2 — Ngưỡng ngày.** Trước mỗi lần gọi, đếm số lần đã gọi trong ngày theo `Asia/Ho_Chi_Minh`; đã đủ `app.integration.routes.vietmap.daily-limit` (mặc định 450) ⇒ ném `RouteUnavailableException` không gọi. Sang ngày mới đếm lại. Mọi lần gọi đi ra (kể cả lỗi) đều tính.
- **FR-T031-3 — Ước lượng đi bộ.** `EstimatedWalkingProvider`: chỉ `PEDESTRIAN`; mét = làm tròn(đường chim bay × 1,3), giây = làm tròn(mét / (5 km/h)); kết quả trạng thái mới `estimated` (có giây, mét, **không** đường vẽ). Hai điểm trùng ⇒ 0, 0.
- **FR-T031-4 — Không lưu ước lượng.** `RouteService` không tra, không ghi `route_cache` cho kết quả `estimated`.
- **FR-T031-5 — Bộ chọn nguồn.** `ModalRouteProvider(xe, đi bộ)`: `PEDESTRIAN` → nguồn đi bộ, còn lại → nguồn xe. `dataVersion(profile)`, `sourceName(profile)`, `sourceUpdatedAt(profile)` theo nguồn của profile.
- **FR-T031-6 — Chặng.** `JobRoutes`: kết quả `estimated` ⇒ chặng có `minutes`, `meters`, `available = false` (`routeStatus = unavailable`); quy tắc 1.000 m (OQ-BE-11(b)) so trên mét ước lượng. `PlanPipeline` ghi `source.name`, `updatedAt` theo nguồn của profile chặng: Vietmap ⇒ `"Vietmap"`, `null`; ước lượng ⇒ `"Ước lượng theo đường chim bay"`, `null`; Valhalla, mock ⇒ như TASK-030.
- **FR-T031-7 — Cấu hình.** `INTEGRATION_ROUTES=vietmap` cần `VIETMAP_API_KEY`; `VIETMAP_URL` mặc định `https://maps.vietmap.vn`; `VIETMAP_DATA_VERSION` mặc định `vietmap-route-v4`; `VIETMAP_DAILY_LIMIT` mặc định 450 (> 0). Có `VALHALLA_URL` + `VALHALLA_DATA_VERSION` ⇒ đi bộ gọi Valhalla; không có ⇒ ước lượng. Thiếu khoá ⇒ không khởi động. Chế độ `mock`, `real` giữ như TASK-030.

## 4. Giao diện & Trạng thái
Không có màn hình mới. Chặng xe có nguồn "Vietmap"; chặng đi bộ trên staging có thời gian nhưng không có đường vẽ.

## 5. Giao diện tích hợp & Dữ liệu
Không thêm endpoint, không đổi field. Cấu hình mới: `app.integration.routes.vietmap.{url, api-key, data-version, daily-limit}` (`VIETMAP_URL`, `VIETMAP_API_KEY`, `VIETMAP_DATA_VERSION`, `VIETMAP_DAILY_LIMIT`).

## 5b. Data model & Migration
Không có migration. `route_cache.profile` giữ `motor_scooter`, `auto` cho kết quả Vietmap; `data_version` phân biệt nguồn.

## 6. Quy tắc nghiệp vụ & Biên
- Khoá Vietmap là bí mật: chỉ qua biến môi trường, không log, không trả về.
- Log không ghi toạ độ (như TASK-030).
- Lỗi hỏi lại một lần, ngừng hỏi **nguồn đó** theo FR-T030-9 (sửa 29/12/2026, BUG-014); đếm riêng từng nguồn, nhận diện nguồn theo `dataVersion(profile)`. Vietmap lỗi thì đi bộ ước lượng (không gọi mạng) vẫn tính; Valhalla đi bộ lỗi thì Vietmap vẫn gọi.

## 7. Xử lý lỗi
Không có mã lỗi mới. Vietmap lỗi, hết hạn mức ⇒ chặng `unknown`, phương án vẫn tạo (FR-T030-9).

## 8. NFR liên quan
- NFR-ATP-11: Vietmap là dịch vụ ngoài; ngừng hỏi khi các lần lỗi trong job đã chờ đủ 10 giây (FR-T030-9). Lần hỏi lại cũng tính vào ngưỡng 450 lần mỗi ngày.
- NFR-ATP-05: `source` đúng nguồn từng chặng, `isEstimate = true`.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN chế độ `vietmap` và chặng xe máy THE SYSTEM SHALL gọi Vietmap `vehicle=motorcycle` và ghi nguồn "Vietmap".
- [ ] WHEN chế độ `vietmap` không có Valhalla và chặng đi bộ THE SYSTEM SHALL ước lượng thời gian, khoảng cách, `routeStatus = unavailable`, không gọi mạng, không lưu cache.
- [ ] WHEN đã gọi Vietmap đủ ngưỡng ngày THE SYSTEM SHALL không gọi nữa tới hết ngày, chặng xe `unknown`.
- [ ] WHEN Vietmap trả `ZERO_RESULTS` THE SYSTEM SHALL lưu `no_route`; WHEN trả `OVER_DAILY_LIMIT` hoặc lỗi HTTP THE SYSTEM SHALL không lưu cache.

## 10. Test Cases
| # | Lớp | Tình huống | Kỳ vọng |
|---|---|---|---|
| TC-01 | Unit `VietmapRouteProviderTest` (`HttpServer` cục bộ) | Phản hồi mẫu chụp từ Vietmap (Hồ Gươm → Lăng Bác, `motorcycle`) | giây = ⌈ms/1000⌉, mét làm tròn, polyline nguyên văn; query có `vehicle=motorcycle`, `apikey`, 2 `point` |
| TC-02 | Unit `VietmapRouteProviderTest` | `ZERO_RESULTS` · `OVER_DAILY_LIMIT` · HTTP 401 · HTTP 500 · quá 5 giây · JSON hỏng · `PEDESTRIAN` | `no_route` · ném · ném · ném · ném · ném · `IllegalArgumentException`; thông điệp lỗi không chứa khoá |
| TC-03 | Unit `VietmapRouteProviderTest` | Ngưỡng 2: gọi 3 lần cùng ngày · sang ngày mới | lần 3 ném, máy chủ nhận 2 · gọi được |
| TC-04 | Unit `EstimatedWalkingProviderTest` | Cặp biết khoảng cách · trùng điểm · `AUTO` | mét, giây theo công thức, `estimated`, không đường vẽ · 0, 0 · `IllegalArgumentException` |
| TC-05 | Unit `ModalRouteProviderTest` | Từng profile | gọi đúng nguồn; `dataVersion`, `sourceName` theo profile |
| TC-06 | Unit `RouteServiceTest` | Kết quả `estimated` hai lần | không ghi cache, nguồn được gọi 2 lần |
| TC-07 | Unit `JobRoutesTest` | Không phương tiện hiệu lực; đi bộ ước lượng 800 m · 1.200 m · nguồn xe lỗi ở cặp đầu | `walking`, có phút, `available = false` · gọi `AUTO`, `taxi_ride_hailing` · cặp sau vẫn ước lượng đi bộ; nguồn xe hỏi lại một lần mỗi cặp (BUG-014) |
| TC-08 | Unit `PlanPipelineRoutingTest` | Nguồn xe Vietmap giả + đi bộ ước lượng | chặng xe `source.name = "Vietmap"`; chặng đi bộ `"Ước lượng theo đường chim bay"`, `routeStatus = unavailable` |
| TC-09 | Integration `RouteIntegrationConfigTest` | `vietmap` thiếu khoá · `vietmap` không Valhalla · `vietmap` có Valhalla · `daily-limit` 0 | không khởi động · đi bộ ước lượng · đi bộ Valhalla · không khởi động |
| TC-10 | Integration `RouteServiceIT` | `estimated` | bảng `route_cache` không có dòng |

Eval: không có AI mới — không cần eval case (rule 07). Kiểm tay với khoá thật trên máy dev (không commit khoá).

## 11. Giả định & Câu hỏi mở
1. Ngày của hạn mức Vietmap tính theo giờ Việt Nam — giả định, tài liệu không nói. Lệch thì tối đa bị Vietmap chặn đến lúc họ đặt lại, vẫn không mất phí.
2. Bộ đếm trong bộ nhớ, mỗi tiến trình một bộ; staging một replica nên đủ.
3. Quyền lưu kết quả Vietmap chưa xác nhận — chấp nhận cho đồ án (ADR-E05 S12).

## 12. Files to Create/Modify
- `src/main/java/com/aitravelplanner/integrations/routes/{VietmapRouteProvider, EstimatedWalkingProvider, ModalRouteProvider}.java` — tạo mới
- `src/main/java/com/aitravelplanner/integrations/routes/{RouteProvider, RouteResult, RouteIntegrationConfig, ValhallaRouteProvider, MockRouteProvider}.java` — sửa
- `src/main/java/com/aitravelplanner/routing/application/{RouteService, JobRoutes}.java` — sửa
- `src/main/java/com/aitravelplanner/planner/application/PlanPipeline.java` — sửa
- `src/main/resources/application.yaml` · `.env.example` · `.claude/rules/02-tech-stack.md` — sửa
- Test theo §10 · `src/test/resources/routes/vietmap-route-ho-guom-lang-bac.json` — tạo mới
- `docs/progress/journal/2026-12-09-task-031-vietmap-routes.md` — tạo mới
