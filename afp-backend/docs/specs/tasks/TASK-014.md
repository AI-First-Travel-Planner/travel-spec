# TASK-014: Spike định tuyến xe máy — Valhalla tự dựng, so sánh với Mapbox
**Complexity**: S · **Nhóm việc**: Nền · **Estimate**: ~5h (Spike D Valhalla ~4h · SP-F + đề xuất ADR-E05 ~1h) · **Session**: 1 Claude Code session (spike — dựng thử Valhalla bằng Docker, gọi thử API, không viết code chính)
**Chain**: CH-013-place-route-spike (2/2)
**Dependencies**: TASK-013 (data) — dùng lại `pairs-ha-noi.csv` (SP-B0) và số đo Mapbox + điều khoản lưu đệm (SP-B1, SP-B3) cho bảng SP-F
**Parallel**: no — chờ dữ liệu của TASK-013 (dep `data`); §12 không đụng file của task nào trong nhóm Nền (đã kiểm bằng task-collision.sh). SP-D1 (dựng Valhalla) không cần dữ liệu đó, làm trước được

> Nhãn `spike` (WORKFLOW §4 "ngoại lệ có tên"): không mang FR nghiệp vụ, không merge code thử vào mã chính.
> Ghi nhận 17/11/2026: chốt hướng **tổ hợp tự chủ** — **Mapbox** hiển thị bản đồ (ADR-E05 giữ) + **OSM** dữ liệu địa điểm (ADR-E04) + **Valhalla tự dựng** trên OSM Việt Nam cho định tuyến (có xe máy, lưu kết quả được, không phụ thuộc hạn mức). **Không dùng Vietmap.** Lý do: tự chủ hạ tầng, repo dùng làm hồ sơ git (ai clone cũng dựng lại được, không cần key thương mại). Đổi nhà cung cấp tuyến vẫn qua sửa ADR-E05, Sang quyết. Bối cảnh: CR-001 bỏ phát hành Google Play (đã merge, PR travel-spec#22).
> Tách từ TASK-013 ngày 17/11/2026 theo `/task-review` (mục L).

## 1. Mục đích & Phạm vi
Mapbox không có profile xe máy, trong khi xe máy là phương tiện nội thành chính của người dùng (BRULE-ATP-32). Spike này dựng Valhalla trên dữ liệu OSM Việt Nam, đo trên cùng bộ cặp địa điểm với Mapbox (TASK-013), rồi đề xuất dùng Valhalla làm `RouteProvider` trong ADR-E05.

**In-scope:**
- Spike D (Valhalla, ~4h): dựng Valhalla bằng Docker trên máy dev với bản trích OSM Việt Nam; gọi 10 cặp × `motor_scooter`, `pedestrian`, `auto`; Matrix 5 thành phố; đo tài nguyên dựng và chạy; đọc giấy phép ODbL.
- SP-F: bảng so sánh Mapbox · Valhalla. SP-C: đề xuất sửa ADR-E05.
- Báo cáo `afp-backend/spikes/SPIKE-014-routing-motorbike.md` + hướng dẫn dựng lại `SPIKE-014/valhalla/README.md`.

**Out-of-scope:**
- Đo Mapbox, soạn bộ cặp địa điểm — TASK-013.
- Đưa Valhalla lên VPS staging/prod, `docker-compose` chính thức, lịch cập nhật dữ liệu OSM (task hạ tầng sau khi ADR-E05 sửa).
- Adapter `RouteProvider` thật, bảng `route_cache` (task sau khi ADR-E05 sửa).
- Thay Mapbox bằng MapLibre + tile OSM tự host cho phần hiển thị — quyết định riêng, sau spike.
- Nhà cung cấp tuyến thương mại trong nước (Vietmap, Goong): **không dùng** (quyết định 17/11/2026). Chỉ cân nhắc lại nếu SP-F cho thấy Valhalla không dùng được (§11).

## 2. Truy vết
| Loại | ID | Ghi chú |
|---|---|---|
| Feature (PRD-GD1) | F-GD1-20, 31, 32, 33 · AC-F32.4 | Chặng, bản đồ, tuyến, thứ tự điểm đến; đường vẽ + thời gian + khoảng cách cùng một lần gọi |
| BRD | BRULE-ATP-32, 33 · NFR-ATP-05, 11 | Mỗi chặng một phương tiện (xe máy, đi bộ…); thiếu ⇒ "chưa xác định"; có nguồn; job < 60 giây |
| ADR | ADR-E05 (Accepted) Decision §3 (ánh xạ phương tiện, xe máy "chưa xác định"), §4 (`route_cache`), §5 (adapter `RouteProvider`, dự phòng máy chủ OSM ở GĐ2), mục Revisit | |
| Contract | `route-api.md` v0.1 §3.1 (`polylineEncoding: polyline5`) · `itinerary-api.md` §3.6 `Leg` | Định dạng đường vẽ, trường chặng |
| Data model | `data-model.md` §4.5 `route_cache` | Thời hạn lưu theo giấy phép |
| Quyết định | CR-001 · DECISIONS 17/11/2026 | Bỏ phát hành cửa hàng |
| Chain | CH-013-place-route-spike: **TASK-013 (1/2)** dữ liệu địa điểm + Mapbox + bộ cặp địa điểm · **TASK-014 (2/2)** Valhalla, so sánh, đề xuất ADR-E05 | |

## 3. Yêu cầu (câu hỏi phải trả lời)
- **SP-D1 — Dựng Valhalla.** Ảnh Docker Valhalla (ghi tên ảnh + tag ghim), bản trích OSM Việt Nam từ Geofabrik (ghi ngày bản trích). Ghi: thời gian build tile, dung lượng tile, RAM khi chạy, lệnh dựng lại được từ đầu.
- **SP-D2 — Valhalla `route`.** 10 cặp của `pairs-ha-noi.csv` × `motor_scooter`, `pedestrian`, `auto`: tỷ lệ có kết quả, độ trễ p50/p95, thời gian và khoảng cách, đường vẽ (polyline6 của Valhalla — ghi cách đổi sang `polyline5` của contract `route-api.md` §3.1).
- **SP-D3 — Valhalla `sources_to_targets`.** 5 thành phố × `auto`: có kết quả không, độ trễ.
- **SP-D4 — Giấy phép.** ODbL: yêu cầu ghi công "© OpenStreetMap contributors"; kết quả tuyến lưu được vào `route_cache` không giới hạn thời gian (dữ liệu dẫn xuất từ OSM). Trích điều khoản ODbL + URL + ngày đọc.
- **SP-F — So sánh nhà cung cấp tuyến.** Bảng Mapbox (số đo từ TASK-013) · Valhalla theo 8 tiêu chí: có xe máy · có đi bộ · tỷ lệ có kết quả theo profile · độ trễ p95 · thời gian xe máy có hợp lý không (ghi cách đối chiếu) · được lưu kết quả bao lâu · hạn mức · công vận hành. Ghi riêng các cặp Valhalla sai lệch rõ (đi ngược chiều, vòng xa bất thường).
- **SP-C — Đề xuất ADR-E05.** Từ SP-F và SP-B3 (TASK-013): một dòng sửa cho ADR-E05 — `RouteProvider` dùng Valhalla (Mapbox giữ hiển thị); thời hạn `route_cache`; ánh xạ xe máy → `motor_scooter`, đi bộ → `pedestrian`, ô tô/taxi → `auto`. Kết luận chỉ là đề xuất; Sang quyết (hard rule #6).

## 4. Giao diện & Trạng thái
n/a — spike.

## 5. Giao diện tích hợp & Dữ liệu
- Valhalla chạy cục bộ (`localhost`); không mở cổng ra Internet. File `.osm.pbf` và tile build ra **không commit** (dung lượng lớn) — chỉ commit lệnh tải và dựng.
- Phản hồi Valhalla lưu được vào `afp-backend/spikes/SPIKE-014/` (dẫn xuất OSM, ghi công ODbL).
- Không cần khoá API cho Valhalla. Không gửi dữ liệu ra ngoài — chỉ toạ độ địa điểm công khai trong `pairs-ha-noi.csv`.

## 5b. Data model & Migration
n/a — không tạo bảng; kết quả dùng để chốt thời hạn `route_cache` ở `data-model.md` §4.5.

## 6. Quy tắc & Biên
- Giấy phép phải đọc **bản gốc hiện hành** (ODbL, trang bản quyền OSM); không dùng blog hay trí nhớ. Mỗi kết luận có trích + URL + ngày đọc.
- Thời gian xe máy là ước tính theo profile, không có giao thông thời gian thực (khớp ADR-E05 §3: không dùng dữ liệu giao thông thực để kết quả tất định cho eval).
- Ghim tag ảnh Docker và ngày bản trích OSM: cùng tag + cùng bản trích ⇒ cùng kết quả (tất định).

## 7. Xử lý lỗi
n/a — spike. Không có tuyến ⇒ ghi lại tỷ lệ và cặp lỗi, không thử lại vô hạn.

## 8. NFR liên quan
- NFR-ATP-11 (job < 60 giây): độ trễ p95 × số chặng mỗi lịch trình (~10–20 chặng/ngày) — so Mapbox và Valhalla cục bộ.
- NFR-ATP-05: mọi số liệu có nguồn + thời điểm.

## 9. Acceptance Criteria (EARS)
- [ ] WHEN dựng Valhalla THE báo cáo SHALL có lệnh dựng lại được từ đầu, tag ảnh Docker ghim, ngày bản trích OSM, thời gian build, dung lượng tile và RAM khi chạy.
- [ ] WHEN đo Valhalla THE báo cáo SHALL có tỷ lệ có kết quả và độ trễ p50/p95 theo từng profile trên **cùng** 10 cặp của `pairs-ha-noi.csv`.
- [ ] WHEN so sánh nhà cung cấp tuyến THE báo cáo SHALL có bảng SP-F đủ 2 nhà cung cấp × 8 tiêu chí và danh sách cặp sai lệch.
- [ ] WHEN kết luận THE báo cáo SHALL đề xuất cụ thể một dòng sửa cho ADR-E05 (`RouteProvider`, thời hạn `route_cache`, ánh xạ xe máy).
- [ ] WHEN commit THE repo SHALL không chứa file `.osm.pbf`, tile Valhalla hay khoá API.

## 10. Kiểm tra (thay Test Cases cho spike)
- [ ] Báo cáo có đủ mục SP-D1–D4, SP-F, SP-C.
- [ ] Người duyệt (Bình) dựng lại Valhalla theo `SPIKE-014/valhalla/README.md` và gọi lại 1 cặp `motor_scooter`, ra cùng thời gian ±5%.
- [ ] Bảng SP-F có số Mapbox lấy đúng từ báo cáo TASK-013 (cùng cặp, cùng profile).
- [ ] `git status` không có `.osm.pbf` hay thư mục tile Valhalla; `git grep` không thấy khoá API.

## 11. Giả định & Câu hỏi mở
- **Valhalla:** có kiểu `motor_scooter`, `pedestrian`, `auto`, API `route` và `sources_to_targets` (theo tài liệu Valhalla — người làm spike xác nhận lại với tag ảnh đã ghim).
- Chất lượng tuyến Valhalla phụ thuộc dữ liệu OSM Việt Nam (đường một chiều, ngõ, biển cấm xe máy) — SP-F ghi các cặp sai lệch rõ.
- Tài nguyên VPS (RAM, ổ đĩa) cho Valhalla trên staging/prod: lấy số đo SP-D1 làm đầu vào task hạ tầng; chưa quyết trong spike.
- Nếu Valhalla không dùng được (tỷ lệ có tuyến thấp hoặc sai lệch nhiều): giữ ADR-E05 hiện tại (Mapbox `driving`, chặng xe máy "chưa xác định" hoặc ước tính — OQ chặng xe máy của ADR-E05, Sang quyết); nhà cung cấp trong nước chỉ cân nhắc lại lúc đó.

## 12. Files to Create/Modify
- `afp-backend/spikes/SPIKE-014-routing-motorbike.md` — tạo mới
- `afp-backend/spikes/SPIKE-014/valhalla/README.md` — tạo mới
